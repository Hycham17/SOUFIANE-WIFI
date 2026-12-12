<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\ConfirmsCriticalAction;
use App\Models\Client;
use App\Models\Movement;
use App\Models\Subscription;
use Illuminate\Http\Request;

class SubscriptionController extends Controller
{
    use ConfirmsCriticalAction;

    /**
     * Start a new subscription period for a client.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'client_id' => ['required', 'exists:clients,id'],
            'started_at' => ['required', 'date'],
        ]);

        // Prevent two active periods at the same time.
        $hasActive = Subscription::where('client_id', $validated['client_id'])
            ->whereNull('ended_at')
            ->exists();

        if ($hasActive) {
            return back()->withErrors(['client_id' => 'العميل لديه اشتراك نشط بالفعل']);
        }

        Subscription::create($validated);

        return back()->with('success', 'تم بدء الاشتراك بنجاح');
    }

    /**
     * Cancel (pause) the active subscription of a client.
     */
    public function cancel(Request $request, Subscription $subscription)
    {
        $this->ensureConfirmed($request);

        $validated = $request->validate([
            'ended_at' => ['required', 'date', 'after_or_equal:'.$subscription->started_at->toDateString()],
        ]);

        $subscription->update(['ended_at' => $validated['ended_at']]);

        $name = $subscription->client->name ?? '—';
        Movement::log('client', 'update', "إيقاف اشتراك المشترك: {$name}", $subscription->client_id);

        return back()->with('success', 'تم إيقاف الاشتراك بنجاح');
    }

    /**
     * Resume: open a new active period for a client.
     */
    public function resume(Request $request, Client $client)
    {
        $validated = $request->validate([
            'started_at' => ['required', 'date'],
        ]);

        $hasActive = $client->subscriptions()->whereNull('ended_at')->exists();

        if ($hasActive) {
            return back()->withErrors(['client_id' => 'العميل لديه اشتراك نشط بالفعل']);
        }

        $client->subscriptions()->create($validated);

        Movement::log('client', 'update', "استئناف اشتراك المشترك: {$client->name}", $client->id);

        return back()->with('success', 'تم استئناف الاشتراك بنجاح');
    }

    /**
     * Remove a subscription period.
     */
    public function destroy(Subscription $subscription)
    {
        $subscription->delete();

        return back()->with('success', 'تم حذف الاشتراك بنجاح');
    }
}
