<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('movements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('subject');       // client | invoice | payment
            $table->string('action');        // create | update | delete | restore | force_delete | pay
            $table->unsignedBigInteger('subject_id')->nullable();
            $table->string('description');   // human-readable Arabic text
            $table->timestamps();

            $table->index(['subject', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('movements');
    }
};
