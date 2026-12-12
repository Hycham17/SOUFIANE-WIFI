<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Subscription extends Model
{
    protected $fillable = [
        'client_id',
        'started_at',
        'ended_at',
    ];

    protected $casts = [
        'started_at' => 'date',
        'ended_at' => 'date',
    ];

    public function client()
    {
        return $this->belongsTo(Client::class);
    }

    /**
     * Is this subscription still active? (not cancelled)
     */
    public function isActive(): bool
    {
        return $this->ended_at === null;
    }

    /**
     * Invoices this client must pay for this subscription period.
     * Policy A (month-based): active any part of a month => pay that month.
     */
    public function payableInvoices()
    {
        return Invoice::whereBetween('date', [
            $this->started_at->copy()->startOfMonth(),
            ($this->ended_at ?? now())->copy()->endOfMonth(),
        ])->get();
    }
}
