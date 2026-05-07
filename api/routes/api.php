<?php

use App\Http\Controllers\WatchlistItemController;
use Illuminate\Support\Facades\Route;

Route::get('health', fn () => response()->json(['status' => 'ok', 'api' => 'MercadoBazaar Watchlist API']));

Route::apiResource('watchlist', WatchlistItemController::class);
