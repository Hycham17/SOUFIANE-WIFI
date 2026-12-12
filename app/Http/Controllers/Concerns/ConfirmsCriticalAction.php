<?php

namespace App\Http\Controllers\Concerns;

use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

trait ConfirmsCriticalAction
{
    /**
     * Make sure the request carries the correct confirmation code.
     * Use this before any critical action (pay, cancel, suspend, delete...).
     *
     * @throws ValidationException
     */
    protected function ensureConfirmed(Request $request): void
    {
        $request->validate([
            'code' => ['required', 'string'],
        ]);

        $expected = (string) config('app.confirmation_code');

        // Reject if no code is configured, and compare in constant time.
        if ($expected === '' || ! hash_equals($expected, (string) $request->input('code'))) {
            throw ValidationException::withMessages([
                'code' => 'رمز التأكيد غير صحيح',
            ]);
        }
    }
}
