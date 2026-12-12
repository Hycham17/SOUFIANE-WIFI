<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Models\Client;
use App\Models\Invoice;
use App\Models\Payment;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Str;
class AuthController extends Controller
{
    public function loginForm()
    {
        return Inertia::render('Auth/Login');
    }

    public function login(LoginRequest $request)
    {

       $request->authenticate(); 

        $request->session()->regenerate();

        return redirect()->intended(route('dashboard'));
    }

    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/login');
    }

    //forget password 
public function forgetForm(){

return Inertia::render('Auth/forget-password');
}

public function forget(Request $request){
$request->validate([
    'email'=>'email|required'
]);
$status=Password::sendResetLink($request->only('email'));

return back()->with('status',__($status));
}

public function resetForm(Request $request,string $token):Response{
return Inertia::render('Auth/reset-password',[
    'email'=>$request->query('email'), 
    'token'=>$token,
]);
}
public function updatePassword(Request $request){
    $request->validate([
        'token'=>['required'],
        'email'=>['email','required'],
        'password'=>['required','confirmed','min:8'],
    ]); 
    $status=Password::reset(
        $request->only('email','password','password_confirmation','token'), 
        function ($user) use ($request){
            $user->forceFill([
                'password'=>Hash::make($request->password), 
                'remember_token'=>Str::random(60)
            ])->save();
      event(new PasswordReset($user));
            }
    );
    return $status===Password::PasswordReset?redirect()->route('login')->with('success',__($status)):back()->withErrors(['email'=>__($status)]);
}

    public function dashboard(Request $request)
    {
        $unit = (int) config('app.invoice_amount', 100);
        $now = now();

        // How many months to show in the revenue chart (default 12)
        $months = (int) $request->input('months', 12);
        $months = max(1, min(24, $months));

        // --- Money collected per month ---
        $counts = Payment::selectRaw("DATE_FORMAT(created_at, '%Y-%m') as ym, COUNT(*) as c")
            ->groupBy('ym')
            ->pluck('c', 'ym');

        $revenueByMonth = [];
        for ($i = $months - 1; $i >= 0; $i--) {
            $m = $now->copy()->subMonths($i);
            $key = $m->format('Y-m');
            $revenueByMonth[] = [
                'month' => $m->format('m/Y'),
                'amount' => (int) ($counts[$key] ?? 0) * $unit,
            ];
        }

        // --- Unpaid months per client (who should pay) ---
        $invoices = Invoice::get(['id', 'date']);
        $clients = Client::with('subscriptions', 'payments')->get();

        $totalUnpaidMonths = 0;
        $topUnpaid = [];
        foreach ($clients as $client) {
            $u = $client->unpaidMonths($invoices);
            $totalUnpaidMonths += $u;
            if ($u > 0) {
                $topUnpaid[] = [
                    'id' => $client->id,
                    'name' => $client->name,
                    'months' => $u,
                    'amount' => $u * $unit,
                ];
            }
        }
        usort($topUnpaid, fn ($a, $b) => $b['months'] <=> $a['months']);
        $topUnpaid = array_slice($topUnpaid, 0, 8);

        $activeCount = Client::whereHas('subscriptions', fn ($s) => $s->whereNull('ended_at'))->count();
        $paymentsCount = Payment::count();
        $thisMonthCollected = (int) ($counts[$now->format('Y-m')] ?? 0) * $unit;

        return Inertia::render('app/Dashboard', [
            'stats' => [
                'clients_count' => Client::count(),
                'active_count' => $activeCount,
                'payments_count' => $paymentsCount,
                'unpaid_invoices_count' => $totalUnpaidMonths,
                'total_collected' => $paymentsCount * $unit,
                'this_month_collected' => $thisMonthCollected,
                'outstanding' => $totalUnpaidMonths * $unit,
            ],
            'revenueByMonth' => $revenueByMonth,
            'topUnpaid' => $topUnpaid,
            'months' => $months,
        ]);
    }
}
