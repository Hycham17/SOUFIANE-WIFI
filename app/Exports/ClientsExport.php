<?php

namespace App\Exports;

use App\Models\Client;
use App\Models\Invoice;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;

class ClientsExport implements FromCollection, WithHeadings
{
    public function collection(): Collection
    {
        $invoices = Invoice::get(['id', 'date']);

        return Client::with('subscriptions', 'payments')->get()->map(function (Client $client) use ($invoices) {
            $unpaid = $client->unpaidMonthLabels($invoices);

            return [
                'name' => $client->name,
                'phone' => $client->phone,
                'code' => $client->code,
                'unpaid_count' => count($unpaid),
                'unpaid_months' => implode(', ', $unpaid),
            ];
        });
    }

    public function headings(): array
    {
        return [
            'Name',
            'Phone',
            'Code',
            'Mois impayés (nombre)',
            'Mois impayés',
        ];
    }
}
