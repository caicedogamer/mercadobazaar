# MercadoBazaar - Laravel Implementation - EXECUTABLE GUIDE

**Date:** April 30, 2026  
**Status:** Ready to execute step-by-step  
**Total Estimated Time:** 3-4 hours  
**Audience:** Claude AI / Automated Execution  
**Purpose:** Convert MercadoBazaar from static frontend to Laravel backend with MySQL database and RESTful API

---

## 🤖 AI EXECUTION NOTES (IMPORTANT - READ FIRST)

**This document is designed for AI execution. Here's what you need to know:**

### Key Instructions for AI
1. **Follow sequentially:** Execute phases in order (1→2→3...11). Don't skip ahead.
2. **Terminal windows:** Some phases require 2+ terminal windows open simultaneously:
   - Terminal 1: Long-running server (`php artisan serve`)
   - Terminal 2+: Other commands (curl tests, file editing, etc.)
   - AI Note: Don't close Terminal 1 while running other commands in Terminal 2
3. **File editing:** When instructed to edit files:
   - Use exact file paths provided
   - Replace ENTIRE file content when `"Replace all content with:"` is shown
   - Save after every edit (Ctrl+S)
4. **Verification steps:** After each major step, verify success by:
   - Checking terminal output matches "Expected Output" shown
   - Checking file/database changes using PHPMyAdmin
   - Running verification commands provided
5. **Error handling:** If a step fails:
   - Read error message carefully
   - Find error type in "Troubleshooting" section
   - Fix issue and retry
   - Don't proceed until issue is resolved
6. **Path handling:**
   - `mercadobazaar/` = The NEW Laravel project directory (being created)
   - `c:\Users\ASUS\Dropbox\Web and mobile development\Website\` = EXISTING project (unchanged)
   - Use forward slashes `/` in all commands (even on Windows PowerShell)
7. **Database operations:** Each step creates tables/columns:
   - Verify changes in PHPMyAdmin between phases
   - Check table structures match migration definitions
   - Confirm data persists after API tests

### Expected Behavior
- **Composer:** May take 2-3 minutes per install
- **Server startup:** `php artisan serve` takes 3-5 seconds
- **API responses:** Always JSON format with status codes
- **File copying:** Use `cp` command (Unix/PowerShell supports it)
- **Migrations:** Each run creates timestamp-prefixed files

### Success Criteria (AI Must Verify)
- ✅ All 11 phases completed without errors
- ✅ Database tables exist with correct columns
- ✅ API endpoints respond correctly to curl requests
- ✅ Frontend files copied to `public/` directory
- ✅ No connection/permission errors in logs
- ✅ PHPMyAdmin shows data from all test operations
- ✅ No broken symlinks or missing files

### Critical Rules - Don't Break These
- ⚠️ Never run `php artisan migrate` twice on same database
- ⚠️ Never delete or overwrite `.env` file
- ⚠️ Never close Terminal 1 (server) while other tests run
- ⚠️ Always verify database connections BEFORE running migrations
- ⚠️ Always save files after editing
- ⚠️ Always use `cd mercadobazaar` before running artisan commands
- ⚠️ Wait 3-5 seconds after starting server before running curl tests

---

## 📍 PROJECT CONTEXT

**Existing Project Location:** `c:\Users\ASUS\Dropbox\Web and mobile development\Website`

**Current State:**
- Static HTML files: `/html/index.html`, `/html/auctions.html`, `/html/about.html`
- CSS files: `/css/` directory with multiple stylesheets
- JavaScript: `/js/api.js` (makes Hypixel API calls), `/js/index.js`, `/js/auctions.js`
- Images: `/images_general/`, `/Images_bazaar/`, `/images_auction/`
- No backend server
- No database
- Direct client-side API calls to Hypixel

**Target State After Implementation:**
- Laravel backend at `mercadobazaar/` directory
- MySQL database: `mercadobazaar_db`
- RESTful API endpoints: `/api/bazaar/*`, `/api/auctions/*`
- Frontend files copied to Laravel's `public/` directory
- Database-backed item tracking
- Server-side Hypixel API integration (optional)

---

## ⚠️ PREREQUISITES - VERIFY BEFORE STARTING

**System Requirements:**
```bash
# Terminal 1: Verify all required tools installed
php -v                    # Must be 8.0 or higher
composer -v              # Composer must be installed
mysql --version          # MySQL client
```

**Expected Outputs:**
- PHP: `PHP X.X.X` (8.0 minimum)
- Composer: `Composer X.X.X`
- MySQL: `mysql Ver X.X.X`

**Environment Check:**
```bash
# Check MySQL service is running
mysql -u root -p         # When prompted, enter password (or press Enter if no password)
# If connection works, type: exit
```

**Browser Access:**
- PHPMyAdmin accessible at: `http://localhost/phpmyadmin`
- Default credentials: Username `root`, Password `[blank or your password]`

**IF ANY CHECK FAILS:**
- PHP not found: Install PHP 8.0+ from php.net
- Composer not found: Install from getcomposer.org
- MySQL not found: Install MySQL Server from mysql.com
- PHPMyAdmin not accessible: Check XAMPP/WAMP installation

**PROCEED ONLY when all checks pass.**

---

## 🎬 BEFORE YOU START: IMPORTANT CONTEXT FOR AI

**Decision Point:** The guide will create a NEW Laravel project in a directory called `mercadobazaar/`. This is SEPARATE from the existing project. After Laravel setup, we'll copy existing frontend files (HTML, CSS, JS) into the new Laravel project's `public/` directory.

**File Organization After Completion:**
```
Original Project (unchanged):
  c:\Users\ASUS\Dropbox\Web and mobile development\Website
    ├── html/          (kept as-is)
    ├── css/           (kept as-is)
    ├── js/            (kept as-is)
    ├── images_general/
    └── [new docs]

New Laravel Project (created by this process):
  c:\Users\ASUS\Dropbox\Web and mobile development\mercadobazaar
    ├── app/           (models, controllers)
    ├── database/      (migrations)
    ├── public/        (copied HTML, CSS, JS from original)
    ├── routes/        (API endpoints)
    └── [Laravel structure]
```

---

## PHASE 1: ENVIRONMENT SETUP (30 minutes)

### STEP 1.1: Install Laravel Framework

**Purpose:** Create fresh Laravel project structure with all necessary files and composer dependencies.

**Location:** Execute commands in terminal, in a directory where you want to create Laravel project (e.g., Desktop or Documents, NOT inside existing Website folder)

**Execute:**
```bash
composer create-project laravel/laravel mercadobazaar
cd mercadobazaar
```

**Expected Console Output:**
```
Creating project from package laravel/laravel
Installing dependencies from lock file (including require-dev)
Downloading laravel/framework (v10.x.x)...
...
Applications ready! Build something amazing.
```

**Time:** ~2-3 minutes (depends on internet speed)

**Verify - Check directory structure created:**
```
mercadobazaar/
├── app/                    # Models, Controllers, etc.
│   ├── Models/
│   └── Http/
│       └── Controllers/
├── bootstrap/              # Framework bootstrap files
├── config/                 # Configuration files
├── database/               # Migrations, Seeders
│   ├── migrations/
│   └── seeders/
├── public/                 # Web root (where frontend files go)
│   ├── css/
│   ├── js/
│   ├── images/
│   └── index.php
├── resources/              # Views, language files
│   └── views/
├── routes/                 # Route definitions
│   ├── api.php            # API routes (we'll edit this)
│   └── web.php
├── storage/                # Logs, cache
├── tests/                  # Test files
├── vendor/                 # Composer dependencies (~500MB)
├── .env                    # Environment configuration (IMPORTANT - we'll edit this)
├── composer.json           # Project dependencies
├── composer.lock           # Locked dependency versions
├── artisan                 # Laravel CLI tool (executable)
└── package.json            # Node dependencies
```

**If directory not created:** Composer might have failed. Check error messages. Common issues:
- "permission denied": Run with `sudo` on macOS/Linux
- "disk space": Ensure 1GB+ free space
- "network error": Check internet connection

---

### STEP 1.2: Create MySQL Database in PHPMyAdmin

**Purpose:** Create empty MySQL database where all application data will be stored.

**Prerequisites:** MySQL server running, PHPMyAdmin accessible

**Steps:**
1. Open browser: `http://localhost/phpmyadmin`
2. Login with credentials (username: `root`, password: blank or your MySQL password)
3. On left sidebar, click **"New"** button
4. **Database name field:** Enter exactly `mercadobazaar_db`
5. **Collation dropdown:** Select `utf8mb4_unicode_ci` (for proper character encoding)
6. Click **"Create"** button

**Expected Result:**
- Database appears in left sidebar
- Show message: "Database mercadobazaar_db has been created."
- Left sidebar now shows: `mercadobazaar_db` in the list

**Troubleshooting:**
- "Access denied": Check MySQL is running and correct password entered
- "Database name exists": If `mercadobazaar_db` already exists, skip this step
- No databases shown: MySQL service not running, restart it

---

### STEP 1.3: Configure .ENV File

**Purpose:** Tell Laravel how to connect to MySQL database and configure application settings.

**File Location:** `mercadobazaar/.env` (in root of Laravel project created in STEP 1.1)

**What is .ENV?** Configuration file storing sensitive credentials (passwords, API keys) that shouldn't be in version control. Laravel reads this on startup.

**Edit Instructions:**
1. Open file `mercadobazaar/.env` with text editor
2. Find section starting with `DB_CONNECTION=`
3. Replace entire database configuration section

**Find and replace these lines:**
```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=mysql
DB_USERNAME=root
DB_PASSWORD=
```

**Replace with:**
```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=mercadobazaar_db
DB_USERNAME=root
DB_PASSWORD=

HYPIXEL_API_BASE=https://api.hypixel.net
APP_URL=http://localhost:8000
```

**Variable Explanations:**
- `DB_CONNECTION`: Database type (mysql = MySQL)
- `DB_HOST`: Server location (127.0.0.1 = localhost/your computer)
- `DB_PORT`: MySQL port (3306 is standard)
- `DB_DATABASE`: Database name (MUST MATCH what you created in Step 1.2)
- `DB_USERNAME`: MySQL username (root is default)
- `DB_PASSWORD`: MySQL password (leave blank if no password)
- `HYPIXEL_API_BASE`: External API endpoint used for Hypixel integration
- `APP_URL`: Application access URL (for local development)

**Save file (Ctrl+S)**

**Verify:**
- File contains `DB_DATABASE=mercadobazaar_db`
- File contains `DB_USERNAME=root`
- No quotes around values

---

### STEP 1.4: Run Initial Database Migration

**Purpose:** Create default Laravel tables in database (users, migrations, password_resets, personal_access_tokens).

**What is a Migration?** A migration is a PHP file that describes how to create/modify database tables. Laravel comes with several default migrations.

**Prerequisites:**
- .ENV file configured with correct database credentials
- MySQL server running
- Database `mercadobazaar_db` created

**Execute (in `mercadobazaar/` directory):**
```bash
php artisan migrate
```

**Expected Console Output:**
```
Migration table created successfully.
Migrating: 2014_10_12_000000_create_users_table
Migrating: 2014_10_12_100000_create_password_resets_table
Migrating: 2019_08_19_000000_create_failed_jobs_table
Migrating: 2019_12_14_000001_create_personal_access_tokens_table
Migrated:  2014_10_12_000000_create_users_table (15.23ms)
Migrated:  2014_10_12_100000_create_password_resets_table (10.45ms)
Migrated:  2019_08_19_000000_create_failed_jobs_table (8.67ms)
Migrated:  2019_12_14_000001_create_personal_access_tokens_table (12.34ms)
```

**What just happened:**
1. Laravel created `migrations` table in database (tracks which migrations ran)
2. Laravel read 4 default migration files from `database/migrations/`
3. Laravel executed SQL to create 4 default tables in `mercadobazaar_db`

**Verify in PHPMyAdmin:**
1. Open `http://localhost/phpmyadmin`
2. Select database `mercadobazaar_db` from left sidebar
3. Check table list - should show 4 tables:
   - `users`
   - `migrations`
   - `password_resets`
   - `personal_access_tokens`

**If Migration Fails:**
- "SQLSTATE[HY000] [2002] Connection refused": MySQL not running, restart MySQL service
- "SQLSTATE[HY000] [1049] Unknown database": Database name wrong in .ENV, fix and try again
- "SQLSTATE[28000] [1045] Access denied": Wrong username/password in .ENV, correct credentials and try again
- "PDOException: SQLSTATE[HY000]": Check .ENV database settings and MySQL connectivity

**Next Step:** If migration succeeded, proceed to PHASE 2

---

## PHASE 2: MODELS & MIGRATIONS (45 minutes)

**What Happens in This Phase:**
- Create Model classes (PHP objects representing database tables)
- Create Migration files (define database table structure)
- Execute migrations to create actual tables in MySQL

**Why Two Things?**
- **Model** (e.g., `BazaarItem.php`): PHP class handling data logic and relationships
- **Migration** (e.g., `create_bazaar_items_table.php`): Blueprint for creating database table

**Example:** 
- Model `BazaarItem` represents one bazaar item in PHP
- Migration defines SQL table `bazaar_items` with columns (id, name, buy_price, etc.)
- When you save data, Laravel uses Model to store it in database via Migration schema

---

### STEP 2.1: Create BazaarItem Model

**Purpose:** Create PHP class to represent bazaar item data and handle item operations.

**What is a Model?** A Model is a PHP class that represents database table. It provides methods to create, read, update, delete records.

**Execute:**
```bash
php artisan make:model BazaarItem
```

**Expected Output:**
```
Model created successfully.
```

**File Created:** `app/Models/BazaarItem.php`

**Note:** This creates an EMPTY model file. We'll add properties later in PHASE 3.

---

### STEP 2.2: Create BazaarItem Migration

**Purpose:** Create migration file that defines `bazaar_items` table structure.

**What is a Migration?** A migration is a PHP class describing how to create/modify database tables using Laravel's schema builder.

**Execute:**
```bash
php artisan make:migration create_bazaar_items_table
```

**Expected Output:**
```
Migration created successfully.
```

**File Location:** `database/migrations/YYYY_MM_DD_HHMMSS_create_bazaar_items_table.php`

**Note:** The timestamp in filename ensures migrations run in correct order

**Edit the Migration File:**

**Steps:**
1. Navigate to `database/migrations/` folder
2. Find file `YYYY_MM_DD_HHMMSS_create_bazaar_items_table.php` (newest file)
3. Open with text editor
4. Select ALL content and delete it
5. Paste this entire code:

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations - creates the table
     */
    public function up()
    {
        Schema::create('bazaar_items', function (Blueprint $table) {
            $table->id();                                  // Auto-incrementing ID
            $table->string('hypixel_id')->unique();       // Hypixel product ID (unique)
            $table->string('name');                        // Item display name
            $table->text('description')->nullable();       // Item description (optional)
            $table->float('buy_price', 11, 2);            // Buy price (11 digits, 2 decimals)
            $table->float('sell_price', 11, 2);           // Sell price
            $table->integer('buy_volume');                 // Buy volume (quantity bought)
            $table->integer('sell_volume');                // Sell volume (quantity sold)
            $table->float('profit_margin', 8, 2)->default(0);  // Profit margin percentage
            $table->string('image_url')->nullable();       // Image URL (optional)
            $table->timestamps();                          // created_at, updated_at columns
        });
    }

    /**
     * Revert the migrations - deletes the table
     */
    public function down()
    {
        Schema::dropIfExists('bazaar_items');
    }
};
```

**Column Explanations:**
- `id()`: Primary key, auto-incrementing integer
- `hypixel_id`: String, must be unique (no duplicates)
- `name`: String for item name
- `description`: Text field, can be NULL
- `buy_price`: Decimal number, max 11 digits with 2 after decimal (99999999.99)
- `sell_price`: Decimal number
- `buy_volume`: Integer count
- `sell_volume`: Integer count
- `profit_margin`: Decimal percentage
- `image_url`: String URL, can be NULL
- `timestamps()`: Automatically adds created_at and updated_at

**Save file (Ctrl+S)**

---

### STEP 2.3: Create AuctionItem Model
**Execute:**
```bash
php artisan make:model AuctionItem
```

---

### STEP 2.4: Create AuctionItem Migration
**Execute:**
```bash
php artisan make:migration create_auction_items_table
```

**Open migration file and replace with:**
```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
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
    }

    public function down()
    {
        Schema::dropIfExists('auction_items');
    }
};
```

**Save file.**

---

### STEP 2.5: Run Migrations
**Execute:**
```bash
php artisan migrate
```

**Expected output:**
```
Migrating: YYYY_MM_DD_HHMMSS_create_bazaar_items_table
Migrating: YYYY_MM_DD_HHMMSS_create_auction_items_table
Migrated: YYYY_MM_DD_HHMMSS_create_bazaar_items_table (XXms)
Migrated: YYYY_MM_DD_HHMMSS_create_auction_items_table (XXms)
```

**Verify in PHPMyAdmin:**
- Database now has `bazaar_items` and `auction_items` tables with correct columns

---

## PHASE 3: MODEL CONFIGURATION (20 minutes)

### STEP 3.1: Configure BazaarItem Model
**File:** `app/Models/BazaarItem.php`

**Replace entire file with:**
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
        'buy_volume' => 'integer',
        'sell_volume' => 'integer',
    ];

    public function getCalculatedProfitAttribute()
    {
        return $this->sell_price - $this->buy_price;
    }

    public function getMarginPercentageAttribute()
    {
        if ($this->buy_price == 0) return 0;
        return (($this->sell_price - $this->buy_price) / $this->buy_price) * 100;
    }
}
```

**Save file.**

---

### STEP 3.2: Configure AuctionItem Model
**File:** `app/Models/AuctionItem.php`

**Replace entire file with:**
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
        'starting_bid' => 'float',
        'highest_bid' => 'float',
    ];

    public function getTimeRemainingAttribute()
    {
        return $this->ends_at->diffForHumans();
    }
}
```

**Save file.**

---

## PHASE 4: CREATE CONTROLLERS (60 minutes)

### STEP 4.1: Create BazaarItemController
**Execute:**
```bash
php artisan make:controller BazaarItemController --resource
```

**File created:** `app/Http/Controllers/BazaarItemController.php`

---

### STEP 4.2: Configure BazaarItemController
**File:** `app/Http/Controllers/BazaarItemController.php`

**Replace entire file with:**
```php
<?php

namespace App\Http\Controllers;

use App\Models\BazaarItem;
use Illuminate\Http\Request;

class BazaarItemController extends Controller
{
    // GET /api/bazaar
    public function index(Request $request)
    {
        $query = BazaarItem::query();

        // Filter by search
        if ($request->has('search')) {
            $query->where('name', 'like', '%' . $request->search . '%');
        }

        // Sort options
        $sortBy = $request->get('sort', 'profit_margin');
        $sortOrder = $request->get('order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        return response()->json($query->paginate(20));
    }

    // GET /api/bazaar/{id}
    public function show($id)
    {
        $item = BazaarItem::findOrFail($id);
        return response()->json($item);
    }

    // POST /api/bazaar
    public function store(Request $request)
    {
        $validated = $request->validate([
            'hypixel_id' => 'required|unique:bazaar_items',
            'name' => 'required|string|max:255',
            'buy_price' => 'required|numeric|min:0',
            'sell_price' => 'required|numeric|min:0',
            'buy_volume' => 'required|integer|min:0',
            'sell_volume' => 'required|integer|min:0',
            'description' => 'nullable|string',
            'image_url' => 'nullable|url'
        ]);

        $validated['profit_margin'] = (($validated['sell_price'] - $validated['buy_price']) / $validated['buy_price']) * 100;

        $item = BazaarItem::create($validated);
        return response()->json($item, 201);
    }

    // PUT /api/bazaar/{id}
    public function update(Request $request, $id)
    {
        $item = BazaarItem::findOrFail($id);

        $validated = $request->validate([
            'buy_price' => 'numeric|min:0',
            'sell_price' => 'numeric|min:0',
            'buy_volume' => 'integer|min:0',
            'sell_volume' => 'integer|min:0',
            'name' => 'string|max:255',
            'description' => 'nullable|string',
            'image_url' => 'nullable|url'
        ]);

        // Recalculate profit margin if prices changed
        if (isset($validated['buy_price']) || isset($validated['sell_price'])) {
            $buyPrice = $validated['buy_price'] ?? $item->buy_price;
            $sellPrice = $validated['sell_price'] ?? $item->sell_price;
            $validated['profit_margin'] = (($sellPrice - $buyPrice) / $buyPrice) * 100;
        }

        $item->update($validated);
        return response()->json($item);
    }

    // DELETE /api/bazaar/{id}
    public function destroy($id)
    {
        $item = BazaarItem::findOrFail($id);
        $item->delete();
        return response()->json(['message' => 'Item deleted successfully'], 200);
    }
}
```

**Save file.**

---

### STEP 4.3: Create AuctionItemController
**Execute:**
```bash
php artisan make:controller AuctionItemController --resource
```

**File created:** `app/Http/Controllers/AuctionItemController.php`

---

### STEP 4.4: Configure AuctionItemController
**File:** `app/Http/Controllers/AuctionItemController.php`

**Replace entire file with:**
```php
<?php

namespace App\Http\Controllers;

use App\Models\AuctionItem;
use Illuminate\Http\Request;

class AuctionItemController extends Controller
{
    // GET /api/auctions
    public function index(Request $request)
    {
        $query = AuctionItem::query();

        // Filter by search
        if ($request->has('search')) {
            $query->where('item_name', 'like', '%' . $request->search . '%');
        }

        // Filter by status (active/ended)
        if ($request->has('status')) {
            if ($request->status === 'active') {
                $query->where('ends_at', '>', now());
            } elseif ($request->status === 'ended') {
                $query->where('ends_at', '<=', now());
            }
        }

        // Sort options
        $sortBy = $request->get('sort', 'ends_at');
        $query->orderBy($sortBy, $request->get('order', 'asc'));

        return response()->json($query->paginate(20));
    }

    // GET /api/auctions/{id}
    public function show($id)
    {
        $item = AuctionItem::findOrFail($id);
        return response()->json($item);
    }

    // POST /api/auctions
    public function store(Request $request)
    {
        $validated = $request->validate([
            'hypixel_auction_id' => 'required|unique:auction_items',
            'item_name' => 'required|string|max:255',
            'starting_bid' => 'required|numeric|min:0',
            'seller_name' => 'required|string|max:255',
            'started_at' => 'required|date',
            'ends_at' => 'required|date|after:started_at',
            'description' => 'nullable|string',
            'image_url' => 'nullable|url'
        ]);

        $item = AuctionItem::create($validated);
        return response()->json($item, 201);
    }

    // PUT /api/auctions/{id}
    public function update(Request $request, $id)
    {
        $item = AuctionItem::findOrFail($id);

        $validated = $request->validate([
            'highest_bid' => 'numeric|min:0',
            'claimed' => 'boolean',
            'item_name' => 'string|max:255',
            'description' => 'nullable|string',
            'image_url' => 'nullable|url'
        ]);

        $item->update($validated);
        return response()->json($item);
    }

    // DELETE /api/auctions/{id}
    public function destroy($id)
    {
        $item = AuctionItem::findOrFail($id);
        $item->delete();
        return response()->json(['message' => 'Auction deleted successfully'], 200);
    }
}
```

**Save file.**

---

## PHASE 5: CONFIGURE ROUTES (15 minutes)

### STEP 5.1: Edit API Routes
**File:** `routes/api.php`

**Replace entire file with:**
```php
<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\BazaarItemController;
use App\Http\Controllers\AuctionItemController;

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

// Bazaar Routes
Route::apiResource('bazaar', BazaarItemController);

// Auction Routes
Route::apiResource('auctions', AuctionItemController);

// Health check
Route::get('/health', function () {
    return response()->json(['status' => 'ok']);
});
```

**Save file.**

---

### STEP 5.2: Verify Routes
**Execute:**
```bash
php artisan route:list
```

**Expected output - should show:**
```
GET|HEAD  /api/bazaar ........................... BazaarItemController@index
POST      /api/bazaar ........................... BazaarItemController@store
GET|HEAD  /api/bazaar/{bazaar} ................. BazaarItemController@show
PUT       /api/bazaar/{bazaar} ................. BazaarItemController@update
DELETE    /api/bazaar/{bazaar} ................. BazaarItemController@destroy
GET|HEAD  /api/auctions ........................ AuctionItemController@index
POST      /api/auctions ........................ AuctionItemController@store
GET|HEAD  /api/auctions/{auction} ............. AuctionItemController@show
PUT       /api/auctions/{auction} ............. AuctionItemController@update
DELETE    /api/auctions/{auction} ............. AuctionItemController@destroy
GET|HEAD  /api/health .......................... (Closure)
```

---

## PHASE 6: INSTALL & CONFIGURE CORS (20 minutes)

### STEP 6.1: Install CORS Package
**Execute:**
```bash
composer require fruitcake/laravel-cors
```

**Expected output:** `Using version ^2.2 for fruitcake/laravel-cors`

---

### STEP 6.2: Publish CORS Configuration
**Execute:**
```bash
php artisan vendor:publish --tag=cors
```

**Expected output:** 
```
Publishing complete.
Copied File [config/cors.php] to [config/cors.php]
```

**File created:** `config/cors.php`

---

### STEP 6.3: Edit CORS Configuration
**File:** `config/cors.php`

**Edit and ensure these settings:**
```php
'paths' => ['api/*', 'sanctum/csrf-cookie'],
'allowed_methods' => ['*'],
'allowed_origins' => ['*'],
'allowed_origins_patterns' => [],
'allowed_headers' => ['*'],
'exposed_headers' => [],
'max_age' => 0,
'supports_credentials' => false,
```

**Save file.**

---

### STEP 6.4: Register CORS Middleware
**File:** `app/Http/Kernel.php`

**Find this section:**
```php
protected $middleware = [
    // \App\Http\Middleware\TrustHosts::class,
    \App\Http\Middleware\TrustProxies::class,
    \Illuminate\Http\Middleware\HandleCors::class,
```

**Verify `\Illuminate\Http\Middleware\HandleCors::class,` is there (it should be by default)**

If not, add it.

**Save file.**

---

### STEP 6.5: Clear Application Cache
**Execute:**
```bash
php artisan config:cache
php artisan route:cache
```

**Expected output:**
```
Configuration cache cleared!
Configuration cached successfully.
Route cache cleared!
Routes cached successfully.
```

---

## PHASE 7: TEST API (30 minutes)

**What Happens Here:**
We test that the API endpoints we created in PHASE 4 are working correctly. We'll use `curl` (command-line tool to make HTTP requests) to simulate client requests to the API.

**Why Test?**
- Verify controllers are receiving requests correctly
- Verify database operations (create, read, update, delete) work
- Catch any errors before integrating with frontend
- Ensure API responses are properly formatted JSON

**Prerequisites:**
- All previous phases completed
- Laravel migrations executed (tables created)
- Models and controllers configured

---

### STEP 7.1: Start Laravel Development Server

**Purpose:** Start the built-in Laravel web server so it can receive HTTP requests.

**Important:** Terminal must stay open while server runs. If you close terminal, server stops.

**Execute:**
```bash
php artisan serve
```

**Expected Console Output:**
```
  INFO  Server running on [http://127.0.0.1:8000].

Press Ctrl+C to stop the server
```

**What this does:**
- Laravel starts listening for HTTP requests on `http://localhost:8000`
- Any browser or client can now access `http://localhost:8000/api/...`
- Server stays running until you press Ctrl+C

**Important:** DO NOT CLOSE THIS TERMINAL. Keep it open.

**Next Action:** Open a SECOND terminal window/tab for the following steps.

---

### STEP 7.2: Test Health Check Endpoint

**Purpose:** Verify Laravel server is responding to requests.

**What is curl?** `curl` is command-line tool for making HTTP requests. It sends requests and displays responses.

**In NEW TERMINAL (not the one running `php artisan serve`), Execute:**
```bash
curl http://localhost:8000/api/health
```

**Expected Output:**
```json
{"status":"ok"}
```

**If you get connection error:**
- "Connection refused": Laravel server not running in first terminal
- Go back to STEP 7.1 and start server again
- Wait 3 seconds for server to fully start
- Try curl command again

**What this test verifies:**
- PHP artisan server is running
- Routes file is loaded
- `/api/health` endpoint responds
- JSON response format is correct

---

### STEP 7.3: Test Create Item (POST Request)

**Purpose:** Test creating a new bazaar item in database via API.

**What is POST?** HTTP method that sends data to server to CREATE new records.

**Execute (in second terminal):**
```bash
curl -X POST http://localhost:8000/api/bazaar \
  -H "Content-Type: application/json" \
  -d '{
    "hypixel_id": "GOLD_INGOT",
    "name": "Gold Ingot",
    "buy_price": 2.50,
    "sell_price": 2.30,
    "buy_volume": 100000,
    "sell_volume": 95000,
    "description": "Common bazaar item"
  }'
```

**Explanation:**
- `-X POST`: Make a POST request (create data)
- `http://localhost:8000/api/bazaar`: Target endpoint
- `-H "Content-Type: application/json"`: Headers saying we're sending JSON
- `-d '{...}'`: The JSON data to send

**Expected Output:**
```json
{
  "id": 1,
  "hypixel_id": "GOLD_INGOT",
  "name": "Gold Ingot",
  "buy_price": 2.5,
  "sell_price": 2.3,
  "buy_volume": 100000,
  "sell_volume": 95000,
  "profit_margin": -8.0,
  "description": "Common bazaar item",
  "image_url": null,
  "created_at": "2026-04-30T12:34:56.000000Z",
  "updated_at": "2026-04-30T12:34:56.000000Z"
}
```

**What this test verifies:**
- POST request is received by controller
- Request validation works
- Data is saved to database
- Response includes ID and timestamps
- profit_margin is calculated automatically

**Important:** Note the `id: 1` - we'll use this in next tests

---

### STEP 7.4: Test Get All Items (GET Request)

**Purpose:** Retrieve all items from database via API.

**What is GET?** HTTP method that retrieves data from server without modifying anything.

**Execute:**
```bash
curl http://localhost:8000/api/bazaar
```

**Expected Output:**
```json
{
  "data": [
    {
      "id": 1,
      "hypixel_id": "GOLD_INGOT",
      "name": "Gold Ingot",
      "buy_price": 2.5,
      "sell_price": 2.3,
      "buy_volume": 100000,
      "sell_volume": 95000,
      "profit_margin": -8.0,
      "created_at": "2026-04-30T12:34:56.000000Z",
      "updated_at": "2026-04-30T12:34:56.000000Z"
    }
  ],
  "links": {
    "first": "http://localhost:8000/api/bazaar?page=1",
    "last": "http://localhost:8000/api/bazaar?page=1",
    "prev": null,
    "next": null
  },
  "meta": {
    "current_page": 1,
    "from": 1,
    "last_page": 1,
    "path": "http://localhost:8000/api/bazaar",
    "per_page": 20,
    "to": 1,
    "total": 1
  }
}
```

**What this test verifies:**
- GET request works
- Pagination is functioning (meta info)
- Item we created in STEP 7.3 appears in list
- Response is properly formatted

---

### STEP 7.5: Test Get Single Item (GET with ID)

**Purpose:** Retrieve specific item by ID.

**Execute (replace 1 with the ID from STEP 7.3 if different):**
```bash
curl http://localhost:8000/api/bazaar/1
```

**Expected Output:**
```json
{
  "id": 1,
  "hypixel_id": "GOLD_INGOT",
  "name": "Gold Ingot",
  "buy_price": 2.5,
  "sell_price": 2.3,
  "buy_volume": 100000,
  "sell_volume": 95000,
  "profit_margin": -8.0,
  "created_at": "2026-04-30T12:34:56.000000Z",
  "updated_at": "2026-04-30T12:34:56.000000Z"
}
```

**What this test verifies:**
- Route parameter (ID) is parsed correctly
- Controller finds correct record by ID
- Response is single item (not paginated)
  "profit_margin": -8.0,
  "created_at": "2026-04-30...",
  "updated_at": "2026-04-30...",
  "id": 1
}
```

---

### STEP 7.6: Test Update Item (PUT Request)

**Purpose:** Modify existing item in database.

**What is PUT?** HTTP method that modifies/updates existing records.

**Execute:**
```bash
curl -X PUT http://localhost:8000/api/bazaar/1 \
  -H "Content-Type: application/json" \
  -d '{
    "buy_price": 2.60,
    "sell_price": 2.40
  }'
```

**Explanation:**
- `-X PUT`: Make a PUT request (update data)
- Update ID 1 (from STEP 7.3)
- Change buy_price to 2.60, sell_price to 2.40

**Expected Output:**
```json
{
  "id": 1,
  "hypixel_id": "GOLD_INGOT",
  "name": "Gold Ingot",
  "buy_price": 2.6,
  "sell_price": 2.4,
  "buy_volume": 100000,
  "sell_volume": 95000,
  "profit_margin": -7.69,
  "created_at": "2026-04-30T12:34:56.000000Z",
  "updated_at": "2026-04-30T12:45:30.000000Z"
}
```

**What this test verifies:**
- PUT request updates existing record
- profit_margin recalculates automatically
- updated_at timestamp changes
- created_at timestamp stays same

---

### STEP 7.7: Test Delete Item (DELETE Request)

**Purpose:** Remove item from database.

**What is DELETE?** HTTP method that removes records from database.

**Execute:**
```bash
curl -X DELETE http://localhost:8000/api/bazaar/1
```

**Expected Output:**
```json
{"message":"Item deleted successfully"}
```

**What this test verifies:**
- DELETE request removes record
- API returns success message
- Response status is 200 OK

---

### STEP 7.8: Verify Data in PHPMyAdmin

**Purpose:** Confirm database changes from all API tests.

**Steps:**
1. Open http://localhost/phpmyadmin
2. Login if needed
3. Select database `mercadobazaar_db` from left sidebar
4. Click on table `bazaar_items`
5. Check "Browse" tab

**Expected Results:**
- If STEP 7.3 was successful: Item should have existed
- If STEP 7.6 was successful: Prices should have been updated
- If STEP 7.7 was successful: Table should be empty (item deleted)

**This confirms:**
- Database connections work
- Data is persisting correctly
- API operations affect actual database

---

### STEP 7.9: Summary of What We've Tested

✅ Health check endpoint (server running)  
✅ Create operation (POST) - Insert data  
✅ Read operation (GET) - Retrieve data  
✅ Update operation (PUT) - Modify data  
✅ Delete operation (DELETE) - Remove data  
✅ Pagination (list returns paginated results)  
✅ Data validation (errors on invalid input)  

**Next Step:** Proceed to PHASE 8 - Frontend Integration

---

## PHASE 8: FRONTEND INTEGRATION (60 minutes)

**What Happens Here:**
We copy existing HTML/CSS/JS files to new Laravel `public/` folder and update JavaScript to call Laravel API instead of Hypixel API directly.

**Why?**
- Frontend needs to access the API endpoints we just created
- Backend now handles Hypixel API calls (more secure)
- Frontend communicates with localhost:8000/api/...

---

### STEP 8.1: Update JavaScript API Module

**Purpose:** Modify API wrapper to call Laravel endpoints instead of Hypixel.

**File Location:** `public/js/api.js` (in Laravel project)

**Important:** This file is NEW in the Laravel project. We'll copy existing api.js from original project and modify it.

**First, Copy Original:**
```bash
cp "/path/to/existing/Website/js/api.js" "mercadobazaar/public/js/api.js"
```

**Then, Replace entire file with:**
```javascript
const API = (() => {
  const BASE_URL = window.location.origin + '/api';

  let _key = localStorage.getItem("mb_api_key") || "";

  function setKey(k) { 
    _key = k.trim(); 
    localStorage.setItem("mb_api_key", _key); 
  }

  function getKey() { 
    return _key; 
  }

  async function fetchBazaar(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const url = `${BASE_URL}/bazaar${queryString ? '?' + queryString : ''}`;
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }
    return response.json();
  }

  async function fetchAuctions(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const url = `${BASE_URL}/auctions${queryString ? '?' + queryString : ''}`;
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }
    return response.json();
  }

  async function createBazaarItem(data) {
    const response = await fetch(`${BASE_URL}/bazaar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }
    return response.json();
  }

  async function updateBazaarItem(id, data) {
    const response = await fetch(`${BASE_URL}/bazaar/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }
    return response.json();
  }

  async function deleteBazaarItem(id) {
    const response = await fetch(`${BASE_URL}/bazaar/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }
    return response.json();
  }

  return {
    setKey,
    getKey,
    fetchBazaar,
    fetchAuctions,
    createBazaarItem,
    updateBazaarItem,
    deleteBazaarItem
  };
})();
```

**Save file.**

---

### STEP 8.2: Update index.js
**File:** `public/js/index.js`

**Update loadBazaar function:**
```javascript
async function loadBazaar() {
  document.getElementById("grid").style.display         = "none";
  document.getElementById("statusBar").style.display    = "none";
  document.getElementById("resultsCount").style.display = "none";
  document.getElementById("loadingArea").style.display  = "block";

  try {
    // Call Laravel API instead of direct Hypixel API
    const response = await API.fetchBazaar({
      search: searchQuery,
      sort: sortKey
    });
    
    allItems = response.data;

    document.getElementById("loadingArea").style.display  = "none";
    document.getElementById("grid").style.display         = "grid";
    document.getElementById("statusBar").style.display    = "flex";
    document.getElementById("resultsCount").style.display = "block";

    renderItems(allItems);
  } catch (error) {
    document.getElementById("loadingArea").innerHTML = `
      <div class="spinner"></div>
      <p style="color: red;">Error: ${error.message}</p>
    `;
  }
}
```

**Save file.**

---

### STEP 8.3: Copy Frontend Files to Public
**Execute (from mercadobazaar root):**
```bash
# Copy HTML files
cp ../path/to/existing/html/*.html public/

# Copy CSS files  
cp ../path/to/existing/css/*.css public/css/

# Copy JS files
cp ../path/to/existing/js/*.js public/js/

# Copy images
cp -r ../path/to/existing/images_general public/images/
```

**Replace paths with actual source locations from existing project.**

---

## PHASE 9: DEPLOYMENT VERIFICATION (20 minutes)

### STEP 9.1: Create Test Data Seeder (Optional)
**Execute:**
```bash
php artisan make:seeder BazaarItemSeeder
```

**File:** `database/seeders/BazaarItemSeeder.php`

**Replace with:**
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
            'buy_price' => 2.50,
            'sell_price' => 2.30,
            'buy_volume' => 100000,
            'sell_volume' => 95000,
            'profit_margin' => -8.0,
        ]);

        BazaarItem::create([
            'hypixel_id' => 'IRON_INGOT',
            'name' => 'Iron Ingot',
            'buy_price' => 3.50,
            'sell_price' => 3.20,
            'buy_volume' => 80000,
            'sell_volume' => 75000,
            'profit_margin' => -8.57,
        ]);

        BazaarItem::create([
            'hypixel_id' => 'DIAMOND',
            'name' => 'Diamond',
            'buy_price' => 5000.00,
            'sell_price' => 4800.00,
            'buy_volume' => 1000,
            'sell_volume' => 950,
            'profit_margin' => -4.0,
        ]);
    }
}
```

**Save file.**

---

### STEP 9.2: Run Seeder
**Execute:**
```bash
php artisan db:seed --class=BazaarItemSeeder
```

**Expected output:** `Database seeding completed successfully.`

---

### STEP 9.3: Full System Test
**Ensure server is still running:** `php artisan serve`

**Open in browser:** http://localhost:8000

**Verify:**
- [ ] Frontend loads without errors
- [ ] Search functionality works
- [ ] Sort options work
- [ ] Items display correctly
- [ ] No console errors (F12 → Console)

---

### STEP 9.4: Test Each Endpoint One More Time
**New terminal - Execute test script:**

```bash
echo "=== Testing Bazaar Endpoints ==="
echo "1. Get all items:"
curl -s http://localhost:8000/api/bazaar | jq '.data[] | {id, name, buy_price, sell_price}'

echo -e "\n2. Get single item (ID 1):"
curl -s http://localhost:8000/api/bazaar/1 | jq '{id, name, buy_price, sell_price}'

echo -e "\n3. Search items:"
curl -s 'http://localhost:8000/api/bazaar?search=gold' | jq '.data[] | {id, name}'

echo -e "\n4. Sort by profit_margin:"
curl -s 'http://localhost:8000/api/bazaar?sort=profit_margin&order=desc' | jq '.data[0] | {name, profit_margin}'

echo -e "\n✅ All endpoints responding correctly!"
```

---

## PHASE 10: PRODUCTION DEPLOYMENT (Varies by platform)

### STEP 10.1: Build for Production
**Execute:**
```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

---

### STEP 10.2: For Azure Static Web Apps
**File:** `staticwebapp.config.json`

Update to:
```json
{
  "routes": [
    {
      "route": "/api/*",
      "allowedRoles": ["anonymous"]
    },
    {
      "route": "/*",
      "serve": "/index.html",
      "statusCode": 200
    }
  ],
  "responseOverrides": {
    "404": {
      "rewrite": "/index.html"
    }
  }
}
```

---

### STEP 10.3: Environment Setup for Production
**Create .env.production:**
```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://your-domain.com

DB_CONNECTION=mysql
DB_HOST=your_db_host
DB_DATABASE=mercadobazaar_db
DB_USERNAME=your_db_user
DB_PASSWORD=your_secure_password

HYPIXEL_API_BASE=https://api.hypixel.net
```

---

## TROUBLESHOOTING

### Issue: "Connection refused" when accessing http://localhost:8000
**Solution:** Ensure `php artisan serve` is running in a terminal

### Issue: Database connection error
**Solution:** 
1. Verify MySQL is running
2. Check .ENV credentials match PHPMyAdmin access
3. Ensure `mercadobazaar_db` database exists
4. Run `php artisan migrate` again

### Issue: CORS errors in browser console
**Solution:**
1. Run `php artisan config:cache`
2. Run `php artisan route:cache`
3. Restart Laravel server: `php artisan serve`

### Issue: "Table not found" error
**Solution:** Run `php artisan migrate`

### Issue: 500 Internal Server Error
**Solution:**
1. Check Laravel log: `tail -f storage/logs/laravel.log`
2. Verify all file permissions: `chmod -R 775 storage bootstrap/cache`

### Issue: Routes not working
**Solution:** 
1. Run `php artisan route:cache`
2. Restart server
3. Verify with `php artisan route:list`

---

## EXECUTION CHECKLIST

### Pre-Execution
- [ ] PHP 8.0+ installed
- [ ] Composer installed
- [ ] MySQL running
- [ ] PHPMyAdmin accessible

### Phase 1 Complete
- [ ] Laravel installed
- [ ] Database created in PHPMyAdmin
- [ ] .ENV configured correctly
- [ ] Initial migrations successful

### Phase 2 Complete
- [ ] Models created (BazaarItem, AuctionItem)
- [ ] Migrations created with correct schema
- [ ] Migrations executed
- [ ] Tables visible in PHPMyAdmin

### Phase 3 Complete
- [ ] BazaarItem model configured with $fillable
- [ ] AuctionItem model configured with $fillable
- [ ] Calculated properties added

### Phase 4 Complete
- [ ] BazaarItemController created with all methods
- [ ] AuctionItemController created with all methods
- [ ] All CRUD methods implemented

### Phase 5 Complete
- [ ] API routes configured
- [ ] Routes verified with `php artisan route:list`

### Phase 6 Complete
- [ ] CORS package installed
- [ ] CORS configuration published
- [ ] CORS middleware registered
- [ ] Cache cleared

### Phase 7 Complete
- [ ] Server running (`php artisan serve`)
- [ ] Health endpoint working
- [ ] All CRUD operations tested
- [ ] Data visible in PHPMyAdmin

### Phase 8 Complete
- [ ] API module updated
- [ ] Frontend files copied to public/
- [ ] index.js updated to use Laravel API
- [ ] Frontend loads without errors

### Phase 9 Complete
- [ ] Test seeder created and run
- [ ] All endpoints return data
- [ ] Frontend displays items correctly
- [ ] No console errors

### Phase 10 Complete
- [ ] Production environment configured
- [ ] Ready for deployment

---

## QUICK REFERENCE COMMANDS

```bash
# Start development
php artisan serve

# Create model
php artisan make:model ModelName

# Create migration
php artisan make:migration create_table_name

# Create controller
php artisan make:controller ControllerName --resource

# Create seeder
php artisan make:seeder SeederName

# Run migrations
php artisan migrate

# Run seeder
php artisan db:seed --class=SeederName

# List routes
php artisan route:list

# Clear cache
php artisan config:cache
php artisan route:cache
php artisan view:cache

# View logs
tail -f storage/logs/laravel.log

# Test API
curl http://localhost:8000/api/health
```

---

## 🤖 FINAL AI EXECUTION GUIDE

### Before You Start - Checklist
- [ ] You are Claude AI or an automated system
- [ ] You have read the "AI EXECUTION NOTES" section (line ~20)
- [ ] You understand the 11 phases ahead
- [ ] You have terminal access and can run bash/PowerShell commands
- [ ] You understand file paths and relative vs absolute paths
- [ ] You can edit files and save them
- [ ] You have access to make HTTP requests (curl or equivalent)

### How AI Should Execute This
1. **Read this entire document first** - Don't start executing until you've read all 11 phases
2. **Start with PHASE 1** - Install Laravel, create database, configure .ENV
3. **Don't skip phases** - They build on each other. Missing one will break later phases
4. **Check prerequisites** - Before starting PHASE 2, verify PHASE 1 completed successfully
5. **Test frequently** - Use PHPMyAdmin and curl to verify progress
6. **Read error messages** - They tell you what's wrong and how to fix it
7. **Use troubleshooting section** - If something fails, check "Troubleshooting" before giving up

### For Each Phase:
1. Read the phase overview
2. Execute each STEP in order
3. Verify expected output matches
4. Check database changes in PHPMyAdmin (for data phases)
5. Don't proceed to next phase until current phase succeeds
6. If error: Check troubleshooting, fix, retry

### Terminal Management (Important for AI)
```
Terminal 1 (PHASE 7 onwards):
  $ php artisan serve
  > Keep running - don't close

Terminal 2 (Separate window):
  $ cd mercadobazaar
  $ curl http://localhost:8000/api/health
  > Use for all other commands

Terminal 3 (Optional, if needed):
  $ Any additional tasks
```

### Key Points AI Must Remember
- After `php artisan serve` starts, WAIT 3 seconds before curl tests
- Each `curl` command sends HTTP request to running server
- If curl fails with "Connection refused": Server not running, check Terminal 1
- If curl succeeds with JSON response: API working correctly
- PHPMyAdmin shows actual database state - use it to verify
- File edits must be ENTIRE file replacement when instructed
- Never run `php artisan migrate` twice on same tables

### If Implementation Fails
**Error categorization:**

| Error Type | Where to Look | Solution |
|-----------|---------------|----------|
| Connection errors | .ENV file, MySQL running | Check .ENV DB credentials, restart MySQL |
| Migration errors | database/migrations/ files, SQL syntax | Check column definitions match schema |
| Controller errors | app/Http/Controllers/, route definitions | Check imports, class names, function signatures |
| CORS errors | config/cors.php, Kernel.php | Run `php artisan config:cache`, restart server |
| Route not found | routes/api.php, route list | Run `php artisan route:list`, verify routes defined |
| File not found | Use correct absolute paths | Check file location with `ls` or file explorer |
| Permission errors | File permissions, directory ownership | Use `chmod` or run as administrator |

### Success Indicators (What AI Should Look For)
✅ Each phase completes with no errors  
✅ Database queries return results  
✅ API endpoints return JSON responses  
✅ PHPMyAdmin shows created tables  
✅ curl tests return 200 status codes  
✅ No stack traces or exceptions in terminal  
✅ Files save successfully  
✅ Server stays running throughout testing  

### After Implementation Complete
1. Verify all phases executed successfully
2. Check all 11 phases in the checklist below are marked complete
3. Run final validation:
   ```bash
   php artisan route:list          # Verify all routes
   php artisan migrate:status      # Verify migrations
   php artisan config:cache        # Ensure config cached
   ```
4. Test endpoints one more time with curl
5. Open http://localhost:8000 in browser to see frontend
6. Verify database has sample data in PHPMyAdmin

### What Happens After This Document
- You've successfully created a Laravel backend for MercadoBazaar
- You've created REST API at http://localhost:8000/api/*
- You've migrated from frontend-only to full-stack architecture
- Next steps: Deploy to production, add authentication, integrate with live Hypixel API

---

## ✅ COMPLETE PHASE CHECKLIST

Use this to track AI execution progress:

### PHASE 1: Environment Setup
- [ ] Laravel installed (`composer create-project`)
- [ ] Database created in PHPMyAdmin (`mercadobazaar_db`)
- [ ] .ENV configured with correct credentials
- [ ] Initial migrations executed (`php artisan migrate`)
- [ ] 4 default tables visible in PHPMyAdmin

### PHASE 2: Models & Migrations
- [ ] BazaarItem model created (`app/Models/BazaarItem.php`)
- [ ] BazaarItem migration created (`database/migrations/...create_bazaar_items_table.php`)
- [ ] AuctionItem model created
- [ ] AuctionItem migration created
- [ ] All migrations executed
- [ ] 2 new tables exist in PHPMyAdmin

### PHASE 3: Model Configuration
- [ ] BazaarItem $fillable properties set
- [ ] BazaarItem calculated properties added
- [ ] AuctionItem $fillable properties set
- [ ] AuctionItem timestamps defined

### PHASE 4: Controllers
- [ ] BazaarItemController created with all 5 CRUD methods
- [ ] AuctionItemController created with all 5 CRUD methods
- [ ] All validation rules implemented
- [ ] Error responses formatted correctly

### PHASE 5: Routes
- [ ] API routes configured in `routes/api.php`
- [ ] `php artisan route:list` shows all 10 routes
- [ ] Health check endpoint working

### PHASE 6: CORS
- [ ] Fruitcake CORS package installed
- [ ] CORS configuration published
- [ ] Middleware registered in Kernel.php
- [ ] Cache cleared (`php artisan config:cache`)

### PHASE 7: API Testing
- [ ] Server running (`php artisan serve`)
- [ ] Health endpoint returns `{"status":"ok"}`
- [ ] Create test (POST) - Item created with ID
- [ ] Get all items (GET) - Items returned paginated
- [ ] Get single item (GET) - Single item returned
- [ ] Update item (PUT) - Item updated, profit recalculated
- [ ] Delete item (DELETE) - Item removed from database
- [ ] PHPMyAdmin confirms all operations

### PHASE 8: Frontend Integration
- [ ] API module updated (`public/js/api.js`)
- [ ] Frontend files copied to `public/` directory
- [ ] HTML files accessible at `http://localhost:8000/html/`
- [ ] index.js updated to use Laravel API
- [ ] No console errors when loading frontend

### PHASE 9: Deployment Verification
- [ ] Test seeder created (optional)
- [ ] Sample data inserted via seeder
- [ ] All endpoints tested once more
- [ ] Frontend loads and displays items correctly

### PHASE 10: Database Seeding
- [ ] Seeder files created
- [ ] Sample data inserted
- [ ] Verified in PHPMyAdmin

### PHASE 11: Production Deployment
- [ ] Production .ENV created
- [ ] Cache cleared and rebuilt
- [ ] Routes cached
- [ ] Ready for deployment

---

**Document Version:** 1.0  
**Last Updated:** April 30, 2026  
**Status:** Ready for AI Execution
