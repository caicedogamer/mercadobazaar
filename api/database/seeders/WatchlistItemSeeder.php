<?php

namespace Database\Seeders;

use App\Models\WatchlistItem;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Http;

class WatchlistItemSeeder extends Seeder
{
    public function run(): void
    {
        // ── 1. Bazaar ────────────────────────────────────────────────────
        $this->command->info('Fetching Hypixel Bazaar...');

        $bazaarResponse = Http::timeout(15)->get('https://api.hypixel.net/v2/skyblock/bazaar');

        $bazaarProducts = [];
        if ($bazaarResponse->ok() && $bazaarResponse->json('success')) {
            $bazaarProducts = $bazaarResponse->json('products', []);
        } else {
            $this->command->warn('Bazaar fetch failed — prices will be null for bazaar items.');
        }

        // ── 2. BIN auctions (pages 0-2 for auction-only items) ───────────
        $this->command->info('Fetching BIN auctions (pages 0-2)...');

        $binPrices = [];
        for ($page = 0; $page <= 2; $page++) {
            $auctionResponse = Http::timeout(15)->get("https://api.hypixel.net/v2/skyblock/auctions?page={$page}");
            if (!$auctionResponse->ok()) {
                continue;
            }
            foreach ($auctionResponse->json('auctions', []) as $auction) {
                if (empty($auction['bin'])) {
                    continue;
                }
                $id    = $auction['item_name'] ?? '';
                $price = (float) ($auction['starting_bid'] ?? 0);
                if ($price <= 0) {
                    continue;
                }
                // Keep track of the lowest BIN per item name
                if (!isset($binPrices[$id]) || $price < $binPrices[$id]) {
                    $binPrices[$id] = $price;
                }
            }
        }

        // ── 3. Upsert bazaar items ────────────────────────────────────────
        $created = 0;
        $updated = 0;

        foreach ($bazaarProducts as $hypixelId => $data) {
            $itemName = collect(explode('_', $hypixelId))
                ->map(fn ($word) => ucfirst(strtolower($word)))
                ->join(' ');

            $qs = $data['quick_status'] ?? [];

            // sell_summary[0].pricePerUnit = what you pay to insta-buy  → buy_price
            // buy_summary[0].pricePerUnit  = what you receive insta-sell → sell_price
            $buyPrice  = (float) ($data['sell_summary'][0]['pricePerUnit'] ?? $qs['sellPrice']  ?? 0) ?: null;
            $sellPrice = (float) ($data['buy_summary'][0]['pricePerUnit']  ?? $qs['buyPrice']   ?? 0) ?: null;

            // buy_order / sell_order from quick_status
            $buyOrder  = (float) ($qs['buyPrice']  ?? 0) ?: null;
            $sellOrder = (float) ($qs['sellPrice'] ?? 0) ?: null;

            $item = WatchlistItem::updateOrCreate(
                ['hypixel_id' => $hypixelId],
                [
                    'item_name'  => $itemName,
                    'buy_price'  => $buyPrice,
                    'sell_price' => $sellPrice,
                    'buy_order'  => $buyOrder,
                    'sell_order' => $sellOrder,
                ]
            );

            $item->wasRecentlyCreated ? $created++ : $updated++;
        }

        $this->command->info("Bazaar done: {$created} created, {$updated} updated.");

        // ── 4. Auction-only items already in watchlist ────────────────────
        $auctionUpdated = 0;

        WatchlistItem::whereNotIn('hypixel_id', array_keys($bazaarProducts))->each(function ($item) use ($binPrices, &$auctionUpdated) {
            $lowestBin = $binPrices[$item->item_name] ?? null;

            $item->update([
                'buy_price'  => $lowestBin,
                'sell_price' => null,
                'buy_order'  => null,
                'sell_order' => null,
            ]);

            $auctionUpdated++;
        });

        $this->command->info("Auction-only items updated: {$auctionUpdated}.");
    }
}
