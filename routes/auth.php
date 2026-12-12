<?php

use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;

Route::controller(AuthController::class)->name('auth.')->group(function () {
    Route::post('/login', 'login')->name('login');
    Route::post('/logout', 'logout')->name('logout');
});
Route::get('/login', [AuthController::class, 'loginForm'])->name('login')->middleware('guest');
Route::get('/forget-password', [AuthController::class, 'forgetForm'])->name('auth.forgetForm');
Route::post('/forget-password', [AuthController::class, 'forget'])->name('auth.forget')->middleware('guest');
Route::get('/reset-password/{token}', [AuthController::class, 'resetForm'])->name('password.reset')->middleware('guest');
Route::post('/reset-password', [AuthController::class, 'updatePassword'])->name('password.update')->middleware('guest');
