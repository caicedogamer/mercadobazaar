# MercadoBazaar - Laravel Migration & Implementation Plan

**Date:** April 30, 2026  
**Objective:** Convert MercadoBazaar from static frontend to Laravel-based full-stack application with API backend

---

## 📋 Overview

This plan outlines the complete migration of MercadoBazaar from a vanilla JavaScript frontend application to a Laravel-based backend with RESTful API, database integration, and dynamic data management.

**Current State:** Static HTML/CSS/JS with client-side Hypixel API calls  
**Target State:** Laravel backend with MySQL database, API controllers, and dynamic models

---

## 🎯 Phase 1: Environment Setup & Infrastructure

### Task 1.1: Install Laravel
**Command:**
```bash
composer create-project laravel/laravel mercadobazaar
cd mercadobazaar
```
**Deliverable:** Fresh Laravel project with default structure

### Task 1.2: Create Database in PHPMyAdmin
**Actions:**
1. Open PHPMyAdmin interface
2. Create new database: `mercadobazaar_db`
3. Set character set to `utf8mb4`
4. Document credentials:
   - Host: `localhost` (or server IP)
   - Username: `root` (or custom)
   - Password: `[your_password]`
   - Database: `mercadobazaar_db`

**Deliverable:** Active MySQL database

### Task 1.3: Configure .ENV File
**File:** `.env`  
**Modifications:**
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=mercadobazaar_db
DB_USERNAME=root
DB_PASSWORD=your_password

HYPIXEL_API_BASE=https://api.hypixel.net
```
**Deliverable:** Configured environment variables

### Task 1.4: Run Initial Migration
**Command:**
```bash
php artisan migrate
```
**Output:** Creates default tables (users, migrations, password_resets, etc.)  
**Deliverable:** Database schema initialized

---

## 🎯 Phase 2: Model & Database Schema Creation

### Task 2.1: Create Bazaar Item Model
**Command:**
```bash
php artisan make:model BazaarItem
```
**Output:** `app/Models/BazaarItem.php`

### Task 2.2: Create Bazaar Item Migration
**Command:**
```bash
php artisan make:migration create_bazaar_items_table
```
**Output:** `database/migrations/[timestamp]_create_bazaar_items_table.php`

**Schema Definition:**
```php
Schema::create('bazaar_items', function (Blueprint $table) {
    $table->id();
    $table->string('hypixel_id')->unique();        // Hypixel product ID
    $table->string('name');                         // Item name (e.g., "Gold Ingot")
    $table->text('description')->nullable();
    $table->float('buy_price', 11, 2);             // Current buy price
    $table->float('sell_price', 11, 2);            // Current sell price
    $table->integer('buy_volume');                  // Buy volume
    $table->integer('sell_volume');                 // Sell volume
    $table->float('profit_margin', 8, 2);          // Calculated margin %
    $table->string('image_url')->nullable();        // CDN image URL
    $table->timestamps();                           // created_at, updated_at
});
```

**Deliverable:** Bazaar Items table migration file

### Task 2.3: Create Auction Item Model
**Command:**
```bash
php artisan make:model AuctionItem
```

### Task 2.4: Create Auction Item Migration
**Command:**
```bash
php artisan make:migration create_auction_items_table
```

**Schema Definition:**
```php
Schema::create('auction_items', function (Blueprint $table) {
    $table->id();
    $table->string('hypixel_auction_id')->unique();
    $table->string('item_name');
    $table->text('description')->nullable();
    $table->float('starting_bid', 11, 2);
    $table->float('highest_bid', 11, 2)->nullable();
    $table->string('seller_name');
    $table->timestamp('started_at');
    $table->timestamp('ends_at');
    $table->boolean('claimed')->default(false);
    $table->string('image_url')->nullable();
    $table->timestamps();
});
```

**Deliverable:** Auction Items table migration file

### Task 2.5: Create API Key Model (Optional)
**Command:**
```bash
php artisan make:model ApiKey
```

**Schema Definition:**
```php
Schema::create('api_keys', function (Blueprint $table) {
    $table->id();
    $table->unsignedBigInteger('user_id');
    $table->string('key')->unique();
    $table->timestamp('last_used_at')->nullable();
    $table->boolean('active')->default(true);
    $table->timestamps();
    $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
});
```

**Deliverable:** API Keys table for tracking user Hypixel keys

### Task 2.6: Run Migrations
**Command:**
```bash
php artisan migrate
```
**Output:** Creates `bazaar_items`, `auction_items`, `api_keys` tables  
**Deliverable:** All tables created in database

---

## 🎯 Phase 3: Model Configuration

### Task 3.1: Configure BazaarItem Model
**File:** `app/Models/BazaarItem.php`

**Content:**
```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BazaarItem extends Model
{
    protected $fillable = [
        'hypixel_id',
        'name',
        'description',
        'buy_price',
        'sell_price',
        'buy_volume',
        'sell_volume',
        'profit_margin',
        'image_url'
    ];
    
    protected $casts = [
        'buy_price' => 'float',
        'sell_price' => 'float',
        'profit_margin' => 'float',
    ];

    // Calculate profit automatically
    public function getCalculatedProfitAttribute()
    {
        return $this->sell_price - $this->buy_price;
    }
}
```

**Deliverable:** Configured BazaarItem model

### Task 3.2: Configure AuctionItem Model
**File:** `app/Models/AuctionItem.php`

**Content:**
```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AuctionItem extends Model
{
    protected $fillable = [
        'hypixel_auction_id',
        'item_name',
        'description',
        'starting_bid',
        'highest_bid',
        'seller_name',
        'started_at',
        'ends_at',
        'claimed',
        'image_url'
    ];

    protected $casts = [
        'started_at' => 'datetime',
        'ends_at' => 'datetime',
        'claimed' => 'boolean',
    ];

    // Get time remaining
    public function getTimeRemainingAttribute()
    {
        return $this->ends_at->diffForHumans();
    }
}
```

**Deliverable:** Configured AuctionItem model

---

## 🎯 Phase 4: API Controllers

### Task 4.1: Create BazaarItem Controller
**Command:**
```bash
php artisan make:controller BazaarItemController --resource
```
**Output:** `app/Http/Controllers/BazaarItemController.php`

### Task 4.2: Implement BazaarItem Controller Methods
**File:** `app/Http/Controllers/BazaarItemController.php`

```php
<?php

namespace App\Http\Controllers;

use App\Models\BazaarItem;
use Illuminate\Http\Request;

class BazaarItemController extends Controller
{
    // GET /api/bazaar - Get all items
    public function index(Request $request)
    {
        $query = BazaarItem::query();

        // Filter by search
        if ($request->has('search')) {
            $query->where('name', 'like', '%' . $request->search . '%');
        }

        // Sort options
        $sortBy = $request->get('sort', 'profit_margin');
        $query->orderBy($sortBy, $request->get('order', 'desc'));

        return $query->paginate(20);
    }

    // GET /api/bazaar/{id} - Get single item
    public function show($id)
    {
        return BazaarItem::findOrFail($id);
    }

    // POST /api/bazaar - Create item (Admin only)
    public function store(Request $request)
    {
        $validated = $request->validate([
            'hypixel_id' => 'required|unique:bazaar_items',
            'name' => 'required|string',
            'buy_price' => 'required|numeric',
            'sell_price' => 'required|numeric',
            'buy_volume' => 'required|integer',
            'sell_volume' => 'required|integer',
            'image_url' => 'nullable|url'
        ]);

        $item = BazaarItem::create($validated);
        return response()->json($item, 201);
    }

    // PUT /api/bazaar/{id} - Update item
    public function update(Request $request, $id)
    {
        $item = BazaarItem::findOrFail($id);

        $validated = $request->validate([
            'buy_price' => 'numeric',
            'sell_price' => 'numeric',
            'buy_volume' => 'integer',
            'sell_volume' => 'integer',
        ]);

        $item->update($validated);
        
        // Recalculate profit margin
        $item->profit_margin = (($item->sell_price - $item->buy_price) / $item->buy_price) * 100;
        $item->save();

        return response()->json($item);
    }

    // DELETE /api/bazaar/{id} - Delete item
    public function destroy($id)
    {
        $item = BazaarItem::findOrFail($id);
        $item->delete();
        
        return response()->json(['message' => 'Item deleted'], 200);
    }
}
```

**Deliverable:** Complete BazaarItem controller with CRUD operations

### Task 4.3: Create AuctionItem Controller
**Command:**
```bash
php artisan make:controller AuctionItemController --resource
```

**Implementation:** Similar to BazaarItemController with auction-specific logic

---

## 🎯 Phase 5: API Routes Configuration

### Task 5.1: Configure API Routes
**File:** `routes/api.php`

```php
<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\BazaarItemController;
use App\Http\Controllers\AuctionItemController;

// Bazaar routes
Route::apiResource('bazaar', BazaarItemController);
Route::get('/bazaar/search', [BazaarItemController::class, 'index']);

// Auction routes
Route::apiResource('auctions', AuctionItemController);
Route::get('/auctions/search', [AuctionItemController::class, 'index']);

// Hypixel API integration (internal endpoint)
Route::post('/sync/bazaar', [BazaarItemController::class, 'syncFromHypixel']);
Route::post('/sync/auctions', [AuctionItemController::class, 'syncFromHypixel']);
```

**Deliverable:** Configured API routes

---

## 🎯 Phase 6: CORS Configuration (Important!)

### Task 6.1: Install Laravel CORS
**Command:**
```bash
composer require fruitcake/laravel-cors
```

### Task 6.2: Configure CORS
**File:** `config/cors.php`

```php
'paths' => ['api/*'],
'allowed_methods' => ['*'],
'allowed_origins' => ['*'], // Or specific domains
'allowed_origins_patterns' => [],
'allowed_headers' => ['*'],
'exposed_headers' => [],
'max_age' => 0,
'supports_credentials' => false,
```

### Task 6.3: Update HTTP Kernel
**File:** `app/Http/Kernel.php`

Ensure middleware is registered:
```php
protected $middleware = [
    // ...
    \Fruitcake\Cors\HandleCors::class,
];
```

### Task 6.4: Publish Configuration
**Command:**
```bash
php artisan vendor:publish --tag=cors
```

### Task 6.5: Clear Cache
**Command:**
```bash
php artisan config:cache
```

**Deliverable:** CORS enabled for cross-origin requests

---

## 🎯 Phase 7: Frontend Integration

### Task 7.1: Move Frontend Files to Public
**Actions:**
1. Copy HTML files to `resources/views/`
2. Copy CSS files to `public/css/`
3. Copy existing JS files to `public/js/`
4. Copy images to `public/images/`

### Task 7.2: Create Blade Templates
**File:** `resources/views/index.blade.php`

Replace current API calls with Laravel backend:
```javascript
// Old: Direct Hypixel API call
// New: Call Laravel API endpoint
const loadBazaar = async () => {
    const response = await fetch('/api/bazaar');
    const items = await response.json();
    renderItems(items.data);
};
```

### Task 7.3: Update API Module (api.js)
Replace direct Hypixel calls with Laravel endpoints:
```javascript
const API = {
    // Old endpoint: https://api.hypixel.net/skyblock/bazaar
    // New endpoint: /api/bazaar
    fetchBazaar: async () => {
        const response = await fetch('/api/bazaar');
        return response.json();
    },
    
    fetchAuctions: async (page = 1) => {
        const response = await fetch(`/api/auctions?page=${page}`);
        return response.json();
    }
};
```

**Deliverable:** Frontend integrated with Laravel API

---

## 🎯 Phase 8: Hypixel API Synchronization

### Task 8.1: Create Sync Service
**File:** `app/Services/HypixelSyncService.php`

```php
<?php

namespace App\Services;

use App\Models\BazaarItem;
use Illuminate\Support\Facades\Http;

class HypixelSyncService
{
    protected $apiBase = 'https://api.hypixel.net';

    public function syncBazaar($apiKey)
    {
        $response = Http::get("{$this->apiBase}/skyblock/bazaar", [
            'key' => $apiKey
        ]);

        if (!$response->successful()) {
            throw new \Exception('Hypixel API error: ' . $response->status());
        }

        $data = $response->json();
        
        foreach ($data['products'] as $product) {
            BazaarItem::updateOrCreate(
                ['hypixel_id' => $product['product_id']],
                [
                    'name' => $product['product_name'],
                    'buy_price' => $product['buy_summary'][0]['pricePerUnit'] ?? 0,
                    'sell_price' => $product['sell_summary'][0]['pricePerUnit'] ?? 0,
                    'buy_volume' => $product['buy_volume'],
                    'sell_volume' => $product['sell_volume'],
                ]
            );
        }

        return ['synced' => count($data['products'])];
    }
}
```

**Deliverable:** Service to sync Hypixel data to Laravel database

### Task 8.2: Create Sync Command
**Command:**
```bash
php artisan make:command SyncHypixelData
```

**File:** `app/Console/Commands/SyncHypixelData.php`

```php
<?php

namespace App\Console\Commands;

use App\Services\HypixelSyncService;
use Illuminate\Console\Command;

class SyncHypixelData extends Command
{
    protected $signature = 'sync:hypixel {--key=}';
    protected $description = 'Sync Hypixel Bazaar and Auction House data';

    public function handle()
    {
        $key = $this->option('key') ?? env('HYPIXEL_API_KEY');
        
        $service = new HypixelSyncService();
        $result = $service->syncBazaar($key);
        
        $this->info("Synced {$result['synced']} items");
    }
}
```

**Deliverable:** Command to periodically sync Hypixel data

---

## 🎯 Phase 9: Testing & Validation

### Task 9.1: Start Laravel Development Server
**Command:**
```bash
php artisan serve
```
Or with custom host/port:
```bash
php artisan serve --host 192.168.20.25 --port 8000
```

**Output:** Server running at `http://localhost:8000`

### Task 9.2: Test API Endpoints
**Test Cases:**

| Endpoint | Method | Expected | Status |
|----------|--------|----------|--------|
| `/api/bazaar` | GET | List all items (paginated) | ⬜ |
| `/api/bazaar/1` | GET | Single item details | ⬜ |
| `/api/bazaar` | POST | Create new item | ⬜ |
| `/api/bazaar/1` | PUT | Update item | ⬜ |
| `/api/bazaar/1` | DELETE | Delete item | ⬜ |
| `/api/auctions` | GET | List auctions | ⬜ |
| `/api/bazaar?search=gold` | GET | Search results | ⬜ |
| `/api/bazaar?sort=profit_margin` | GET | Sorted results | ⬜ |

### Task 9.3: Validate Frontend Integration
- [ ] API key modal functions
- [ ] Bazaar items load and display
- [ ] Search functionality works
- [ ] Sorting functions correctly
- [ ] Responsive design maintained

**Deliverable:** Fully tested API and frontend integration

---

## 🎯 Phase 10: Database Seeding (Optional)

### Task 10.1: Create Seeder
**Command:**
```bash
php artisan make:seeder BazaarItemSeeder
```

**File:** `database/seeders/BazaarItemSeeder.php`

```php
<?php

namespace Database\Seeders;

use App\Models\BazaarItem;
use Illuminate\Database\Seeder;

class BazaarItemSeeder extends Seeder
{
    public function run()
    {
        BazaarItem::create([
            'hypixel_id' => 'GOLD_INGOT',
            'name' => 'Gold Ingot',
            'buy_price' => 2.5,
            'sell_price' => 2.3,
            'buy_volume' => 100000,
            'sell_volume' => 95000,
            'profit_margin' => -8.0,
        ]);

        // Add more items...
    }
}
```

### Task 10.2: Run Seeder
**Command:**
```bash
php artisan db:seed --class=BazaarItemSeeder
```

**Deliverable:** Sample data in database for testing

---

## 🎯 Phase 11: Deployment

### Task 11.1: Environment Configuration
Ensure `.env` is properly configured for production environment

### Task 11.2: Run Migrations on Server
```bash
php artisan migrate --force
```

### Task 11.3: Clear Cache
```bash
php artisan config:cache
php artisan route:cache
```

### Task 11.4: Deploy to Azure Static Web Apps (or alternative)
Update deployment workflow for Laravel backend

**Deliverable:** Application live in production

---

## 📊 Project Structure After Migration

```
mercadobazaar/
├── app/
│   ├── Models/
│   │   ├── BazaarItem.php
│   │   └── AuctionItem.php
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── BazaarItemController.php
│   │   │   └── AuctionItemController.php
│   │   └── Kernel.php
│   ├── Services/
│   │   └── HypixelSyncService.php
│   └── Console/
│       └── Commands/
│           └── SyncHypixelData.php
├── database/
│   ├── migrations/
│   │   ├── create_bazaar_items_table.php
│   │   └── create_auction_items_table.php
│   └── seeders/
│       └── BazaarItemSeeder.php
├── resources/
│   └── views/
│       ├── index.blade.php
│       ├── auctions.blade.php
│       └── about.blade.php
├── public/
│   ├── css/
│   ├── js/
│   └── images/
├── routes/
│   └── api.php
├── config/
│   └── cors.php
└── .env
```

---

## ⚠️ Common Issues & Solutions

### CORS Error
**Problem:** "Access to XMLHttpRequest blocked by CORS policy"  
**Solution:** Complete Phase 6 (CORS Configuration)

### Database Connection Error
**Problem:** "SQLSTATE[HY000] [2002] Connection refused"  
**Solution:** Verify `.env` database credentials and ensure MySQL is running

### API Key Not Found
**Problem:** Routes return 404  
**Solution:** Run `php artisan route:list` to verify routes are registered

### Migration Fails
**Problem:** "SQLSTATE[HY000]: General error"  
**Solution:** Ensure table names are plural and follow Laravel conventions

---

## 📋 Implementation Checklist

### Phase 1: Setup
- [ ] Laravel installed
- [ ] Database created in PHPMyAdmin
- [ ] .ENV configured
- [ ] Initial migrations run

### Phase 2: Models
- [ ] BazaarItem model & migration created
- [ ] AuctionItem model & migration created
- [ ] All migrations executed

### Phase 3: Configuration
- [ ] Models configured with $fillable properties
- [ ] Model casts defined for data types

### Phase 4: Controllers
- [ ] BazaarItemController with all CRUD methods
- [ ] AuctionItemController with all CRUD methods
- [ ] Validation implemented

### Phase 5: Routes
- [ ] API routes configured
- [ ] All endpoints tested and working

### Phase 6: CORS
- [ ] Fruitcake CORS installed
- [ ] CORS middleware configured
- [ ] Configuration published and cached

### Phase 7: Frontend
- [ ] Frontend files moved to public/resources
- [ ] Blade templates created
- [ ] API endpoints updated in JavaScript

### Phase 8: Sync Service
- [ ] HypixelSyncService created
- [ ] Sync command created
- [ ] Tested data synchronization

### Phase 9: Testing
- [ ] All endpoints tested manually
- [ ] Frontend-backend integration verified
- [ ] Search and sort functions working

### Phase 10: Seeding (Optional)
- [ ] Seeder created and tested

### Phase 11: Deployment
- [ ] Environment configured for production
- [ ] Migrations run on server
- [ ] Cache cleared
- [ ] Application live

---

## 🚀 Quick Start Command Reference

```bash
# Phase 1: Setup
composer create-project laravel/laravel mercadobazaar
cd mercadobazaar
php artisan migrate

# Phase 2-3: Models
php artisan make:model BazaarItem
php artisan make:migration create_bazaar_items_table
# Edit migration, then:
php artisan migrate

# Phase 4: Controller
php artisan make:controller BazaarItemController --resource
# Edit controller methods

# Phase 6: CORS
composer require fruitcake/laravel-cors
php artisan vendor:publish --tag=cors
php artisan config:cache

# Phase 9: Run
php artisan serve

# Phase 10: Seeding
php artisan make:seeder BazaarItemSeeder
php artisan db:seed
```

---

**End of Implementation Plan**

Next Steps: Begin Phase 1 with Laravel installation and database setup.
