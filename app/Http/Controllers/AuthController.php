<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class AuthController extends Controller
{
public function loginForm(){
    return Inertia::render('Auth/Login');
}  
public function login(Request $request)
{
    
    $credentials = $request->validate([
        'email' => ['required', 'email'],
        'password' => ['required', 'string','min:8'],
    ]);

    if (!Auth::attempt($credentials, $request->boolean('remember'))) {
        return back()->withErrors([
'email' => 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',        ]);
    }

    $request->session()->regenerate();

    return Inertia::location(route('soufiane.dashboard'));
}
public function logout(Request $request){
    Auth::logout(); 
    $request->session()->invalidate(); 
    $request->session()->regenerateToken(); 
    return redirect('/login');
} 
public function dashboard(){
    return Inertia::render('app/Dashboard');
}
}
