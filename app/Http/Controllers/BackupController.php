<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\ConfirmsCriticalAction;
use App\Models\Movement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class BackupController extends Controller
{
    use ConfirmsCriticalAction;

    private string $disk = 'local';

    private function folder(): string
    {
        return (string) config('backup.backup.name');
    }

    public function index()
    {
        $disk = Storage::disk($this->disk);
        $folder = $this->folder();

        $backups = collect($disk->exists($folder) ? $disk->files($folder) : [])
            ->filter(fn ($f) => str_ends_with($f, '.zip'))
            ->map(fn ($f) => [
                'name' => basename($f),
                'size' => $disk->size($f),
                'date' => date('Y-m-d H:i:s', $disk->lastModified($f)),
                'timestamp' => $disk->lastModified($f),
            ])
            ->sortByDesc('timestamp')
            ->values();

        return Inertia::render('Backup/Index', [
            'backups' => $backups,
        ]);
    }

    /**
     * Create a new database backup now.
     */
    public function run()
    {
        // Manual backups are not emailed (only the daily scheduled one is).
        config(['backup.email_backup' => false]);

        Artisan::call('backup:run', ['--only-db' => true]);

        Movement::log('backup', 'create', 'إنشاء نسخة احتياطية لقاعدة البيانات');

        return back()->with('success', 'تم إنشاء نسخة احتياطية بنجاح');
    }

    /**
     * Download one backup file.
     */
    public function download(Request $request)
    {
        $name = basename((string) $request->query('file'));
        $path = $this->folder().'/'.$name;

        abort_unless(
            str_ends_with($name, '.zip') && Storage::disk($this->disk)->exists($path),
            404,
        );

        return Storage::disk($this->disk)->download($path);
    }

    /**
     * Delete a backup file (critical -> needs the confirmation code).
     */
    public function destroy(Request $request)
    {
        $this->ensureConfirmed($request);

        $name = basename((string) $request->input('file'));
        $path = $this->folder().'/'.$name;

        abort_unless(
            str_ends_with($name, '.zip') && Storage::disk($this->disk)->exists($path),
            404,
        );

        Storage::disk($this->disk)->delete($path);

        Movement::log('backup', 'delete', 'حذف نسخة احتياطية: '.$name);

        return back()->with('success', 'تم حذف النسخة الاحتياطية');
    }
}
