<?php

namespace App\Http\Controllers;

use App\Models\WatchlistItem;
use Illuminate\Http\Request;

class WatchlistItemController extends Controller
{
    public function index(Request $request)
    {
        $search = $request->query('search', '');

        $items = WatchlistItem::query()
            ->when($search, function ($q) use ($search) {
                $q->where('item_name', 'like', "%{$search}%")
                  ->orWhere('hypixel_id', 'like', "%{$search}%");
            })
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($items);
    }

    public function show(WatchlistItem $watchlist)
    {
        return response()->json($watchlist);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'item_name'  => 'required|string|max:255',
            'hypixel_id' => 'required|string|max:255',
        ]);

        $item = WatchlistItem::create($data);

        return response()->json($item, 201);
    }

    public function update(Request $request, WatchlistItem $watchlist)
    {
        $data = $request->validate([
            'item_name'  => 'required|string|max:255',
            'hypixel_id' => 'required|string|max:255',
        ]);

        $watchlist->update($data);

        return response()->json($watchlist);
    }

    public function destroy(WatchlistItem $watchlist)
    {
        $watchlist->delete();

        return response()->json(['message' => 'Watchlist item deleted successfully.']);
    }
}
