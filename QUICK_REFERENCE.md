# Quick Reference Guide

## 🚀 Getting Started in 5 Minutes

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Clerk account
- OpenAI API key

### Step 1: Install & Setup (2 min)
```bash
npm install
cp .env.local.example .env.local  # Configure this file
```

### Step 2: Database (1 min)
```bash
npx prisma migrate dev --name init
npx prisma db seed  # Loads demo data
```

### Step 3: Run (1 min)
```bash
npm run dev
# Open http://localhost:3000
```

### Step 4: Test (1 min)
- **Landing page**: http://localhost:3000
- **Sign-in**: http://localhost:3000/sign-in
- **Cafe menu**: http://localhost:3000/cafe/demo-cafe
- **Admin**: Sign in with admin@cafe-platform.com
- **Owner**: Sign in with owner@demo.com

---

## 📂 Project Structure

```
/src
├── /app                    # Pages & API routes
│   ├── /api                # REST API endpoints
│   │   ├── /admin         # Admin routes
│   │   ├── /owner         # Cafe owner routes
│   │   ├── /public        # Public routes (no auth)
│   │   └── /webhooks      # Clerk webhook
│   ├── /(auth)            # Auth pages (sign-in/up)
│   ├── /cafe/[slug]       # Public QR menu
│   ├── /dashboard         # Owner dashboard
│   ├── /admin/dashboard   # Admin dashboard
│   └── layout.tsx         # Root layout with Clerk
├── /lib                    # Utilities & services
│   ├── /auth              # Auth functions
│   ├── /db                # Database & multi-tenant
│   ├── /ai                # OpenAI integration
│   └── validations.ts     # Zod schemas
├── /components            # React components
│   └── /ui                # Reusable UI
├── middleware.ts          # Clerk middleware
└── types/                 # TypeScript types

/prisma
├── schema.prisma          # Database schema
└── seed.ts                # Seed script

/docs
├── README.md              # Main documentation
├── DEPLOYMENT.md          # Production guide
├── ARCHITECTURE.md        # Design decisions
└── IMPLEMENTATION_SUMMARY # This file
```

---

## 🔑 Key Files

| File | Purpose |
|------|---------|
| `prisma/schema.prisma` | Database models |
| `src/lib/db/multi-tenant.ts` | Tenant isolation logic |
| `src/lib/auth/auth-utils.ts` | Authorization functions |
| `src/lib/ai/ai-service.ts` | OpenAI integration |
| `src/middleware.ts` | Clerk authentication middleware |
| `src/app/api/**` | API routes |
| `src/app/dashboard/page.tsx` | Owner dashboard |
| `src/app/cafe/[slug]/page.tsx` | Public QR menu |

---

## 🔐 Authentication

### Roles
- **ADMIN**: System administrator (platform owner)
- **CAFE_OWNER**: Cafe owner (limited to own cafe)
- **CUSTOMER**: Public user (anonymous, no auth)

### Default Accounts (After Seeding)
```
Admin User:
  Email: admin@cafe-platform.com
  Role: ADMIN

Cafe Owner:
  Email: owner@demo.com
  Role: CAFE_OWNER
  Cafe: demo-cafe

Demo Cafe URL:
  http://localhost:3000/cafe/demo-cafe
```

---

## 📡 API Quick Reference

### Get Cafe Menu (Public)
```bash
GET /api/public/cafe/demo-cafe
```
Response:
```json
{
  "success": true,
  "data": {
    "id": "cafe123",
    "name": "Demo Premium Cafe",
    "menuCategories": [
      {
        "name": "Coffee",
        "items": [...]
      }
    ]
  }
}
```

### List Owner's Cafes (Auth Required)
```bash
GET /api/owner/cafes
Authorization: Bearer <jwt>
```

### Create Menu Item (Auth Required)
```bash
POST /api/owner/cafes/cafe123/menu
Authorization: Bearer <jwt>
Content-Type: application/json

{
  "categoryId": "cat123",
  "name": "Espresso",
  "price": 3.50,
  "isVegetarian": true
}
```

### Generate Menu with AI
```bash
POST /api/owner/cafes/cafe123/ai/generate-menu
Authorization: Bearer <jwt>
Content-Type: application/json

{
  "cafeType": "Premium Coffee Shop",
  "cuisineType": "Italian",
  "numberOfItems": 15
}
```

### Get Admin Metrics (Admin Only)
```bash
GET /api/admin/metrics
Authorization: Bearer <jwt>
```
Response:
```json
{
  "success": true,
  "data": {
    "totalCafes": 42,
    "totalUsers": 150,
    "totalRequests": 500,
    "aiRequestsThisMonth": 120
  }
}
```

---

## 🗄️ Database Commands

```bash
# Create migration
npx prisma migrate dev --name description

# View database GUI
npx prisma studio

# Reset database (DEV only!)
npx prisma migrate reset

# Generate Prisma client
npx prisma generate

# Seed database
npx prisma db seed
```

---

## ⚙️ Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:password@host:5432/cafe_db

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_xxx
CLERK_SECRET_KEY=sk_xxx
CLERK_WEBHOOK_SECRET=whsec_xxx

# OpenAI
OPENAI_API_KEY=sk-proj-xxx

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
ADMIN_EMAIL=admin@cafe-platform.com
```

---

## 🧪 Testing Checklist

### Multi-Tenant Isolation
- [ ] Login as Cafe Owner 1 → Create Cafe A
- [ ] Login as Cafe Owner 2 → Create Cafe B
- [ ] Owner 1 cannot see Cafe B's menu
- [ ] Owner 2 cannot see Cafe A's analytics

### Admin Restrictions
- [ ] Admin can see all cafes list
- [ ] Admin CANNOT see customer names
- [ ] Admin CANNOT see revenue data
- [ ] Admin CANNOT access analytics

### Customer Privacy
- [ ] Customer views are anonymous
- [ ] No email/name stored
- [ ] No tracking across cafes
- [ ] Only aggregated analytics shown

### QR Menu
- [ ] Menu loads without auth
- [ ] Filters work (veg, vegan, spicy)
- [ ] Categories display correctly
- [ ] Item details show correctly

---

## 🚨 Common Issues & Solutions

### Database Connection Failed
```
Error: Can't reach database
Solution:
- Check DATABASE_URL in .env.local
- Ensure PostgreSQL is running
- Verify network access
```

### Clerk Webhook Not Working
```
Error: 401 Unauthorized on webhook
Solution:
- Verify CLERK_WEBHOOK_SECRET
- Check webhook endpoint in Clerk dashboard
- Ensure endpoint is publicly accessible
```

### OpenAI Rate Limited
```
Error: Rate limit exceeded
Solution:
- Implement rate limiting (already done - 10/hour)
- Check OpenAI API quota
- Upgrade OpenAI plan if needed
```

### CORS Issues
```
Error: CORS policy blocked
Solution:
- Ensure API running on same origin
- Check NEXT_PUBLIC_APP_URL
```

---

## 📊 Monitoring

### Check Logs
```bash
# Vercel logs
vercel logs

# Local logs
npm run dev  # See console
```

### Database Monitoring
```bash
# Open Prisma Studio
npx prisma studio

# Check PostgreSQL logs
tail -f /var/log/postgresql/
```

### Performance Metrics
- Monitor API response times
- Track database query performance
- Check OpenAI token usage

---

## 🚀 Deployment Checklist

- [ ] `.env.local` configured
- [ ] Database migrations run
- [ ] Seed data loaded
- [ ] All tests passing
- [ ] Build succeeds: `npm run build`
- [ ] No console errors
- [ ] Clerk webhooks configured
- [ ] OpenAI API working

---

## 📚 Useful Commands

```bash
# Development
npm run dev              # Start dev server
npm run build           # Build for production
npm run lint            # Run ESLint

# Database
npx prisma studio      # GUI for database
npx prisma generate    # Generate Prisma client
npx prisma db seed     # Seed database

# Deployment
npm run db:migrate     # Run migrations
npm run db:push        # Push schema to DB
```

---

## 🔗 Important Links

- **Clerk Docs**: https://clerk.com/docs
- **Prisma Docs**: https://prisma.io/docs
- **OpenAI Docs**: https://platform.openai.com/docs
- **Next.js Docs**: https://nextjs.org/docs
- **Tailwind CSS**: https://tailwindcss.com/docs

---

## 💡 Pro Tips

1. **Use Prisma Studio** to visualize database
   ```bash
   npx prisma studio
   ```

2. **Test API endpoints** with curl/Postman
   ```bash
   curl http://localhost:3000/api/public/cafe/demo-cafe
   ```

3. **Debug Clerk** with Clerk dashboard
   - View user sync events
   - Check webhook delivery
   - Monitor authentication logs

4. **Monitor OpenAI usage**
   - Check API costs in dashboard
   - Review token usage logs
   - Optimize prompts

5. **Database backups**
   ```bash
   pg_dump $DATABASE_URL > backup.sql
   ```

---

## 📞 Support

- **Clerk Support**: https://clerk.com/support
- **Prisma Support**: https://prisma.io/support
- **OpenAI Support**: https://platform.openai.com/help

---

**Last Updated**: February 5, 2026
**Version**: 1.0.0
**Status**: Production Ready ✅
