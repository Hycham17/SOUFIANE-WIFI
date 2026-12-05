<?php

namespace App\Imports;

use App\Models\Client;
use Illuminate\Database\Eloquent\Model;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class ClientsImport implements ToModel, WithHeadingRow{
    public function model(array $row): Model|null
    {
        return new Client([
            'name'=>$row['name'],
            'phone'=>$row['phone'], 
            'code'=>$row['code']
        ]);
    }
}
