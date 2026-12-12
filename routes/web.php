<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\BackupController;
use App\Http\Controllers\ClientController;
use App\Http\Controllers\InvoiceController;
use App\Http\Controllers\MovementController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SubscriptionController;
use Illuminate\Support\Facades\Route;

// Every application route lives behind one auth guard, so a route can never
// be left unprotected by forgetting ->middleware('auth') on it.
Route::middleware('auth')->group(function () {
    Route::get('/', [AuthController::class, 'dashboard'])->name('dashboard');

    // Custom client routes must come BEFORE the resource (to beat /clients/{client})
    Route::get('/clients/export', [ClientController::class, 'export'])->name('clients.export');
    Route::post('/clients/import', [ClientController::class, 'import']);
    Route::get('/clients-trash', [ClientController::class, 'trash'])->name('clients.trash');
    Route::post('/clients/{id}/restore', [ClientController::class, 'restore'])->name('clients.restore');
    Route::delete('/clients/{id}/force', [ClientController::class, 'forceDelete'])->name('clients.forceDelete');
    Route::resource('clients', ClientController::class);

    Route::resource('invoices', InvoiceController::class);

    // Custom payment routes must come BEFORE the resource (to beat /payments/{payment})
    Route::post('payments/batch', [PaymentController::class, 'storeMany'])->name('payments.batch');
    Route::get('payments/receipt-batch', [PaymentController::class, 'receiptMany'])->name('payments.receiptBatch');
    Route::get('payments/{payment}/receipt', [PaymentController::class, 'receipt'])->name('payments.receipt');
    Route::resource('payments', PaymentController::class);

    Route::post('/subscriptions', [SubscriptionController::class, 'store'])->name('subscriptions.store');
    Route::post('/subscriptions/{subscription}/cancel', [SubscriptionController::class, 'cancel'])->name('subscriptions.cancel');
    Route::post('/clients/{client}/subscriptions/resume', [SubscriptionController::class, 'resume'])->name('subscriptions.resume');
    Route::delete('/subscriptions/{subscription}', [SubscriptionController::class, 'destroy'])->name('subscriptions.destroy');

    Route::get('/movements', [MovementController::class, 'index'])->name('movements.index');
    Route::delete('/movements', [MovementController::class, 'clear'])->name('movements.clear');

    Route::get('/backup', [BackupController::class, 'index'])->name('backup.index');
    Route::post('/backup/run', [BackupController::class, 'run'])->name('backup.run');
    Route::get('/backup/download', [BackupController::class, 'download'])->name('backup.download');
    Route::delete('/backup', [BackupController::class, 'destroy'])->name('backup.destroy');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::put('/profile', [ProfileController::class, 'update'])->name('profile.update');
});

require __DIR__.'/auth.php';
