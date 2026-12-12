<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    protected $fillable = [
        'client_id',
        'invoice_id',
    ];

    public function Client()
    {
        return $this->belongsTo(Client::class);
    }

    public function Invoice()
    {
        return $this->belongsTo(Invoice::class);
    }
}
