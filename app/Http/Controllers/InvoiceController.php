<?php

namespace App\Http\Controllers;

use App\Models\Invoice;
use App\Models\Movement;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class InvoiceController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $invoices = Invoice::query()
            ->when($request->from, fn ($q, $v) => $q->whereDate('date', '>=', $v))
            ->when($request->to, fn ($q, $v) => $q->whereDate('date', '<=', $v))
            ->latest('date')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Invoices/index', [
            'invoices' => $invoices,
            'filters' => [
                'from' => $request->from,
                'to' => $request->to,
            ],
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('Invoices/form');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'date' => ['required', 'date'],
        ]);

        $date = Carbon::parse($validated['date']);

        $exists = Invoice::whereMonth('date', $date->month)
            ->whereYear('date', $date->year)
            ->exists();

        if ($exists) {
            throw ValidationException::withMessages([
                'date' => 'توجد فاتورة بالفعل لهذا الشهر.',        ]);
        }

        $invoice = Invoice::create($validated);

        Movement::log('invoice', 'create', 'إضافة فاتورة لشهر '.$date->format('m/Y'), $invoice->id);

        return back()->with('success', 'تمت إضافة الفاتورة بنجاح');
    }

    /**
     * Display the specified resource.
     */
    public function show(Invoice $invoice) {}

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Invoice $invoice)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Invoice $invoice)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Invoice $invoice)
    {
        //
    }
}
