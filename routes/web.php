<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\ClientController;
use App\Http\Controllers\InvoiceController;
use App\Http\Controllers\PaymentController;
use App\Models\Invoice;
use App\Models\Payment;
use Illuminate\Support\Facades\Route;


 Route::get('/',[AuthController::class,'dashboard'])->name('soufiane.dashboard')->middleware('auth'); 
 //Route::resource('clients',ClientController::class)->names('clients.');
 Route::resource('clients',ClientController::class); 
 Route::get('/clients/export',[ClientController::class,'export'])->name('clients.export'); 
 Route::post('/clients/import',[ClientController::class,'import']);  
 Route::resource('invoices',InvoiceController::class);  
 Route::resource('payments',PaymentController::class);  


 Route::post('/clients/store',[PaymentController::class,'store'])->name('payments.store'); 

 require __DIR__.'/auth.php';