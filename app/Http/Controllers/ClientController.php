<?php

namespace App\Http\Controllers;

use App\Exports\ClientsExport;
use App\Http\Controllers\Concerns\ConfirmsCriticalAction;
use App\Imports\ClientsImport;
use App\Models\Client;
use App\Models\Invoice;
use App\Models\Movement;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;

class ClientController extends Controller
{
    use ConfirmsCriticalAction;

    public function index(Request $request)
    {
        // Default to active clients on first visit; 'all' shows everyone.
        $status = $request->input('status', 'active');
        $sort = $request->input('sort', 'unpaid');
        $perPage = 15;

        $base = Client::query()
            ->when($request->search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "{$search}%")
                        ->orWhere('phone', 'like', "{$search}%")
                        ->orWhere('code', 'like', "{$search}%");
                });
            })
            ->when($status === 'active', function ($q) {
                $q->whereHas('subscriptions', fn ($s) => $s->whereNull('ended_at'));
            })
            ->when($status === 'inactive', function ($q) {
                $q->whereDoesntHave('subscriptions', fn ($s) => $s->whereNull('ended_at'));
            })
            ->withExists(['subscriptions as is_active' => function ($q) {
                $q->whereNull('ended_at');
            }])
            ->with(['subscriptions', 'payments']);

        // Invoices used to compute unpaid months (loaded once, small table)
        $invoices = Invoice::get(['id', 'date']);

        // Attach display data (count + month labels) then drop heavy relations
        $decorate = function ($collection) use ($invoices) {
            return $collection->each(function (Client $client) use ($invoices) {
                $unpaid = $client->unpaidInvoices($invoices);
                $client->unpaid_months = $unpaid->count();
                $client->unpaid_dates = $unpaid
                    ->sortBy('date')
                    ->map(fn ($inv) => \Carbon\Carbon::parse($inv->date)->format('m/Y'))
                    ->values()
                    ->all();
                $client->unsetRelation('subscriptions')->unsetRelation('payments');
            });
        };

        if ($sort === 'unpaid') {
            // Order by most unpaid months -> compute count for all, then paginate in memory
            $all = $base->get()->each(function (Client $client) use ($invoices) {
                $client->unpaid_months = $client->unpaidMonths($invoices);
            })->sortByDesc('unpaid_months')->values();

            $page = \Illuminate\Pagination\Paginator::resolveCurrentPage();
            $items = $decorate($all->forPage($page, $perPage)->values());

            $clients = new \Illuminate\Pagination\LengthAwarePaginator(
                $items,
                $all->count(),
                $perPage,
                $page,
                ['path' => $request->url(), 'query' => $request->query()],
            );
        } else {
            $clients = $base
                ->when(
                    $sort === 'subscription',
                    fn ($q) => $q->withMax('subscriptions', 'started_at')
                        ->orderByDesc('subscriptions_max_started_at'),
                    fn ($q) => $q->latest(),
                )
                ->paginate($perPage)
                ->withQueryString();

            $decorate($clients->getCollection());
        }

        return Inertia::render('Clients/Index', [
            'clients' => $clients,
            'filters' => [
                'search' => $request->search,
                'status' => $status,
                'sort' => $sort,
            ],
        ]);
    }

    /**
     * List soft-deleted clients (trash).
     */
    public function trash(Request $request)
    {
        $clients = Client::onlyTrashed()
            ->when($request->search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "{$search}%")
                        ->orWhere('phone', 'like', "{$search}%")
                        ->orWhere('code', 'like', "{$search}%");
                });
            })
            ->latest('deleted_at')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Clients/Trash', [
            'clients' => $clients,
            'filters' => ['search' => $request->search],
        ]);
    }

    /**
     * Restore a soft-deleted client.
     */
    public function restore($id)
    {
        $client = Client::onlyTrashed()->findOrFail($id);
        $client->restore();

        Movement::log('client', 'restore', "استعادة مشترك: {$client->name}", $client->id);

        return back()->with('success', 'تمت استعادة المشترك بنجاح');
    }

    /**
     * Permanently delete a client (critical -> needs the confirmation code).
     */
    public function forceDelete(Request $request, $id)
    {
        $this->ensureConfirmed($request);

        $client = Client::onlyTrashed()->findOrFail($id);
        $name = $client->name;
        $client->forceDelete();

        Movement::log('client', 'force_delete', "حذف نهائي لمشترك: {$name}", $id);

        return redirect()->route('clients.trash')->with('success', 'تم حذف المشترك نهائيًا');
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(Request $request)
    {
        return Inertia::render('Clients/Form');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['string', 'required'],
            'phone' => ['required', 'regex:/^0[0-9]{9}$/'],
            'code' => ['nullable', 'integer', 'min:1', 'unique:clients,code'],
            'started_at' => ['required', 'date'],
        ], [
            'phone.regex' => 'رقم الهاتف غير صحيح. يجب أن يتكوّن من 10 أرقام ويبدأ بـ 0.',
            'code.integer' => 'الكود يجب أن يكون أرقامًا فقط.',
        ]);

        // Auto-generate the next code when none is given.
        // Only well-formed numeric codes (max 6 digits) are considered, so a
        // stray giant/non-numeric code can't inflate the sequence.
        $code = $validated['code'] ?? null;
        if (blank($code)) {
            $next = (int) Client::whereRaw("code REGEXP '^[0-9]{1,6}$'")
                ->selectRaw('MAX(CAST(code AS UNSIGNED)) as m')
                ->value('m') + 1;
            while (Client::where('code', (string) $next)->exists()) {
                $next++;
            }
            $code = (string) $next;
        }

        $client = new Client([
            'name' => $validated['name'],
            'phone' => $validated['phone'],
            'code' => $code,
        ]);
        $client->subscriptionStartDate = $validated['started_at'];
        $client->save();

        Movement::log('client', 'create', "إضافة مشترك: {$client->name}", $client->id);

        return back()->with('success', 'تمت إضافة العميل بنجاح');
    }

    public function import(Request $request)
    {
        $request->validate([
            'file' => 'required|mimes:xlsx,xls,csv',
        ]);

        $import = new ClientsImport;
        Excel::import($import, $request->file('file'));

        $skipped = count($import->failures());
        $message = $skipped > 0
            ? "تم استيراد البيانات بنجاح، مع تجاوز {$skipped} صفًا مكررًا."
            : 'تم استيراد البيانات بنجاح';

        return back()->with('success', $message);
    }

    public function export()
    {
        return Excel::download(
            new ClientsExport,
            'clients'.time().'.xlsx'
        );
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $client = Client::with('payments', 'subscriptions')->findOrFail($id);

        // Invoices this client must pay, across every subscription period
        // (paused months are automatically excluded by payableInvoices()).
        $payableInvoiceIds = $client->subscriptions
            ->flatMap(fn ($sub) => $sub->payableInvoices()->pluck('id'))
            ->unique()
            ->values();

        $invoices = Invoice::whereIn('id', $payableInvoiceIds)
            ->whereHas('payments', function ($query) use ($client) {
                $query->where('client_id', $client->id);
            })
            ->with(['payments' => function ($query) use ($client) {
                $query->where('client_id', $client->id);
            }])->latest()->get();
        $invoicesUnpaid = Invoice::whereIn('id', $payableInvoiceIds)
            ->whereDoesntHave('payments', function ($query) use ($client) {
                $query->where('client_id', $client->id);
            })->latest()->get();

        return Inertia::render('Clients/Show', [
            'client' => $client,
            'invoices' => $invoices,
            'invoicesUnpaid' => $invoicesUnpaid,
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Client $client)
    {
        return Inertia::render('Clients/Form', [
            'client' => $client,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Client $client)
    {
        $validated = $request->validate([
            'name' => ['required', 'string'],
            'phone' => ['required', 'regex:/^0[0-9]{9}$/'],
            'code' => ['required', 'integer', 'min:1', Rule::unique('clients', 'code')->ignore($client->id)],
        ], [
            'phone.regex' => 'رقم الهاتف غير صحيح. يجب أن يتكوّن من 10 أرقام ويبدأ بـ 0.',
            'code.integer' => 'الكود يجب أن يكون أرقامًا فقط.',
            'code.unique' => 'هذا الكود مستعمل بالفعل.',
        ]);
        $client->update($validated);
        $client->save();

        Movement::log('client', 'update', "تعديل مشترك: {$client->name}", $client->id);

        return back()->with('success', 'تم تحديث البيانات بنجاح');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, Client $client)
    {
        $this->ensureConfirmed($request);

        // Block deletion while the client still owes unpaid months
        $client->loadMissing('subscriptions', 'payments');
        if ($client->unpaidMonths() > 0) {
            throw ValidationException::withMessages([
                'code' => 'لا يمكن حذف مشترك عليه فواتير غير مدفوعة.',
            ]);
        }

        $client->delete();

        Movement::log('client', 'delete', "حذف مشترك: {$client->name}", $client->id);

        return redirect()->route('clients.index')->with('success', 'تم حذف البيانات بنجاح');
    }
}
