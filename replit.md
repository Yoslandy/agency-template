# Professional Agency Template

## Overview
A modern, full-stack agency template built with React (Vite), Express, and PostgreSQL. Features a professional public website and a secure admin dashboard for content management.

## Key Features

### Public Website
- **Home Page** (`/`): Hero section, featured services, testimonials, and call-to-action
- **Services** (`/services`): Dynamic product/service listings from database
- **About** (`/about`): Company information and team details
- **Contact** (`/contact`): Contact form that saves inquiries to database

### Admin Dashboard
- **Authentication**: Session-based login (username/password)
- **No Public Signup**: Only admin can create accounts (as requested)
- **User Roles**: Admin role system implemented
- **Product Management** (`/admin/products`): Full CRUD operations for services/products
- **Image Upload**: Direct file upload capability for product images
- **Inquiries** (`/admin/contacts`): View all contact form submissions
- **Dashboard** (`/admin`): Overview with statistics

## Tech Stack
- **Frontend**: React 18, Vite, TailwindCSS, Shadcn UI, Framer Motion
- **Backend**: Express.js, Node.js, TypeScript
- **Database**: PostgreSQL (via Drizzle ORM)
- **Auth**: Passport.js with local strategy (session-based)
- **File Upload**: Multer

## Default Login Credentials
- **Username**: `admin`
- **Password**: `password123`

⚠️ **Change this password immediately in production!**

## Project Structure
```
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── pages/         # Route pages (public & admin)
│   │   ├── components/    # Reusable UI components
│   │   └── hooks/         # Custom React hooks
├── server/                # Backend Express server
│   ├── routes.ts         # API endpoints
│   ├── storage.ts        # Database operations
│   └── db.ts             # Database connection
├── shared/               # Shared types & schemas
│   ├── schema.ts         # Database schema & types
│   └── routes.ts         # API contract definitions
└── uploads/              # Uploaded files directory
```

## API Endpoints

### Authentication
- `POST /api/login` - Login with username/password
- `POST /api/logout` - Logout current user
- `GET /api/user` - Get current user session

### Products
- `GET /api/products` - List all products (public)
- `GET /api/products/:id` - Get single product (public)
- `POST /api/products` - Create product (admin only)
- `PUT /api/products/:id` - Update product (admin only)
- `DELETE /api/products/:id` - Delete product (admin only)

### Contacts
- `POST /api/contacts` - Submit contact form (public)
- `GET /api/contacts` - List all inquiries (admin only)

### Uploads
- `POST /api/uploads` - Upload image file (admin only)

## Database Schema

### Users
- `id`: Serial primary key
- `username`: Unique text
- `password`: Hashed password
- `role`: User role (admin/user)

### Products
- `id`: Serial primary key
- `name`: Product name
- `description`: Product description
- `price`: Price in cents (integer)
- `imageUrl`: Optional image URL
- `category`: Product category
- `createdAt`: Timestamp

### Contacts
- `id`: Serial primary key
- `name`: Contact name
- `email`: Contact email
- `message`: Message content
- `createdAt`: Timestamp

## Design Features
- **Modern SaaS UI**: Clean, professional design with subtle animations
- **Fully Responsive**: Mobile-first approach, works on all screen sizes
- **Dark Mode Ready**: Theme system configured (can be enabled)
- **Glassmorphism Effects**: Modern UI with backdrop blur effects
- **Smooth Animations**: Framer Motion for page transitions and interactions

## Security Notes
1. **No Public Signup**: Public registration is disabled by design
2. **Session-based Auth**: Secure cookie-based sessions
3. **Password Hashing**: Using Node's scrypt for secure password storage
4. **Role-based Access**: Admin-only endpoints protected
5. **Session Secret**: Stored in SESSION_SECRET environment variable

## Development Commands
- `npm run dev` - Start development server
- `npm run db:push` - Push schema changes to database
- `npm run build` - Build for production

## Recent Changes
- **2026-02-24**: Initial template created with full authentication and CRUD features

## Notes
- Prices stored in cents (divide by 100 for display)
- Image uploads stored in `/uploads` directory and served statically
- Session secret defaults to a placeholder - set SESSION_SECRET in production
- Seeded with 3 example products on first run