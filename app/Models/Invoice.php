<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Invoice extends Model
{
    protected $fillable = [
        'date',
    ];

    public function Payments()
    {
        return $this->hasMany(Payment::class);
    }
}
