<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\ConfirmsCriticalAction;
use App\Models\Client;
use App\Models\Movement;
use App\Models\Payment;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class PaymentController extends Controller
{
    use ConfirmsCriticalAction;

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $payments = Payment::with(['client', 'invoice'])
            ->whereHas('client') // hide payments of deleted clients (kept in DB)
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Payments/index', [
            'payments' => $payments,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create() {}

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $this->ensureConfirmed($request);

        $validated = $request->validate([
            'client_id' => ['required', 'exists:clients,id'],
            'invoice_id' => [
                'required',
                'exists:invoices,id',
                Rule::unique('payments', 'invoice_id')
                    ->where('client_id', $request->client_id),
            ],
        ]);
        Payment::create(
            $validated

        );

        $client = Client::find($validated['client_id']);
        Movement::log('payment', 'pay', 'تسجيل دفعة للمشترك: '.($client->name ?? '—'), $validated['client_id']);

        return back()->with('success', 'تم الدفع بنجاح');

    }

    /**
     * Pay many invoices for one client in a single click.
     */
    public function storeMany(Request $request)
    {
        $this->ensureConfirmed($request);

        $validated = $request->validate([
            'client_id' => ['required', 'exists:clients,id'],
            'invoice_ids' => ['required', 'array', 'min:1'],
            'invoice_ids.*' => ['integer', 'exists:invoices,id'],
        ]);

        $clientId = $validated['client_id'];

        // Skip invoices this client already paid (avoid duplicates)
        $already = Payment::where('client_id', $clientId)
            ->whereIn('invoice_id', $validated['invoice_ids'])
            ->pluck('invoice_id')
            ->all();

        $toPay = array_values(array_diff($validated['invoice_ids'], $already));

        $createdIds = [];
        foreach ($toPay as $invoiceId) {
            $createdIds[] = Payment::create([
                'client_id' => $clientId,
                'invoice_id' => $invoiceId,
            ])->id;
        }

        if (count($createdIds) > 0) {
            $client = Client::find($clientId);
            Movement::log(
                'payment',
                'pay',
                'تسجيل دفع '.count($createdIds).' أشهر للمشترك: '.($client->name ?? '—'),
                $clientId,
            );
        }

        return back()->with([
            'success' => 'تم دفع '.count($createdIds).' فاتورة بنجاح',
            'paidPaymentIds' => $createdIds,
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(Payment $payment)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Payment $payment)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Payment $payment)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Payment $payment)
    {
        //
    }
    public function receipt(Request $request, Payment $payment)
    {
        $payment->load('client', 'invoice');

        // Paper size: A5 (default) or A6
        $size = $request->query('size') === 'a6' ? 'a6' : 'a5';
        $dims = $size === 'a6'
            ? ['w' => '105mm', 'h' => '148mm']
            : ['w' => '148mm', 'h' => '210mm'];

        return view('receipt', [
            'payment' => $payment,
            'amount' => 100,
            'size' => $size,
            'pageW' => $dims['w'],
            'pageH' => $dims['h'],
        ]);
    }

    /**
     * One combined receipt for several payments of the same client.
     * ?ids=1,2,3&size=a5
     */
    public function receiptMany(Request $request)
    {
        $ids = array_filter(array_map('intval', explode(',', (string) $request->query('ids'))));

        $payments = Payment::with('client', 'invoice')
            ->whereIn('id', $ids)
            ->get();

        abort_if($payments->isEmpty(), 404);
        // All payments must belong to the same client
        abort_if($payments->pluck('client_id')->unique()->count() > 1, 404);

        $size = $request->query('size') === 'a6' ? 'a6' : 'a5';
        $dims = $size === 'a6'
            ? ['w' => '105mm', 'h' => '148mm']
            : ['w' => '148mm', 'h' => '210mm'];

        return view('receipt-many', [
            'payments' => $payments,
            'client' => $payments->first()->client,
            'unit' => 100,
            'amount' => 100 * $payments->count(),
            'size' => $size,
            'pageW' => $dims['w'],
            'pageH' => $dims['h'],
        ]);
    }
}
