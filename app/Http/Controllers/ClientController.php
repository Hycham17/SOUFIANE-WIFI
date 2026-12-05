<?php

namespace App\Http\Controllers;

use App\Imports\ClientsImport;
use App\Models\Client;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;
use App\Exports\ClientsExport;
use App\Models\Invoice;
use Illuminate\Validation\Rule;

class ClientController extends Controller
{

    public function index(Request $request)
    {
        $clients=Client::query()
        ->when($request->search,function($query,$search){
$query->where(function ($q) use ($search) {
    $q->where('name','like',"{$search}%")
    ->orWhere('phone','like',"{$search}%")
    ->orWhere('code','like',"{$search}%")
   
    ;
});
})->get();
        return Inertia::render('Clients/Index',[
            'clients'=>$clients ,
            'filters'=>$request->only('search')
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(Request $request)
    {
      return Inertia::render('Clients/Form');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    { $validated=$request->validate([
        'name'=>['string','required'],
        'phone'=>['string','required'],
        'code'=>['string','required','unique:clients,code'],
       ]); 
       Client::create($validated); 
return back()->with('success', 'تمت إضافة العميل بنجاح');       
    } 
    public function import(Request $request){
        $request->validate([
            'file'=>'required|mimes:xlsx,xls,csv',
        ]);  
        Excel::import(
            new ClientsImport, 
            $request->file('file')
        ); 

return back()->with('success', 'تم استيراد البيانات بنجاح');    }
 
    public function export (){
        return Excel::download(
            new ClientsExport, 
            'clients'.time().'.xlsx'
        );
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    { 
        $client=Client::with('payments')->findOrFail($id);
$invoices = Invoice::whereDate(
    'date',
    '>=',
    $client->created_at->copy()->startOfMonth()
)
->whereHas('payments',function($query) use ($client){
        $query->where('client_id', $client->id);
})
->with(['payments' => function ($query) use ($client) {
    $query->where('client_id', $client->id);
}])->get();
$invoicesUnpaid = Invoice::whereDate(
    'date',
    '>=',
    $client->created_at->copy()->startOfMonth()
)
->whereDoesntHave('payments',function($query) use ($client){
        $query->where('client_id', $client->id);
})->get();
       return Inertia::render('Clients/Show',[
        'client'=>$client, 
        'invoices'=>$invoices,
        'invoicesUnpaid'=>$invoicesUnpaid,
       ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Client $client) 

    {
    return Inertia::render('Clients/Form',[
        'client'=>$client
    ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Client $client)
    {
         $validated=$request->validate([
        'name'=>'required',
        'phone'=>'string|required',
       ]); 
    $client->update($validated);
    $client->save();
return back()->with('success', 'تم تحديث البيانات بنجاح');    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Client $client)
    {
        $client->delete(); 
return back()->with('success', 'تم حذف البيانات بنجاح');

    }
}
