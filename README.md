# 💰 MercadoBazaar - Hypixel Marketplace Tracker

![Status](https://img.shields.io/badge/status-active-success)
![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Platform](https://img.shields.io/badge/platform-Web-orange)

> A powerful Minecraft SkyBlock marketplace tracker for analyzing Hypixel Bazaar and Auction House prices, profits, and trends.

![MercadoBazaar](https://img.shields.io/badge/Made%20with-❤%EF%B8%8F-red)
![Minecraft](https://img.shields.io/badge/Minecraft-SkyBlock-green)
![Hypixel](https://img.shields.io/badge/Hypixel-API-blue)

---

## 🎯 Overview

**MercadoBazaar** is a comprehensive web-based marketplace tracker designed for Minecraft Hypixel SkyBlock players. It helps you:
- 📊 Track real-time bazaar prices and trends
- 💹 Calculate profit margins on potential flips
- 🏷️ Monitor auction house listings
- 📈 Analyze market opportunities
- 🎯 Make smarter trading decisions

Whether you're a casual trader or professional flippers, MercadoBazaar gives you the data-driven insights you need to dominate the marketplace.

---

## ✨ Features

### 🔍 Bazaar Market Analysis
- **Real-time pricing** from Hypixel Bazaar API
- **Profit calculations** (margin %, absolute profit)
- **Volume tracking** (buy/sell volumes)
- **Searchable database** with instant filtering
- **Multiple sort options** (profit, margin, price, volume, alphabetical)
- **Live status updates** with refresh capability

### 🏪 Auction House Tracking
- **Paginated auction listings** with active/ended filters
- **Auction flip detection** (price arbitrage opportunities)
- **Time remaining** calculations
- **Seller information** tracking
- **Item detail pages** with full history

### 🎨 User Experience
- **Minecraft-themed design** (familiar aesthetics for players)
- **Responsive layout** (mobile, tablet, desktop)
- **Search & filter** in real-time
- **Secure API key** storage (localStorage only, never transmitted)
- **Intuitive controls** (easy key management, one-click refresh)

### 🔐 Security
- API keys stored **only in browser localStorage**
- Keys **never sent** except to official Hypixel API
- No backend storage of user keys
- HTTPS recommended for production

---

## 🚀 Quick Start

### Prerequisites
- **PHP** 8.0 or higher
- **Composer** (latest version)
- **MySQL** 5.7 or higher
- **Node.js** (optional, for frontend build tools)

### Installation (Frontend Only - Current)

```bash
# Clone the repository
git clone https://github.com/Juan-Jose-Caicedo/mercadobazaar.git
cd mercadobazaar

# Open in browser
# Static files are in /html directory
# Serve with any HTTP server:
php -S localhost:8000

# Then visit: http://localhost:8000/html/index.html
```

### Getting a Hypixel API Key

1. Launch Minecraft and join Hypixel
2. Navigate to any SkyBlock server
3. Run command: `/api new`
4. Copy the displayed API key
5. Enter it in MercadoBazaar when prompted

---

## 📋 Project Structure

```
mercadobazaar/
├── html/                              # HTML templates
│   ├── index.html                    # 📊 Bazaar Market Dashboard
│   ├── auctions.html                 # 🏪 Auction House Browser
│   ├── about.html                    # ℹ️  About & Information
│   └── item.html                     # 📄 Item Detail Page
│
├── css/                              # Stylesheets
│   ├── styles.css                   # Global styles
│   ├── minecraft.css                # Minecraft theme
│   ├── components.css               # Reusable components
│   ├── auctions.css                 # Auction House styles
│   ├── about.css                    # About page styles
│   ├── lookup.css                   # Search styles
│   └── graph_modal.css              # Charts & modals
│
├── js/                              # JavaScript modules
│   ├── api.js                       # 🔗 Hypixel API wrapper
│   ├── index.js                     # 📊 Bazaar page logic
│   ├── auctions.js                  # 🏪 Auctions page logic
│   ├── item.js                      # 📄 Item page logic
│   └── thing.js                     # 🔧 Utility functions
│
├── images_general/                  # Static images
│   ├── logo.svg                     # Logo
│   └── Profile_picture.jpg          # Author profile
│
├── Images_bazaar/                   # Bazaar item images (generated)
├── images_auction/                  # Auction item images (generated)
│
├── download-images.py               # 🐍 Bazaar image downloader
├── download-images-auction.py       # 🐍 Auction image downloader
├── download-images.js               # 📥 Image downloader (JS variant)
│
├── staticwebapp.config.json         # Azure Static Web Apps config
├── PROJECT_CONTEXT.md               # 📖 Project documentation
├── LARAVEL_IMPLEMENTATION_PLAN.md   # 🚀 Laravel migration plan
├── LARAVEL_IMPLEMENTATION_EXECUTABLE.md  # 🤖 AI-optimized guide
└── README.md                        # This file

```

---

## 📖 Documentation

### Available Guides

| Document | Purpose |
|----------|---------|
| [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) | Complete project overview, structure, and feature documentation |
| [LARAVEL_IMPLEMENTATION_PLAN.md](LARAVEL_IMPLEMENTATION_PLAN.md) | Detailed 11-phase Laravel migration plan |
| [LARAVEL_IMPLEMENTATION_EXECUTABLE.md](LARAVEL_IMPLEMENTATION_EXECUTABLE.md) | **AI-optimized step-by-step guide** with 55+ executable tasks, error handling, and verification checklist |

---

## 🛠️ Technology Stack

### Frontend (Current)
- **HTML5** - Semantic markup
- **CSS3** - Responsive styling with Minecraft theme
- **JavaScript (ES6+)** - Client-side logic
- **Fetch API** - HTTP requests

### Data Sources
- **Hypixel API** - Live marketplace data
  - `/skyblock/bazaar` - All bazaar products
  - `/skyblock/auctions` - Auction listings (paginated)
- **sky.coflnet.com** - Item image CDN

### Backend (Upcoming - Laravel)
- **PHP 8.0+** - Server-side logic
- **Laravel 10** - Web framework
- **MySQL 5.7+** - Database
- **RESTful API** - JSON endpoints

---

## 🔮 Roadmap & Upcoming Features

### Phase 1: Current (Frontend Only)
- ✅ Real-time bazaar data
- ✅ Profit calculation
- ✅ Search & filtering
- ✅ Responsive design
- ✅ API key management

### Phase 2: Laravel Backend (In Progress)
- 🚀 Full-stack Laravel application
- 🚀 MySQL database integration
- 🚀 RESTful API endpoints
- 🚀 Server-side data caching
- 🚀 User authentication (planned)
- 🚀 Advanced analytics & charts
- 🚀 Notification system
- 🚀 Price history tracking

### Phase 3: Enhanced Features
- 📊 Historical price trends with graphs
- 📧 Price alerts & notifications
- 👥 User accounts & saved items
- 📱 Mobile app (React Native/Flutter)
- 🤖 ML-based flip prediction
- 🔄 Automatic data synchronization
- 💾 Bulk export (CSV, JSON)

---

## 💻 Usage Guide

### Accessing Bazaar Market
1. Visit `http://localhost:8000/html/index.html`
2. Enter your Hypixel API key in the modal
3. Browse items with real-time prices
4. Use search to find specific items
5. Sort by profit, margin, price, or volume
6. Click items for detailed analysis

### Searching & Filtering
- **Search box**: Type item name to filter
- **Sort dropdown**: Change sort criteria
- **Automatic refresh**: Click "↺ Refresh" button
- **Change key**: Click "⚙ Change Key" to update API key

### Auction House Browser
1. Visit `http://localhost:8000/html/auctions.html`
2. Enter API key (same as Bazaar)
3. Browse active auctions
4. Filter by status (active/ended)
5. Analyze flip opportunities

---

## 🐍 Image Management

### Download Bazaar Images
```bash
python download-images.py YOUR_HYPIXEL_API_KEY
```

**Output:** Images saved to `Images_bazaar/` directory

### Download Auction Images
```bash
python download-images-auction.py YOUR_HYPIXEL_API_KEY
```

**Output:** Images saved to `images_auction/` directory

---

## 🚀 Deployment

### Current (Static Frontend)
Can be hosted on any static web hosting:
- **Azure Static Web Apps** (currently configured)
- **GitHub Pages**
- **Netlify**
- **Vercel**
- **Traditional web server** (Apache, Nginx)

### Configuration
Edit `staticwebapp.config.json` for Azure Static Web Apps routing.

### Future (Laravel Backend)
See [LARAVEL_IMPLEMENTATION_EXECUTABLE.md](LARAVEL_IMPLEMENTATION_EXECUTABLE.md) for complete deployment instructions.

---

## 🔒 Privacy & Security

### API Key Safety
- Keys stored **only in browser localStorage**
- Never transmitted to our servers
- Only sent to official Hypixel API (`api.hypixel.net`)
- Clear key option available anytime

### Data Privacy
- No user data collected
- No tracking or analytics
- No third-party scripts
- Local-first design

---

## 🤝 Contributing

Contributions are welcome! Please:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Development Setup
```bash
git clone https://github.com/Juan-Jose-Caicedo/mercadobazaar.git
cd mercadobazaar
php -S localhost:8000
```

### Code Style
- Use meaningful variable names
- Comment complex logic
- Follow existing code style
- Test thoroughly before submitting

---

## 🐛 Troubleshooting

### "API Key Invalid"
- Verify key is correct from `/api new` command
- Check key hasn't expired
- Ensure no extra spaces in key

### "Cannot load Bazaar data"
- Check internet connection
- Verify Hypixel API is accessible
- Ensure API key is entered
- Try refreshing page

### CORS Errors
- Usually only occurs with modified backend
- See [LARAVEL_IMPLEMENTATION_EXECUTABLE.md](LARAVEL_IMPLEMENTATION_EXECUTABLE.md#phase-6-install--configure-cors-20-minutes) for CORS setup

### Images Not Loading
- Verify CDN is accessible (sky.coflnet.com)
- Check image files exist in `Images_bazaar/` or `images_auction/`
- Run image downloader scripts if missing

---

## 📞 Support & Contact

### Getting Help
- 📖 Check documentation in [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md)
- 🚀 See migration guide at [LARAVEL_IMPLEMENTATION_EXECUTABLE.md](LARAVEL_IMPLEMENTATION_EXECUTABLE.md)
- 🐛 Report issues on GitHub Issues
- 💬 Discuss in GitHub Discussions

### Author
- **Juan Jose Caicedo**
- GitHub: [@Juan-Jose-Caicedo](https://github.com/Juan-Jose-Caicedo)

---

## 📄 License

This project is licensed under the **MIT License** - see [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **Hypixel Studios** for the amazing SkyBlock game and API
- **sky.coflnet.com** for item images and data
- **Laravel Community** for the excellent framework
- **Contributors & Users** for feedback and support

---

## 📊 Project Stats

- **Current Phase:** Frontend + Backend Migration
- **Lines of Code:** 5,000+ (frontend + documentation)
- **API Endpoints:** 10+ (planned)
- **Database Tables:** 2+ (bazaar_items, auction_items)
- **Documentation Pages:** 3 comprehensive guides

---

## 🎮 Quick Links

- 🌐 **Live Demo:** [Coming Soon]
- 📚 **Documentation:** [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md)
- 🚀 **Migration Guide:** [LARAVEL_IMPLEMENTATION_EXECUTABLE.md](LARAVEL_IMPLEMENTATION_EXECUTABLE.md)
- 🐛 **Issue Tracker:** [GitHub Issues](https://github.com/Juan-Jose-Caicedo/mercadobazaar/issues)
- 💬 **Discussions:** [GitHub Discussions](https://github.com/Juan-Jose-Caicedo/mercadobazaar/discussions)

---

<div align="center">

### Made with ❤️ for the Hypixel Community

**⭐ If you find MercadoBazaar helpful, please star the repository!**

![Minecraft](https://img.shields.io/badge/Minecraft-SkyBlock-green?style=for-the-badge)
![Hypixel](https://img.shields.io/badge/Hypixel-Community-blue?style=for-the-badge)
![GitHub](https://img.shields.io/badge/GitHub-Open%20Source-black?style=for-the-badge)

</div>
