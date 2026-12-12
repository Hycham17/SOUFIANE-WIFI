<?php

namespace App\Http\Requests;

use Illuminate\Auth\Events\Lockout;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Str;

class LoginRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
        ];
    }

    // try to log the user in , with brute-force pretection
    public function authenticate(): void
    {
        $this->ensureIsNotRateLimited();
        if (! Auth::attempt($this->only('email', 'password'), $this->boolean('remember'))) {
            RateLimiter::hit($this->throttleKey());
            throw ValidationException::withMessages([
                'email' => __('auth.failed'),
            ]);
        }
        RateLimiter::clear($this->throttleKey());
    }
    //stop login after 5 wrong tries 
    protected function ensureIsNotRateLimited():void
    {
        if(!RateLimiter::tooManyAttempts($this->throttleKey(),5)){
            return;
        }
        event((new Lockout($this))); 
        $seconds=RateLimiter::availableIn($this->throttleKey()); 
        throw ValidationException::withMessages([
            'email'=>__('auth.throttle',[
                'seconds'=>$seconds,
                'minutes'=>ceil($seconds/60),
            ])
        ]);
    }

    protected function throttleKey(): string{ 
        return Str::transliterate(Str::lower($this->string('email')).'|'.$this->ip());
    }
}
