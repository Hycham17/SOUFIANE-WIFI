<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Client extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name',
        'phone',
        'code',
    ];

    /**
     * Optional start date for the first subscription (set it before save()).
     * Falls back to created_at (e.g. for Excel import, which sets no date).
     */
    public ?string $subscriptionStartDate = null;

    protected static function booted(): void
    {
        static::created(function (Client $client) {
            $client->subscriptions()->create([
                'started_at' => $client->subscriptionStartDate ?? $client->created_at,
            ]);
        });
    }

    public function Payments()
    {
        return $this->hasMany(Payment::class);
    }

    public function subscriptions()
    {
        return $this->hasMany(Subscription::class);
    }

    /**
     * UNPAID payable invoices for this client (Policy A, up to this month).
     * Pass a preloaded Invoice collection (id, date) to avoid N+1 queries.
     * Needs the `subscriptions` and `payments` relations loaded.
     */
    public function unpaidInvoices($invoices = null)
    {
        $invoices = $invoices ?? Invoice::get(['id', 'date']);
        $now = now();
        $cap = $now->copy()->endOfMonth();

        $payable = collect();
        foreach ($this->subscriptions as $sub) {
            $start = $sub->started_at->copy()->startOfMonth();
            $end = ($sub->ended_at ?? $now)->copy()->endOfMonth();
            if ($end->gt($cap)) {
                $end = $cap; // never count future months
            }
            foreach ($invoices as $inv) {
                $d = \Carbon\Carbon::parse($inv->date);
                if ($d->gte($start) && $d->lte($end)) {
                    $payable->push($inv);
                }
            }
        }

        $paid = $this->payments->pluck('invoice_id');

        return $payable->unique('id')
            ->reject(fn ($inv) => $paid->contains($inv->id))
            ->values();
    }

    /**
     * Number of UNPAID payable months for this client.
     */
    public function unpaidMonths($invoices = null): int
    {
        return $this->unpaidInvoices($invoices)->count();
    }

    /**
     * Unpaid months as "MM/YYYY" labels (oldest first).
     */
    public function unpaidMonthLabels($invoices = null): array
    {
        return $this->unpaidInvoices($invoices)
            ->sortBy('date')
            ->map(fn ($inv) => \Carbon\Carbon::parse($inv->date)->format('m/Y'))
            ->values()
            ->all();
    }
}
