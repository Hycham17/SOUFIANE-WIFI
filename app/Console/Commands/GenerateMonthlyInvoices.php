<?php

namespace App\Console\Commands;

use App\Models\Invoice;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('app:generate-monthly-invoices')]
#[Description('Command description')]
class GenerateMonthlyInvoices extends Command
{
    /**
     * Execute the console command.
     */
    public function handle()
    {
        Invoice::create([
            'date' => now(),
        ]);
        $this->info('Invoice created successfully');

    }
}
