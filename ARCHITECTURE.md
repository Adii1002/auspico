# Architecture & Design Decisions

## Multi-Tenant Architecture

### Overview

Digital Cafe Platform uses a **database-level multi-tenancy** model where each cafe is a complete tenant with full data isolation.

```
┌─────────────────────────────┐
│   Single Database          │
│   (PostgreSQL)             │
├─────────────────────────────┤
│ ┌─────────────────────────┐ │
│ │ Cafe A (Tenant 1)       │ │
│ │ - Menu Items            │ │
│ │ - Customers (anon)      │ │
│ │ - Analytics             │ │
│ └─────────────────────────┘ │
├─────────────────────────────┤
│ ┌─────────────────────────┐ │
│ │ Cafe B (Tenant 2)       │ │
│ │ - Menu Items            │ │
│ │ - Customers (anon)      │ │
│ │ - Analytics             │ │
│ └─────────────────────────┘ │
└─────────────────────────────┘
```

### Advantages

✅ **Simplicity**: Single database to manage
✅ **Cost-effective**: No need for separate DBs per tenant
✅ **Easy backups**: One backup covers all tenants
✅ **Scaling**: Vertical scaling is simpler
✅ **Cross-tenant features**: Easier to build platform features

### Implementation

Every table has a `cafeId` field:

```prisma
model MenuItem {
  id        String   @id @default(cuid())
  cafeId    String   @db.VarChar(255)  // ← TENANT KEY
  name      String
  price     Float
  
  @@index([cafeId])  // ← PERFORMANCE
}
```

All queries must include `cafeId`:

```typescript
// ✅ GOOD: Tenant isolated
const items = await prisma.menuItem.findMany({
  where: { cafeId }
});

// ❌ WRONG: No tenant isolation!
const items = await prisma.menuItem.findMany();
```

## Role-Based Access Control (RBAC)

### User Roles

| Role | Created By | Permissions | Restrictions |
|------|-----------|-------------|--------------|
| ADMIN | System | Create cafes, manage features, view metrics | Cannot access customer data, revenue |
| CAFE_OWNER | Sign-up | Manage own cafe, menu, analytics | Only own cafe data |
| CUSTOMER | Public | View menus, anonymous tracking | Read-only, no auth required |

### Implementation

```typescript
// Middleware checks role
export async function isAdmin(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId }
  });
  return user?.role === UserRole.ADMIN;
}

// API routes enforce role
export async function GET(request: Request) {
  const isAdminUser = await isAdmin(userId);
  if (!isAdminUser) {
    return forbidden();
  }
  // Admin-only logic
}
```

## Data Privacy & Security

### No Customer PII

Customer data is **completely anonymized**:

```prisma
model Customer {
  id          String @id @default(cuid())
  cafeId      String
  anonymousId String @unique  // ← Device/session ID
  // NO personal data:
  // ❌ email
  // ❌ name
  // ❌ phone
  // ❌ address
}
```

### Aggregated Analytics Only

Analytics provide insights WITHOUT exposing individuals:

```typescript
// ✅ GOOD: Aggregated data
{
  totalVisitors: 150,
  topItems: [
    { name: "Espresso", views: 45 },
    { name: "Cappuccino", views: 38 }
  ],
  popularTimes: ["9am", "3pm"]
}

// ❌ WRONG: Customer-level data
{
  customers: [
    { name: "John Doe", email: "john@example.com", orders: [...] },
    { name: "Jane Smith", email: "jane@example.com", orders: [...] }
  ]
}
```

### Admin Restrictions

Admins are **explicitly blocked** from customer data:

```typescript
// Admin API for analytics
export async function GET() {
  // Returns system metrics ONLY
  return {
    totalCafes: 42,
    totalUsers: 120,
    aiRequests: 500,
    // NO customer data
    // NO revenue data
    // NO billing data
  };
}
```

## API Architecture

### Request Flow

```
┌─────────────┐
│  Client     │
│  (UI/Auth)  │
└──────┬──────┘
       │ HTTP Request
       ▼
┌────────────────────┐
│ Clerk Auth         │
│ (Verify JWT)       │
└──────┬─────────────┘
       │
       ▼
┌────────────────────┐
│ Route Handler      │
│ (/api/owner/...)   │
└──────┬─────────────┘
       │
       ▼
┌────────────────────┐
│ Authorization      │
│ (RBAC + Ownership) │
└──────┬─────────────┘
       │
       ▼
┌────────────────────┐
│ Business Logic     │
│ (Tenant-isolated)  │
└──────┬─────────────┘
       │
       ▼
┌────────────────────┐
│ Database Query     │
│ (with cafeId)      │
└──────┬─────────────┘
       │
       ▼
┌─────────────┐
│  Response   │
└─────────────┘
```

### Validation Layers

```typescript
// 1. Input validation (Zod)
const validatedData = CreateMenuItemSchema.parse(body);

// 2. Ownership verification
const hasAccess = await verifyCafeOwnerAccess(cafeId);

// 3. Tenant isolation (WHERE clause)
const item = await prisma.menuItem.findMany({
  where: { cafeId }  // ← Enforces tenant boundary
});
```

## Database Design

### Schema Principles

1. **Every tenant-owned table has `cafeId`**
2. **Foreign key constraints** ensure referential integrity
3. **Indexes on `cafeId`** for fast queries
4. **Cascade deletes** clean up data when cafe deleted

### Entity Relationships

```
User (1) ─── (Many) Cafe
              │
              ├─── (Many) MenuCategory
              │             │
              │             └─── (Many) MenuItem
              │
              ├─── (Many) Customer (ANON)
              │             │
              │             └─── (Many) CustomerActivity
              │
              ├─── (Many) Promotion
              ├─── (Many) AIRequest
              └─── (Many) FeatureFlag
```

## Authentication Flow

### Sign Up

```
1. User fills sign-up form
2. Clerk creates user account
3. Clerk webhook: POST /api/webhooks/clerk
4. App creates User record in DB
5. User redirected to dashboard
```

### Sign In

```
1. User signs in with Clerk
2. Clerk returns JWT
3. Middleware verifies JWT
4. App retrieves User from DB
5. User can access protected routes
```

### Authorization

```typescript
// Check role
const user = await getCurrentUser();
if (user.role !== 'CAFE_OWNER') {
  return forbidden();
}

// Check ownership
const hasAccess = await verifyCafeOwnerAccess(cafeId);
if (!hasAccess) {
  return forbidden();
}
```

## AI Integration

### Request Flow

```
┌─────────────────────────┐
│ Cafe Owner makes        │
│ AI request              │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│ Rate limit check        │
│ (10 requests/hour)      │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│ Create AI Request record│
│ (Track usage)           │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│ Call OpenAI API         │
│ (gpt-4-turbo)           │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│ Validate + Parse JSON   │
│ (Structured output)     │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│ Return to cafe owner    │
│ + Log token usage       │
└─────────────────────────┘
```

### Cost Optimization

- **Prompt engineering**: Specific, concise prompts
- **Token limit**: Cap responses to 2000 tokens
- **Caching**: Reuse similar results
- **Batch processing**: Combine multiple requests

## Deployment Architecture

### Production Environment

```
┌────────────────────┐
│  Domain Name       │
│  (yourdomain.com)  │
└────────┬───────────┘
         │
         ▼
┌────────────────────┐
│  Vercel (CDN)      │
│  Next.js App       │
└────────┬───────────┘
         │
         ├─────────────┬─────────────┐
         ▼             ▼             ▼
    ┌────────┐  ┌──────────┐  ┌──────────┐
    │  API   │  │ OpenAI   │  │ Clerk    │
    │ Routes │  │ Services │  │ Auth     │
    └────────┘  └──────────┘  └──────────┘
         │
         ▼
    ┌────────────────────┐
    │ PostgreSQL Database│
    │ (Railway/Render)   │
    └────────────────────┘
```

### Monitoring

- **Vercel Analytics**: Usage metrics
- **PostgreSQL Logs**: Query performance
- **Clerk Logs**: Authentication events
- **Error Tracking**: Sentry/similar

## Performance Considerations

### Query Optimization

```typescript
// ✅ EFFICIENT: Only fetch needed fields
const cafes = await prisma.cafe.findMany({
  select: {
    id: true,
    name: true,
    slug: true,
    _count: { select: { menuItems: true } }
  },
  where: { ownerId: userId }
});

// ❌ INEFFICIENT: Fetches entire relations
const cafes = await prisma.cafe.findMany({
  include: {
    menuCategories: {
      include: { items: true }
    }
  },
  where: { ownerId: userId }
});
```

### Database Indexing

```prisma
// Index frequently filtered fields
model MenuItem {
  @@index([cafeId])      // Tenant filter
  @@index([categoryId])  // Category filter
  @@index([isFeatured])  // Featured items
  @@index([isTrending])  // Trending items
}
```

### Caching Strategy

```typescript
// ISR: Revalidate every 60 seconds
export const revalidate = 60;

// Or: Use fetch with cache
const cafe = await fetch(`/api/public/cafe/${slug}`, {
  next: { revalidate: 3600 } // 1 hour
});
```

## Security Best Practices

✅ **Environment Variables**: Never commit secrets
✅ **HTTPS Only**: All production traffic encrypted
✅ **CORS**: Restrict cross-origin requests
✅ **Rate Limiting**: Prevent abuse
✅ **Input Validation**: Zod schemas
✅ **SQL Injection Prevention**: Prisma parameterized queries
✅ **CSRF Protection**: Built-in Next.js handling
✅ **XSS Prevention**: React's built-in escaping

---

For more details, see [README.md](./README.md)
