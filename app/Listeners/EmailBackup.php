<?php

namespace App\Listeners;

use App\Mail\BackupMail;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Spatie\Backup\Events\BackupWasSuccessful;

class EmailBackup
{
    public function handle(BackupWasSuccessful $event): void
    {
        // Manual backups (from the /backup page) set this to false.
        // The daily scheduled backup runs in its own process where it stays true.
        if (! config('backup.email_backup', true)) {
            return;
        }

        $to = config('backup.notifications.mail.to');
        if (empty($to)) {
            return;
        }

        $disk = Storage::disk($event->diskName);
        $folder = (string) config('backup.backup.name');

        // Newest zip = the backup we just created
        $latest = collect($disk->exists($folder) ? $disk->files($folder) : [])
            ->filter(fn ($f) => str_ends_with($f, '.zip'))
            ->sortByDesc(fn ($f) => $disk->lastModified($f))
            ->first();

        if (! $latest) {
            return;
        }

        try {
            Mail::to($to)->send(new BackupMail($disk->path($latest), basename($latest)));
        } catch (\Throwable $e) {
            // Never let an email problem break the backup itself
            Log::error('Backup email failed: '.$e->getMessage());
        }
    }
}
