<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WatchlistItem extends Model
{
    protected $fillable = ['item_name', 'hypixel_id', 'buy_price', 'sell_price', 'buy_order', 'sell_order'];

    protected $casts = [
        'buy_price'  => 'float',
        'sell_price' => 'float',
        'buy_order'  => 'float',
        'sell_order' => 'float',
    ];
}
