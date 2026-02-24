# Professional Agency Template

## Overview
A production-ready, reusable agency template built with React (Vite), Express, and PostgreSQL. Designed to be quickly customized for any client by replacing placeholder values and configuring environment variables.

## Key Features

### Public Website (with i18n - EN/ES)
- **Home Page** (`/`): Hero section, value props, CTAs - all translatable
- **Services** (`/services`): Dynamic product/service listings from database
- **About** (`/about`): Company information and team details
- **Contact** (`/contact`): Contact form with name, email, phone, message - supports webhook/email notifications

### Admin Dashboard
- **Authentication**: Session-based login (username/password)
- **No Public Signup**: Only admin can create/invite accounts
- **User Roles**: admin, client, viewer - with route protection
- **Product Management** (`/admin/products`): Full CRUD operations
- **Image Upload**: Direct file upload for product images
- **Inquiries** (`/admin/contacts`): View all contact form submissions
- **User Management** (`/admin/users`): Invite users by email, assign roles, remove users
- **Settings** (`/admin/settings`): Configuration checklist (SEO, analytics, email, webhook, branding)
- **Dashboard** (`/admin`): Overview with statistics

### Infrastructure Features
1. **SEO System**: Reusable `<SEOHead>` component with metadata, OpenGraph, Twitter cards
2. **Google Analytics**: Conditional GA loading via `VITE_GA_ID` env variable
3. **Multi-language (i18n)**: English/Spanish with `<LanguageSwitcher>` dropdown, auto-detection
4. **User Roles**: admin/client/viewer with `requireRole()` middleware
5. **Contact Webhooks**: Forward form submissions to Zoho CRM, Zapier, etc. via `CONTACT_WEBHOOK_URL`
6. **Email Notifications**: SMTP-based email on form submission (optional)
7. **Theme System**: Light/dark mode toggle with `<ThemeProvider>` and CSS variables
8. **Admin Checklist**: Settings page showing configuration status

## Tech Stack
- **Frontend**: React 18, Vite, TailwindCSS, Shadcn UI, Framer Motion
- **Backend**: Express.js, Node.js, TypeScript
- **Database**: PostgreSQL (via Drizzle ORM)
- **Auth**: Passport.js with local strategy (session-based)
- **i18n**: i18next + react-i18next + browser language detection
- **SEO**: react-helmet-async
- **File Upload**: Multer

## Default Login Credentials
- **Username**: `admin`
- **Password**: `password123`

## Project Structure
```
├── client/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── public/           # Home, Services, About, Contact
│   │   │   └── admin/            # Dashboard, Products, Inquiries, Users, Settings
│   │   ├── components/
│   │   │   ├── layout/           # PublicLayout
│   │   │   ├── admin/            # AdminLayout
│   │   │   ├── seo/              # SEOHead component
│   │   │   ├── analytics/        # GoogleAnalytics component
│   │   │   ├── i18n/             # LanguageSwitcher component
│   │   │   ├── theme/            # ThemeProvider, ThemeToggle
│   │   │   └── ui/              # Shadcn UI components
│   │   ├── hooks/                # use-auth, use-contacts, use-products, use-users, use-settings, use-upload
│   │   └── lib/                  # queryClient, i18n config
├── server/
│   ├── routes.ts                 # API endpoints with role middleware
│   ├── storage.ts                # Database operations (IStorage interface)
│   └── db.ts                     # Database connection
├── shared/
│   ├── schema.ts                 # Database schema (users, products, contacts, siteSettings)
│   └── routes.ts                 # API contract definitions
└── uploads/                      # Uploaded files directory
```

## Environment Variables

### Required
- `SESSION_SECRET` - Session encryption key
- `DATABASE_URL` - PostgreSQL connection string

### Optional (Features)
- `VITE_GA_ID` - Google Analytics measurement ID (e.g., G-XXXXXXXXXX)
- `CONTACT_WEBHOOK_URL` - Webhook URL for contact form (Zoho CRM, Zapier, etc.)
- `CONTACT_EMAIL` - Email to receive contact notifications
- `SMTP_HOST` - SMTP server host
- `SMTP_PORT` - SMTP server port (default: 587)
- `SMTP_USER` - SMTP username
- `SMTP_PASS` - SMTP password

## API Endpoints

### Authentication
- `POST /api/login` - Login with username/password
- `POST /api/logout` - Logout current user
- `GET /api/user` - Get current user session

### Users (Admin only)
- `GET /api/users` - List all users
- `POST /api/users/invite` - Invite user by email with role
- `DELETE /api/users/:id` - Remove user

### Products
- `GET /api/products` - List all products (public)
- `GET /api/products/:id` - Get single product (public)
- `POST /api/products` - Create product (admin only)
- `PUT /api/products/:id` - Update product (admin only)
- `DELETE /api/products/:id` - Delete product (admin only)

### Contacts
- `POST /api/contacts` - Submit contact form (public, triggers webhook/email)
- `GET /api/contacts` - List all inquiries (admin only)

### Password Reset
- `POST /api/forgot-password` - Request password reset (sends email or returns token if SMTP not configured)
- `POST /api/reset-password` - Reset password with token

### Settings (Admin only)
- `GET /api/settings` - List all settings
- `PUT /api/settings` - Upsert a setting

### Uploads
- `POST /api/uploads` - Upload image file (authenticated)

## Database Schema

### Users
- `id`: Serial primary key
- `username`: Unique text
- `email`: Optional email
- `password`: Hashed password (scrypt)
- `role`: 'admin' | 'client' | 'viewer'

### Products
- `id`, `name`, `description`, `price` (cents), `imageUrl`, `category`, `createdAt`

### Contacts
- `id`, `name`, `email`, `phone` (optional), `message`, `createdAt`

### Site Settings
- `id`, `key` (unique), `value`

### Password Reset Tokens
- `id`, `userId`, `token` (unique), `expiresAt`, `used`

## How to Customize for a New Client
1. Replace brand name "Lumina" in PublicLayout.tsx and AdminLayout.tsx
2. Update translations in `client/src/lib/i18n.ts`
3. Update SEO defaults in `client/src/components/seo/SEOHead.tsx`
4. Set environment variables for analytics, email, and webhooks
5. Update CSS color variables in `client/src/index.css`
6. Replace team photo URL in About.tsx
7. Update contact info in Contact.tsx

## Recent Changes
- **2026-02-24**: Added forgot password flow (request reset via email, set new password) and fixed invite emails to send credentials via SMTP
- **2026-02-24**: Added 8 infrastructure features: SEO, GA, i18n, user roles, contact webhook/email, theme system, admin settings, user management

## Notes
- Prices stored in cents (divide by 100 for display)
- Image uploads stored in `/uploads` directory
- Session secret defaults to placeholder - set SESSION_SECRET in production
- Seeded with 3 example products and admin user on first run
- Public signup disabled by design - admin invites users
