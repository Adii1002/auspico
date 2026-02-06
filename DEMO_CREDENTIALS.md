# Demo Cafe Credentials

## ✅ Database Created Successfully!

The database has been seeded with a demo cafe and menu items.

---

## 🔐 Login Credentials

### Email
```
demo@cafe.com
```

### Password
```
Demo@123456
```

---

## 📋 Cafe Details

**Cafe Name:** Artisan Coffee House  
**URL Slug:** artisan-coffee  
**Description:** A cozy neighborhood cafe serving premium artisanal coffee, fresh pastries, and delicious meals

---

## 🌐 Access URLs

### 1. Sign Up/Sign In
First, create the user in Clerk:
```
http://localhost:3000/sign-up
```
Use the credentials above to create your account.

### 2. Owner Dashboard
After signing in:
```
http://localhost:3000/dashboard
```

### 3. Cafe Management
```
http://localhost:3000/dashboard/cafe/[cafeId]
```
You'll get the cafeId after first login.

### 4. Public Menu (Customer View)
```
http://localhost:3000/cafe/artisan-coffee
```

---

## 📊 Demo Menu

The cafe includes **6 categories** and **20+ items**:

### Hot Beverages (₹79-₹169)
- Espresso
- Cappuccino
- Café Latte
- Masala Chai
- Hot Chocolate

### Cold Beverages (₹139-₹179)
- Iced Americano
- Cold Coffee
- Mango Smoothie

### Pastries & Bakery (₹79-₹199)
- Butter Croissant
- Chocolate Muffin
- Blueberry Cheesecake

### Breakfast (₹129-₹149)
- Classic Pancakes
- Masala Omelette

### Lunch (₹149-₹179)
- Grilled Sandwich
- Caesar Salad

### Desserts (₹159-₹219)
- Tiramisu
- Brownie with Ice Cream

---

## 🚀 Quick Start

1. **Create Clerk Account**
   - Go to: http://localhost:3000/sign-up
   - Email: `demo@cafe.com`
   - Password: `Demo@123456`

2. **Access Dashboard**
   - After sign up, you'll be redirected to: http://localhost:3000/dashboard
   - You should see "Artisan Coffee House" cafe

3. **Manage Your Cafe**
   - Click on the cafe card
   - Access Menu, AI Tools, Analytics, and Branding sections

4. **View Public Menu**
   - Visit: http://localhost:3000/cafe/artisan-coffee
   - This is what your customers will see when they scan the QR code

---

## ⚠️ Important Notes

- The user `demo@cafe.com` must be created in Clerk authentication first
- After creating the Clerk account, the system will automatically link it to the existing database entry
- Make sure the development server is running: `npm run dev`
- PostgreSQL must be running on port 5432

---

## 🔧 Troubleshooting

If you get "Cafe not found":
1. Make sure you're logged in with `demo@cafe.com`
2. Check that the user was created in Clerk
3. Try logging out and logging back in

If the cafe doesn't appear:
1. The seed script creates the cafe linked to user ID `demo_owner_001`
2. Clerk creates users with their own IDs
3. You may need to create a cafe through the UI instead

---

## 🎯 Alternative: Use Your Current Account

If you want to use your currently logged-in account:
1. Go to: http://localhost:3000/dashboard/create-cafe
2. Fill in the cafe details
3. The system will automatically create and link it to your account
