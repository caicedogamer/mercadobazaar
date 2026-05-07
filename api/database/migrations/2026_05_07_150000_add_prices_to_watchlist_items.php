<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('watchlist_items', function (Blueprint $table) {
            $table->decimal('buy_price',  15, 2)->nullable()->after('hypixel_id');
            $table->decimal('sell_price', 15, 2)->nullable()->after('buy_price');
            $table->decimal('buy_order',  15, 2)->nullable()->after('sell_price');
            $table->decimal('sell_order', 15, 2)->nullable()->after('buy_order');
        });
    }

    public function down(): void
    {
        Schema::table('watchlist_items', function (Blueprint $table) {
            $table->dropColumn(['buy_price', 'sell_price', 'buy_order', 'sell_order']);
        });
    }
};
