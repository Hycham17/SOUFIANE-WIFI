<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::command('app:generate-monthly-invoices')
    ->monthlyOn(1, '17:00');

// Daily database backup: clean old ones first, then make a fresh one
Schedule::command('backup:clean')->daily()->at('22:00');
Schedule::command('backup:run --only-db')->daily()->at('22:30');
