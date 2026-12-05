<?php

use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;
Route::controller(AuthController::class)->name('auth.')->group(function(){
    Route::post('/login','login')->name('login');
    Route::post('/logout','logout')->name('logout');
    });
    
    Route::get('/login',[AuthController::class,'loginForm'])->name('login')->middleware('guest');


?>