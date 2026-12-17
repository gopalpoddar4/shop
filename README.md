# Styajit Shop — General Store & Household Catalogue

> **Everything Your Home Needs, All in One Place.**

A modern, mobile-first, multi-page retail catalogue website for **Styajit Shop** (kitchenware, utensils, and everyday household essentials), built with HTML5, CSS3, Vanilla JavaScript (ES Modules), Firebase Realtime Database (modular SDK), and ImageKit manual image URLs. Designed to be hosted directly on GitHub Pages without any build step or frontend framework.

## Project Structure

```text
shop/
├── index.html                 # Home & searchable household product catalogue
├── product.html               # Product details page (?id=PRODUCT_ID)
├── about.html               # About Styajit Shop
├── contact.html               # Contact Us page & WhatsApp inquiry form
├── admin/
│   ├── login.html             # Admin login page
│   └── dashboard.html         # Admin product management dashboard
├── css/
│   ├── variables.css          # Theme palette, typography, spacing, shadows
│   ├── reset.css              # CSS reset & base elements
│   ├── global.css             # Header, footer, layout containers
│   ├── components.css         # Buttons, cards, forms, alerts, modals, toasts
│   ├── responsive.css         # Mobile-first breakpoints
│   └── pages/                 # Page-specific stylesheets
├── js/
│   ├── firebase/
│   │   └── firebase-config.js # Centralized Firebase Realtime Database config
│   ├── services/
│   │   ├── product-service.js # /products CRUD operations
│   │   └── admin-service.js   # /admin verification & sessionStorage auth
│   ├── components/            # Shared header, footer, product card, toast UI
│   ├── utils/                 # Formatters, validators, WhatsApp URL builder, DOM helpers
│   └── pages/                 # Page controllers
└── assets/
    ├── images/                # Retail product placeholder SVG
    └── logos/                 # Styajit Shop logo & favicon SVGs
```

## Setup Instructions

### 1. Configure Firebase Realtime Database

Open `js/firebase/firebase-config.js` and replace the placeholder `firebaseConfig` values with your Firebase Web App credentials (including `databaseURL`).

### 2. Realtime Database Structure

Create the `/admin` node manually in your Firebase Realtime Database:

```json
{
  "admin": {
    "email": "gopalpoddar1607@gmail.com",
    "password": "123456"
  }
}
```

Products created via the Admin Dashboard are stored under `/products` with the exact structure:

```json
{
  "products": {
    "PRODUCT_ID": {
      "id": "PRODUCT_ID",
      "name": "Product Name",
      "price": 499,
      "description": "Product description",
      "imageUrl": "https://ik.imagekit.io/your-image.jpg"
    }
  }
}
```

### 3. ImageKit Workflow

1. Upload the product image manually in your ImageKit Media Library.
2. Copy the public ImageKit URL.
3. Paste the URL into the **ImageKit Image URL** field in the Admin Dashboard when adding or editing a product.

No ImageKit API keys or upload credentials are stored in the frontend.

### 4. GitHub Pages Deployment

1. Push the contents of `shop/` to your GitHub repository.
2. In repository **Settings → Pages**, deploy from your main branch.
3. All links and imports use relative paths so the site works at both custom domains and `https://<username>.github.io/<repo>/`.

## Important Security Note

The admin login (`js/services/admin-service.js`) uses prototype-style client-side credential verification by reading `/admin` from Firebase Realtime Database and maintaining the session in `sessionStorage`. Because client-side code and public Realtime Database read paths can be inspected by visitors, **this approach is not secure for production**. For a production deployment, switch to Firebase Authentication with server-enforced Realtime Database Security Rules.
