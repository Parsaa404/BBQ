# Sizzling Street BBQ QR-Code Digital Menu System

This project is a modern, high-performance, mobile-first QR-code digital menu system designed for street BBQ businesses. It allows outdoor dining customers to scan a QR code and immediately browse beautiful menus, food descriptions, and live availability statuses under weak cellular connections. It also provides a sleek admin panel for owners to manage items, categories, pricing, and upload images.

---

## 🛠️ Tech Stack

* **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Lucide React
* **Backend**: NestJS 11 (TypeScript, Passport, JWT authentication, Multer local file engine)
* **Database**: PostgreSQL
* **ORM**: Prisma 5.22.0

---

## 📁 Project Structure

```
BBQ/
├── apps/
│   ├── backend/            # NestJS API Server
│   │   ├── prisma/         # Prisma Schema & Database Seeding
│   │   ├── src/            # NestJS Application Modules
│   │   └── uploads/        # Local disk storage for uploaded food images
│   └── frontend/           # Next.js Frontend Client (App Router)
│       ├── src/
│       │   ├── app/        # Pages, Layouts, and Styling
│       │   ├── components/ # Reusable UI Components (MenuCard, Uploader, etc.)
│       │   └── services/   # Client API client integrations
├── docker-compose.yml      # Multi-container orchestration (DB, API, Client)
└── README.md               # Quickstart and setup guide
```

---

## 🚀 Quickstart Guide

You can run this application either using **Docker Compose** (recommended for a single-command setup) or **locally in development mode**.

### Option A: Run Everything via Docker Compose (Recommended)

Make sure you have Docker and Docker Compose installed, then run the following in the root folder:

```bash
# Build and spin up all containers (Database, NestJS API, Next.js Client)
docker-compose up -d --build
```

The system will automatically configure:
1. **PostgreSQL** on port `5432`
2. **NestJS API** on port `5000` (including seeding seed script)
3. **Next.js Website** on port `3000`

*To seed the Docker database on first run, enter the backend container and execute:*
```bash
docker exec -it bbq_backend npx prisma db push
docker exec -it bbq_backend npx prisma db seed
```

---

### Option B: Run Locally for Development

#### Prerequisites
- Node.js (v18+)
- PostgreSQL running locally (e.g. database name: `bbq_menu`)

#### 1. Setup the Backend API
Navigate to the backend directory:
```bash
cd apps/backend
```

Create and configure the environment variables:
```bash
cp .env.example .env
```
*Make sure your `.env` contains the correct `DATABASE_URL` matching your local PostgreSQL credentials.*

Install packages, migrate the database schema, and seed default data:
```bash
npm install
npx prisma db push
npx prisma db seed
```

Start the API in watch development mode:
```bash
npm run start:dev
```
The NestJS API will boot up on `http://localhost:5000`.

#### Default Seed Credentials:
- **Admin Email**: `admin@bbqmenu.com`
- **Admin Password**: `AdminPassword123!`
*(The owner can modify pricing, items, and categories instantly upon logging in)*

---

#### 2. Setup the Next.js Frontend
Open a new terminal window and navigate to the frontend directory:
```bash
cd apps/frontend
```

Create the environment file:
```bash
# Verify it points to http://localhost:5000
echo NEXT_PUBLIC_API_URL="http://localhost:5000" > .env.local
```

Install packages and run the Next.js server:
```bash
npm install
npm run dev
```
The client dashboard and menu will start on `http://localhost:3000`.

---

## 🧑‍💻 Portals & Features

### 1. Live BBQ Customer Menu
- **URL**: `http://localhost:3000/`
- **Features**: Highly optimized mobile viewports, sticky category tabs locking on scroll, live search bar, "Available" and "Sold Out" state overlays, vibrant dark premium flame theme.

### 2. Admin Control Dashboard
- **URL**: `http://localhost:3000/admin`
- **Credentials**: `admin@bbqmenu.com` / `AdminPassword123!`
- **Features**: Secure JWT authorization, add/edit/delete menu items, live toggle switches to mark dishes "Available/Sold Out" instantly, search and filters, image file drop uploader with preview, inline category editing, safe double-check delete confirmation modals.

---

## 🌐 API Endpoint Highlights

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| **POST** | `/auth/login` | Admin sign-in (returns JWT) | No |
| **GET** | `/auth/me` | Retrieve authorized user profile | **Yes (Bearer)** |
| **GET** | `/categories` | Fetch all menu categories | No |
| **POST** | `/categories` | Create new category | **Yes (Bearer)** |
| **PATCH** | `/categories/:id` | Update category details | **Yes (Bearer)** |
| **DELETE** | `/categories/:id` | Cascading delete category | **Yes (Bearer)** |
| **GET** | `/menu-items` | Get all food items (supports queries) | No |
| **POST** | `/menu-items` | Create a new menu item | **Yes (Bearer)** |
| **PATCH** | `/menu-items/:id` | Edit menu item data | **Yes (Bearer)** |
| **DELETE** | `/menu-items/:id` | Permanently delete menu item | **Yes (Bearer)** |
| **POST** | `/uploads` | Single image file upload | **Yes (Bearer)** |

---

## ☁️ Future Scale: Migrating to S3 / Cloudflare R2
Image uploads are currently saved to the local disk and served statically via NestJS (`apps/backend/uploads/`). To scale the menu SaaS:
1. Update `UploadsService` in `apps/backend/src/uploads/uploads.service.ts` to use `@aws-sdk/client-s3`.
2. Keep the return value format unchanged: returning `{ url: "https://your-bucket.r2.dev/filename.png" }`.
3. The frontend `MenuCard` and administrative forms will automatically handle the URL dynamically without requiring frontend adjustments.
