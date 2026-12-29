<?php

namespace Database\Seeders;

use App\Models\Resource;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment('local')) {
            return;
        }

        User::firstOrCreate(['email' => 'admin@example.com'], ['name' => '管理者', 'password' => 'password'])
            ->forceFill(['is_admin' => true])->save();

        foreach (['会議室A' => 'room', '会議室B' => 'room', 'プロジェクター' => 'equipment'] as $name => $type) {
            Resource::firstOrCreate(['name' => $name], ['type' => $type]);
        }
    }
}
