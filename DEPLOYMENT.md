# Digital Cafe Platform - Deployment Guide

## Pre-Deployment Checklist

- [ ] All environment variables configured
- [ ] PostgreSQL database created and accessible
- [ ] Clerk project set up (production keys obtained)
- [ ] OpenAI API key obtained
- [ ] GitHub repository ready
- [ ] Domain/URL decided

## Step 1: Prepare Environment Variables

Create `.env.production` with:

```env
NODE_ENV=production

# PostgreSQL (Use managed service like Railway, Render, or AWS RDS)
DATABASE_URL=postgresql://user:password@host:5432/cafe_prod

# Clerk (Get production keys from Clerk dashboard)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_xxx
CLERK_SECRET_KEY=sk_live_xxx
CLERK_WEBHOOK_SECRET=whsec_xxx

# OpenAI
OPENAI_API_KEY=sk-proj-xxx

# App Configuration
NEXT_PUBLIC_APP_URL=https://yourdomain.com
ADMIN_EMAIL=admin@yourdomain.com
```

## Step 2: Deploy to Vercel

### Option A: Using Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel --prod
```

### Option B: GitHub Integration

1. Push code to GitHub
2. Connect GitHub repo to Vercel
3. Add environment variables in Vercel dashboard
4. Vercel auto-deploys on push

## Step 3: Database Migration

```bash
# Pull production env variables
vercel env pull

# Run database migrations
npx prisma migrate deploy

# Optional: Seed production (only once!)
npx prisma db seed
```

## Step 4: Verify Deployment

- [ ] Visit https://yourdomain.com
- [ ] Test sign-in with Clerk
- [ ] Create a test cafe
- [ ] Access QR menu at https://yourdomain.com/cafe/[slug]
- [ ] Check admin dashboard
- [ ] Test API endpoints

## Step 5: Configure Clerk Webhook

1. Go to Clerk Dashboard → Webhooks
2. Add endpoint: `https://yourdomain.com/api/webhooks/clerk`
3. Select events:
   - user.created
   - user.updated
   - user.deleted

## Step 6: Custom Domain (Optional)

1. In Vercel dashboard: Settings → Domains
2. Add custom domain
3. Update DNS records as instructed

## Monitoring & Maintenance

### Check Logs
```bash
vercel logs
```

### Scale Database
If traffic increases, upgrade PostgreSQL plan in:
- Railway.app
- Render.com
- AWS RDS

### Backup Database
```bash
# Export database
pg_dump $DATABASE_URL > backup.sql

# Restore if needed
psql $DATABASE_URL < backup.sql
```

## Performance Optimization

### Enable Caching
```typescript
// pages/cafe/[slug]/page.tsx
export const revalidate = 60; // ISR: revalidate every 60s
```

### Database Optimization
```sql
-- Add indexes for frequently queried columns
CREATE INDEX idx_cafe_slug ON Cafe(slug);
CREATE INDEX idx_menu_cafe ON MenuItem(cafeId);
```

### Image Optimization
```typescript
// Use Next.js Image component
import Image from 'next/image';

<Image
  src={item.imageUrl}
  alt={item.name}
  width={300}
  height={300}
  placeholder="blur"
/>
```

## Troubleshooting

### Database Connection Fails
- Verify DATABASE_URL
- Check firewall rules
- Ensure network access

### Clerk Webhook Not Working
- Verify webhook endpoint URL
- Check CLERK_WEBHOOK_SECRET
- Review Clerk logs

### OpenAI Errors
- Verify OPENAI_API_KEY
- Check API usage limits
- Review OpenAI status page

## Support Services

- **Vercel Support**: https://vercel.com/support
- **Clerk Support**: https://clerk.com/support
- **Prisma Support**: https://prisma.io/support
- **PostgreSQL Hosting**: Railway, Render, AWS RDS

## Cost Estimation (Monthly)

| Service | Free | Paid |
|---------|------|------|
| Vercel | ✅ | $20-40 |
| PostgreSQL | $7/mo | $15-50+ |
| Clerk | ✅ | $25+ |
| OpenAI | Usage | $0.002/1K tokens |
| **Total** | ~$7/mo | $50-150+/mo |

## Scaling Recommendations

- **<10 cafes**: Start with free/hobby tier
- **10-100 cafes**: Use paid Vercel, managed DB
- **100+ cafes**: Multi-region setup, load balancing
- **1000+ cafes**: Dedicated infrastructure

---

For detailed information, see [README.md](./README.md)
