<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class PaymentController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
       $payments= Payment::with(['client','invoice'])->get(); 
 return Inertia::render('Payments/index', [
        'payments' => $payments,
    ]);    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    { 
      $validated = $request->validate([
        'client_id' => ['required', 'exists:clients,id'],
        'invoice_id' => [
            'required',
            'exists:invoices,id',
            Rule::unique('payments','invoice_id')
                   ->where('client_id',$request->client_id) 
            ],
    ]);
        Payment::create(
           $validated
            
        );
        return back()->with('success', 'تم الدفع بنجاح');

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
}
