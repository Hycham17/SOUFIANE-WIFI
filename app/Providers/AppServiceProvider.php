<?php

namespace App\Providers;

use App\Listeners\EmailBackup;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\ServiceProvider;
use Spatie\Backup\Events\BackupWasSuccessful;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Email the backup zip off-site whenever a backup succeeds
        Event::listen(BackupWasSuccessful::class, EmailBackup::class);
    }
}
