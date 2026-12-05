<?php

namespace App\Http\Controllers;

use App\Models\Invoice;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class InvoiceController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    { 
        $invoices=Invoice::all();

        return Inertia::render('Invoices/index',[
            'invoices'=>$invoices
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

    Invoice::create($validated);

return back()->with('success', 'تمت إضافة الفاتورة بنجاح');}

    /**
     * Display the specified resource.
     */
    public function show(Invoice $invoice)
    {
        
    }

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
