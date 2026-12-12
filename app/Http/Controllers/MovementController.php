<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\ConfirmsCriticalAction;
use App\Models\Movement;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MovementController extends Controller
{
    use ConfirmsCriticalAction;

    public function index(Request $request)
    {
        $movements = Movement::with('user:id,name')
            ->when($request->subject, fn ($q, $v) => $q->where('subject', $v))
            ->when($request->action, fn ($q, $v) => $q->where('action', $v))
            ->latest()
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('Movements/Index', [
            'movements' => $movements,
            'filters' => [
                'subject' => $request->subject,
                'action' => $request->action,
            ],
        ]);
    }

    public function clear(Request $request)
    {
        $this->ensureConfirmed($request);

        Movement::query()->delete();

        return back()->with('success', 'تم حذف جميع الحركات');
    }
}
