<?php

namespace App\Exports;

use App\Models\Client;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;


class ClientsExport implements FromCollection , WithHeadings
{
    public function collection(): Collection
    {
        return Client::select('name','phone','Code')->get();
    } 
    public function headings():array{
        return [
            
            'Name',
            'Phone',
            'Code'
        ];


    }

    
    
}
