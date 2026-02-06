# Digital Cafe Platform - Production-Ready SaaS

A modern, multi-tenant SaaS platform for cafes to manage QR menus, customer analytics, and AI-powered marketing tools.

## 🎯 Overview

**Digital Cafe Platform** ("CafeHub") enables multiple cafes to have their own isolated digital presence with:

- QR code accessible menu websites
- Customer analytics (non-PII, cafe-scoped only)
- AI-powered menu generation and marketing
- Custom branding per cafe
- Admin platform for system management

### Key Business Rules

1. **NO staff management** - Platform does not manage cafe employees
2. **NO cafe billing access** - Admin cannot see revenue or financial data
3. **NO customer PII** - Customer data is strictly anonymized and cafe-scoped
4. **Complete isolation** - Each cafe tenant has fully isolated data
5. **Admin limited scope** - Admin only sees technical metrics, not business data

## ✨ Features

### Customer QR Menu (Public)
- ✅ Scan QR code to view cafe menu
- ✅ Browse categories with filters (veg, vegan, spicy)
- ✅ View dish details with images
- ✅ Anonymous customer tracking (NO PII)
- ✅ Mobile-first responsive design

### Cafe Owner Dashboard
- ✅ Dashboard with key metrics
- ✅ Menu management (CRUD items & categories)
- ✅ Branding customization (colors, images, fonts)
- ✅ Customer analytics (anonymous insights)
- ✅ Promotions & special offers
- ✅ AI-powered tools

### Admin Dashboard
- ✅ System metrics (cafe count, user count, AI usage)
- ✅ Cafe management (create, activate, suspend)
- ✅ NO access to cafe revenue/billing/customer data

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: PostgreSQL
- **Auth**: Clerk
- **AI**: OpenAI API

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Environment Variables
```bash
# .env.local
DATABASE_URL="postgresql://user:password@localhost:5432/digital_cafe_db"
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_key
CLERK_SECRET_KEY=your_key
CLERK_WEBHOOK_SECRET=your_key
OPENAI_API_KEY=your_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
ADMIN_EMAIL=admin@cafe-platform.com
```

### 3. Setup Database
```bash
npx prisma migrate dev --name init
npx prisma db seed
```

### 4. Run Dev Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 📡 API Routes

### Public APIs
```
GET /api/public/cafe/[slug] - Get cafe menu
POST /api/public/track-activity - Track customer activity
```

### Owner APIs (Auth Required)
```
GET /api/owner/cafes - List owner's cafes
POST /api/owner/cafes - Create cafe
GET /api/owner/cafes/[cafeId] - Get cafe details
PUT /api/owner/cafes/[cafeId] - Update cafe
GET /api/owner/cafes/[cafeId]/menu - List menu items
POST /api/owner/cafes/[cafeId]/menu - Create menu item
GET /api/owner/cafes/[cafeId]/analytics - Get analytics
POST /api/owner/cafes/[cafeId]/ai/* - AI endpoints
```

### Admin APIs (Admin Only)
```
GET /api/admin/cafes - List all cafes
PATCH /api/admin/cafes/[cafeId]/status - Update cafe status
GET /api/admin/metrics - System metrics (NO revenue/billing)
GET /api/admin/feature-flags - Manage feature flags
```

## 🔒 Security & Multi-Tenancy

### Tenant Isolation
- Row-level isolation with `cafeId` on all tables
- Ownership verification before access
- Admin cannot access cafe-owned data

### Data Privacy
- NO customer personal data
- Aggregated analytics only
- Each cafe sees only their data
- Admin restricted from customer/revenue data

## 📊 Database Schema

Key tables include:
- `Cafe` - Tenant data
- `User` - Authentication (Clerk)
- `MenuCategory`, `MenuItem` - Menu items (cafe-scoped)
- `Customer` - Anonymized customers
- `CustomerActivity` - Anonymous tracking
- `AIRequest` - AI usage logging
- `Promotion` - Special offers
- `FeatureFlag` - Feature toggles

## 📝 Test Accounts

After seeding:
- **Admin**: `admin@cafe-platform.com`
- **Cafe Owner**: `owner@demo.com`
- **Demo Cafe**: `http://localhost:3000/cafe/demo-cafe`

## 📦 Deployment

### Deploy to Vercel
```bash
git push origin main
# Vercel auto-deploys
# Configure env vars in dashboard
```

### Database Migration
```bash
vercel env pull
npx prisma migrate deploy
```

## 📚 Documentation

See full documentation including:
- Multi-tenant architecture
- API documentation
- Database schema
- Security implementation
- Deployment guide

## 📝 License

MIT

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
