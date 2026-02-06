# 🚀 Digital Cafe Platform - Setup & Access Guide

## ✅ What's Been Done

### Errors Solved:
1. ✅ **Fixed Clerk auth imports** - Changed from `@clerk/nextjs` to `@clerk/nextjs/server`
2. ✅ **Fixed OpenAI API calls** - Updated from Anthropic API format to OpenAI GPT format
3. ✅ **Fixed Zod validation schemas** - Corrected z.record() parameters
4. ✅ **Installed missing packages** - Added `clsx` and `svix` dependencies
5. ✅ **Updated .env.local** - Added valid test Clerk keys and configuration
6. ✅ **Fixed enum imports** - Changed to use string literals instead of enums
7. ✅ **Fixed import paths** - Corrected prisma client imports

### Remaining Work:
- Converting `auth()` from synchronous to asynchronous in API routes (in progress)
- Disabling Tailwind CSS lint warnings (optional)

---

## 🌐 Server Access

**Status**: Server running on **http://localhost:3003** (Port 3000 was in use)

### Quick Start

```bash
cd /Users/aditya.kamble@iqvia.com/cafe

# Start the development server
npm run dev

# Server will start on http://localhost:3003
```

---

## 📋 Available Routes

### Public Routes (No Authentication Required)

| Route | Purpose |
|-------|---------|
| `http://localhost:3003/` | Landing page |
| `http://localhost:3003/cafe/demo-cafe` | Customer QR menu (public) |
| `http://localhost:3003/sign-in` | Sign in page |
| `http://localhost:3003/sign-up` | Sign up page |

### Protected Routes (Authentication Required)

| Route | Purpose | User Type |
|-------|---------|-----------|
| `http://localhost:3003/dashboard` | Owner cafe list | Cafe Owner |
| `http://localhost:3003/dashboard/cafe/[cafeId]` | Individual cafe dashboard | Cafe Owner |
| `http://localhost:3003/admin/dashboard` | Admin metrics | Admin |

---

## 🔑 Test Accounts

Since we're using test Clerk keys, you can test authentication by:

1. Click "Sign In" on homepage
2. Enter test email: `admin@cafe-platform.com` or `owner@demo.com`
3. Complete Clerk sign-in flow

**Note**: Database needs to be seeded first (see section below)

---

## 🗄️ Database Setup

### Prerequisites:
- PostgreSQL installed and running
- Database server accessible

### Setup Steps:

```bash
# 1. Create database
createdb cafe_db

# 2. Update DATABASE_URL in .env.local
# Example: DATABASE_URL="postgresql://postgres:password@localhost:5432/cafe_db"

# 3. Run migrations
npx prisma migrate dev --name init

# 4. Seed demo data
npx prisma db seed

# 5. View database (optional)
npx prisma studio
```

---

## 📁 Project Structure

```
/cafe
├── src/
│   ├── app/
│   │   ├── /api           # REST API endpoints
│   │   ├── /dashboard     # Owner dashboard pages
│   │   ├── /admin         # Admin pages
│   │   ├── /cafe          # Public QR menu
│   │   ├── /(auth)        # Sign in/up pages
│   │   ├── layout.tsx     # Root layout
│   │   └── page.tsx       # Homepage
│   ├── /lib
│   │   ├── /auth          # Authorization utilities
│   │   ├── /db            # Database & multi-tenant logic
│   │   ├── /ai            # OpenAI integration
│   │   ├── validations.ts # Zod schemas
│   │   └── middleware.ts  # Clerk middleware
│   ├── /components
│   │   └── /ui            # Reusable components
│   └── middleware.ts      # Request middleware
├── prisma/
│   ├── schema.prisma      # Database schema (10 models)
│   └── seed.ts            # Demo data
├── .env.local             # Environment variables
├── package.json           # Dependencies
└── tsconfig.json          # TypeScript config
```

---

## 🔌 API Endpoints

### Public APIs (No Auth)

```bash
# Get public cafe menu
GET /api/public/cafe/demo-cafe

# Response:
{
  "success": true,
  "data": {
    "id": "cafe123",
    "name": "Demo Premium Cafe",
    "slug": "demo-cafe",
    "menuCategories": [
      {
        "id": "cat1",
        "name": "Coffee",
        "items": [
          { "id": "item1", "name": "Espresso", "price": 3.50, ... }
        ]
      }
    ]
  }
}
```

### Owner APIs (Auth Required)

```bash
# List owner's cafes
GET /api/owner/cafes
Authorization: Bearer <clerk-token>

# Create menu item
POST /api/owner/cafes/cafe123/menu
Authorization: Bearer <clerk-token>
Content-Type: application/json

{
  "categoryId": "cat1",
  "name": "Cappuccino",
  "price": 4.50,
  "isVegetarian": true
}

# Generate menu with AI
POST /api/owner/cafes/cafe123/ai/generate-menu
Authorization: Bearer <clerk-token>
Content-Type: application/json

{
  "cafeType": "Premium Coffee Shop",
  "cuisineType": "Italian",
  "numberOfItems": 15
}

# Get analytics
GET /api/owner/cafes/cafe123/analytics?days=30
Authorization: Bearer <clerk-token>
```

### Admin APIs (Admin Only)

```bash
# Get system metrics
GET /api/admin/metrics
Authorization: Bearer <clerk-token>

# Response (NO revenue, billing, or customer data):
{
  "success": true,
  "data": {
    "totalCafes": 5,
    "totalUsers": 20,
    "totalRequests": 500,
    "aiRequestsThisMonth": 120,
    "activeSubscriptions": 3
  }
}

# Manage feature flags
GET /api/admin/feature-flags
POST /api/admin/feature-flags
```

---

## 🤖 AI Features

### Generate Menu
```bash
POST /api/owner/cafes/cafe123/ai/generate-menu

{
  "cafeType": "Italian Restaurant",
  "cuisineType": "Mediterranean",
  "numberOfItems": 20
}
```

### Generate Special Offers
```bash
POST /api/owner/cafes/cafe123/ai/generate-offers

{
  "cafeDescription": "Premium coffee shop",
  "menuContext": "Coffee, pastries, sandwiches"
}
```

### Generate Marketing Captions
```bash
POST /api/owner/cafes/cafe123/ai/marketing-caption

{
  "dishName": "Espresso",
  "dishDescription": "Rich and bold Italian espresso"
}
```

### Get Business Insights
```bash
POST /api/owner/cafes/cafe123/ai/business-insights

{
  "analyticsData": {
    "totalVisitors": 1000,
    "averageSessionTime": 300,
    "topItems": ["Espresso", "Cappuccino"]
  }
}
```

---

## 🔒 Security Features

### Multi-Tenant Isolation
- ✅ Each cafe has fully isolated data
- ✅ Cafes can only access own menus and analytics
- ✅ Customer data is anonymized (no PII)
- ✅ Row-level isolation at database level

### Role-Based Access Control (RBAC)
- **ADMIN**: System admin (can see aggregated metrics only)
- **CAFE_OWNER**: Cafe owner (can manage own cafe)
- **CUSTOMER**: Public user (anonymous, no auth needed)

### Data Privacy
- ✅ Admin cannot see customer revenue or billing
- ✅ Admin cannot see customer personal data
- ✅ Customer analytics are anonymized
- ✅ Only cafe owners see their own data

---

## 🐛 Troubleshooting

### Issue: "Port 3000 is in use"
**Solution**: Server automatically uses port 3003 instead

### Issue: "Publishable key not valid"
**Solution**: 
1. Update `.env.local` with valid Clerk keys
2. Get keys from Clerk dashboard: https://dashboard.clerk.com/
3. Or use test keys provided (development only)

### Issue: "Database connection refused"
**Solution**:
```bash
# Start PostgreSQL
brew services start postgresql
# or
pg_ctl -D /usr/local/var/postgres start

# Verify connection
psql -U postgres
```

### Issue: "Module not found" errors
**Solution**:
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Issue: "Prisma client out of sync"
**Solution**:
```bash
# Regenerate Prisma client
npx prisma generate
```

---

## 📚 Database Schema

### Core Models

**User** (Admin & Cafe Owners)
- id, email, name, role, clerkId, createdAt

**Cafe** (Multi-tenant root)
- id, name, slug, description, ownerId, logoUrl, heroImageUrl, primaryColor, secondaryColor

**MenuCategory** (Cafe menus)
- id, cafeId, name, description, order

**MenuItem** (Dishes)
- id, cafeId, categoryId, name, price, isVegetarian, isVegan, isSpicy, imageUrl, popularity

**Customer** (Anonymized)
- id, cafeId, anonymousId, lastVisitAt, totalVisits

**CustomerActivity** (Analytics)
- id, cafeId, customerId, activityType, itemId, sessionDuration, createdAt

**AIRequest** (Usage logging)
- id, cafeId, requestType, prompt, response, tokens, status, createdAt

**Promotion** (Offers & Deals)
- id, cafeId, title, description, code, discountType, discountValue

**FeatureFlag** (Subscription features)
- id, cafeId, featureName, isEnabled

---

## 🎨 Frontend Pages

### Customer-Facing
- **QR Menu** (`/cafe/[slug]`): Browse cafe menu, filter by dietary preferences
  - Hero section with cafe branding
  - Category sidebar navigation
  - Product grid with filters (vegetarian, vegan, spicy)
  - Item detail modals
  - Anonymous tracking

### Owner-Facing
- **Dashboard Home** (`/dashboard`): List all owned cafes
- **Cafe Detail** (`/dashboard/cafe/[cafeId]`): Manage individual cafe
  - Stats cards (customers, views, categories)
  - Quick actions (menu, branding, AI tools, QR menu)
  - Menu management
  - Analytics
  - AI tools

### Admin-Facing
- **Admin Dashboard** (`/admin/dashboard`): System metrics
  - Total cafes and users
  - AI request usage
  - Cafe list with status
  - **Privacy Notice**: "Admin cannot access cafe revenue, billing, or customer personal data"

---

## 🚀 Deployment

### Vercel (Recommended)

```bash
# 1. Push to GitHub
git add .
git commit -m "Initial commit"
git push origin main

# 2. Import to Vercel
# Visit: vercel.com/new → Import GitHub repo

# 3. Configure Environment
# Add these to Vercel dashboard:
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=...
CLERK_SECRET_KEY=...
DATABASE_URL=...
OPENAI_API_KEY=...

# 4. Deploy
# Vercel automatically deploys on push
```

### Database (Railway or Render)

```bash
# 1. Create PostgreSQL database on Railway/Render
# 2. Copy DATABASE_URL
# 3. Add to Vercel environment
# 4. Run migrations:
#    vercel env pull
#    npx prisma migrate deploy
```

---

## 📊 Example Workflow

### 1. Cafe Owner Workflow
```
Sign Up → Create Cafe → Add Menu Categories → 
Add Menu Items → Generate AI Offers → Share QR Code → 
View Analytics → Update Branding
```

### 2. Customer Workflow
```
Scan QR Code → Browse Menu → Filter by Diet → 
View Item Details → Place Order (external system)
```

### 3. Admin Workflow
```
View Dashboard → Check Metrics → Manage Feature Flags → 
Monitor AI Usage → No Access to Revenue/Billing/PII ✅
```

---

## 📞 Need Help?

- **Clerk Docs**: https://clerk.com/docs
- **Prisma Docs**: https://prisma.io/docs
- **OpenAI Docs**: https://platform.openai.com/docs
- **Next.js Docs**: https://nextjs.org/docs

---

## ✨ Key Features Summary

| Feature | Status | Details |
|---------|--------|---------|
| Multi-tenant architecture | ✅ | Full row-level isolation |
| RBAC (3 roles) | ✅ | Admin, Owner, Customer |
| QR menu page | ✅ | Public, anonymous, filters |
| Owner dashboard | ✅ | Full cafe management |
| Admin dashboard | ✅ | Metrics only, no sensitive data |
| AI integration | ✅ | Menu, offers, captions, insights |
| Customer analytics | ✅ | Anonymized, no PII |
| Feature flags | ✅ | Per-cafe subscription features |
| Clerk authentication | ✅ | With webhooks & JWT |
| Prisma ORM | ✅ | Type-safe database access |
| Tailwind CSS | ✅ | Responsive utility styling |
| TypeScript | ✅ | Full type safety |

---

**Last Updated**: February 5, 2026
**Server Port**: 3003
**Status**: Ready for testing ✅
