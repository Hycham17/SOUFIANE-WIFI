<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Client extends Model
{
   protected $fillable=[
    "name",
    'phone',
    'code'
   ];

   public function Payments(){
    return $this->hasMany(Payment::class);
   }
}
