<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Movement extends Model
{
    protected $fillable = [
        'user_id',
        'subject',
        'action',
        'subject_id',
        'description',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Record an action in the activity log.
     */
    public static function log(string $subject, string $action, string $description, ?int $subjectId = null): void
    {
        static::create([
            'user_id' => auth()->id(),
            'subject' => $subject,
            'action' => $action,
            'subject_id' => $subjectId,
            'description' => $description,
        ]);
    }
}
