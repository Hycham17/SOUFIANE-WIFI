<?php

namespace App\Http\Controllers;

use Inertia\Inertia;

class BackupController extends Controller
{
    public function index()
    {
        return Inertia::render('Backup/Index');
    }
}
