<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', fn (Blueprint $table) => $table->boolean('is_admin')->default(false));

        Schema::create('resources', function (Blueprint $table) {
            $table->id();
            $table->string('name', 50)->unique();
            $table->string('type', 20);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('reservations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('resource_id')->constrained();
            $table->string('title', 100);
            $table->timestampTz('starts_at');
            $table->timestampTz('ends_at');
            $table->timestamps();
        });

        DB::statement('CREATE EXTENSION IF NOT EXISTS btree_gist');
        DB::statement('ALTER TABLE reservations ADD CONSTRAINT reservations_period CHECK (ends_at > starts_at)');
        DB::statement('ALTER TABLE reservations ADD CONSTRAINT reservations_no_overlap EXCLUDE USING gist (resource_id WITH =, tstzrange(starts_at, ends_at) WITH &&)');
    }

    public function down(): void
    {
        Schema::dropIfExists('reservations');
        Schema::dropIfExists('resources');
        Schema::table('users', fn (Blueprint $table) => $table->dropColumn('is_admin'));
    }
};
