# BillScan — AI Bill & Quotation Extraction Platform

BillScan is an enterprise-grade document extraction platform built for automotive workshops, industrial supply chains, and spare parts dealerships. It converts photographs of handwritten or printed bills, garage job cards, and scanned PDF invoices into structured tabular database records using Vision AI (Google Gemini 3.8 Flash) with fallback mock extraction and side-by-side verification.

---

## Key Features

1. **Dashboard (`/dashboard`)**:
   - Live greeting with current date & status summary
   - 5 key metric cards: Total Files, Processed, In-Queue, Failed, Month Extracted Volume
   - Interactive 30-day upload and extraction volume chart powered by Recharts
   - Recent uploads table with status indicators and quick-open affordances

2. **Upload & Batch Ingestion (`/upload`)**:
   - Drag-and-drop zone with instant mobile camera capture support (`capture="environment"`)
   - Multi-file batch queue with per-file progress animations
   - Seamless status transitions: *Uploading* → *Processing (Vision AI)* → *Completed*
   - Direct "View Result" links once extraction succeeds

3. **Side-by-Side Extracted Data Viewer (`/files/:id`)**:
   - **Left Column**: Multi-format document viewer (Zoom in/out, 90° rotation, reset, full-screen mode, and native PDF viewer)
   - **Right Column**: Formatted extracted bill view:
     - Vendor metadata: Business name, contact numbers, bill number, bill date
     - Customer metadata: Customer name, vehicle registration no., vehicle model, odometer KM reading, mobile number
     - Line items table: Sr. No., Particulars, Rate, Quantity, Amount with tabular numbers
     - Financial totals: Sub-total, Extra/Labor charges, Grand Total, and Amount in words
     - Leftover unstructured notes & remarks
   - **Confidence Highlighting**: Fields extracted with low confidence are highlighted in amber for operator review
   - **In-Place Editing**: Edit any field, add/remove line items with automatic total recalculation, and save back to the database
   - **Export Options**: 1-click export to CSV, JSON, or formatted print invoice

4. **Document Repository & Filter (`/files`)**:
   - Table and Grid layout switcher
   - Instant search across vendor names, bill numbers, vehicle numbers, and customer names
   - Status filters (All, Completed, Processing, Failed) and date range filtering
   - Sort by newest, oldest, highest/lowest amount, and vendor name
   - Comprehensive pagination controls

5. **Settings & System Health (`/settings`)**:
   - Model switcher between Gemini 3.8 Flash Vision AI and realistic offline mock provider
   - Slider to customize confidence alert threshold (default 88%)
   - Database connection status and storage inspection

---

## Tech Stack & Architecture

- **Frontend**: React 19, TypeScript, Tailwind CSS, TanStack Query v5, React Hook Form + Zod, Recharts, Lucide Icons, Motion
- **Backend**: Express + Next.js App Router route handlers, Sequelize ORM singleton, Multer, JWT authentication with httpOnly cookie
- **AI / OCR Engine**: `@google/genai` TypeScript SDK (Gemini 3.8 Flash with structured JSON schema)
- **Database**: MySQL via Sequelize ORM with migrations, seeders, and `.sequelizerc`

---

## Setup & Local Development

### 1. Installation

```bash
git clone <repo-url>
cd billscan
npm install
```

### 2. Environment Configuration

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Configure your environment variables:

```ini
# Gemini API Key (injected automatically in Google AI Studio)
GEMINI_API_KEY="your-gemini-api-key"

# Database connection string (MySQL)
DATABASE_URL="mysql://root:password@127.0.0.1:3306/billscan_db"

# JWT Secret for authentication
JWT_SECRET="billscan_jwt_secret_key_change_in_production_2026"

# File storage folder
UPLOAD_DIR="./uploads"

# Extraction Engine ("gemini" or "mock")
EXTRACTION_PROVIDER="gemini"
```

### 3. Database Migration & Seeding (Sequelize-CLI)

Run database migrations to initialize tables:

```bash
# Run migrations
npx sequelize-cli db:migrate

# Seed demo data (includes sample bill: S. Salunke Motors, Tata Harrier #1761)
npx sequelize-cli db:seed:all

# (Optional) Undo migrations or seeds
npx sequelize-cli db:seed:undo:all
npx sequelize-cli db:migrate:undo:all
```

### 4. Running the Development Server

Start the full-stack dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Production Deployment with PM2

### 1. Build the Frontend

```bash
npm run build
```

### 2. Start with PM2

Install PM2 globally if not already installed:

```bash
npm install -g pm2
```

Start the application with PM2:

```bash
# Start cluster or single instance
pm2 start server.ts --name "billscan-app" --interpreter tsx --env NODE_ENV=production

# Save process list for server reboot
pm2 save
pm2 startup
```

### 3. Monitor Process

```bash
pm2 status
pm2 logs billscan-app
```

---

## Default Sample Bill Data

For offline testing, the system comes pre-configured with realistic sample bills:
- **Vendor**: S. Salunke Motors (MIDC Bhosari, Pune)
- **Bill Number**: 1761
- **Customer**: Sandeep Sheth Ranger
- **Vehicle**: Tata Harrier XZ+ (`MH14 KC 9936`)
- **Odometer**: 42,850 km
- **Items**:
  1. Dicky Denting — Rate ₹1,800 × 1 = ₹1,800
  2. Dicky Painting (DuPont Clear Coat) — Rate ₹2,000 × 1 = ₹2,000
  3. Wheel Hub Cap OEM — Rate ₹293 × 1 = ₹293
- **Grand Total**: ₹4,093.00
