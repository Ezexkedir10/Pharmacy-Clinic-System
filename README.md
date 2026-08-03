# Pharmacy & Clinic Management System

A comprehensive full-stack application for managing pharmacy and clinic operations with patient records, medicine inventory, appointments, prescriptions, and billing.

## Features

- **Patient Management**: Register and manage patient records with contact information and medical history
- **Medicine Inventory**: Track medicines with stock levels, expiry dates, and reorder alerts
- **Appointments**: Schedule and manage patient appointments
- **Prescriptions**: Create and track prescriptions for patients
- **Invoicing & Billing**: Generate invoices and track payments
- **Dashboard**: Real-time overview of key metrics and alerts
- **Authentication**: Secure email and password-based authentication
- **Role-Based Access**: Support for different user roles (Admin, Doctor, Pharmacist, Receptionist, Accountant)

## Tech Stack

- **Frontend**: Next.js 16 (React 19) with TypeScript
- **Backend**: Next.js API Routes and Server Actions
- **Database**: Neon PostgreSQL with Drizzle ORM
- **Authentication**: Better Auth with email + password
   - Email verification required before sign-in
   - Password reset flow with single-use links
   - Device logout and logout-all controls in security settings
   - Note: Updated trusted origins for local development (localhost and 127.0.0.1)
- **UI Components**: shadcn/ui with Tailwind CSS
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+ with pnpm
- Neon PostgreSQL database
- GitHub account (optional, for version control)

### Installation

1. **Clone or download the project**
   ```bash
   git clone <repository-url>
   cd pharmacy-management
   pnpm install
   ```

2. **Set up environment variables**
   Create a `.env.local` file:
   ```env
   DATABASE_URL=postgresql://[user]:[password]@[host]/[database]
   BETTER_AUTH_SECRET=<generate-with-openssl-rand-base64-32>
   BETTER_AUTH_URL=http://localhost:3000
   AUTH_EMAIL_FROM=no-reply@yourdomain.com
   RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxx
   ```

3. **Initialize the database**
   The database schema is already created. To verify or make changes, use the Neon dashboard or SQL client.

4. **Run the development server**
   ```bash
   pnpm dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

### Creating Test Data

1. **Sign up** a new account at `/sign-up`
2. **Verify the email address**
   - If a real email provider is configured, use the message sent to the inbox.
   - In local development without email delivery configured, open `/dev/auth-previews`.
3. **Sign in** at `/sign-in`
4. **Navigate to** the dashboard at `/`
5. **Add patients** via "New Patient" button
6. **Add medicines** via "Add Medicine" button
7. **Create appointments** and invoices

## Project Structure

```
/app
  /patients        - Patient management pages
  /medicines       - Medicine inventory pages
  /appointments    - Appointment management pages
  /invoices        - Invoice management pages
  /api/auth        - Authentication endpoints
  page.tsx         - Main dashboard

/lib
  auth.ts          - Better Auth configuration
  auth-client.ts   - Client-side auth helpers
  /db
    index.ts       - Drizzle ORM setup
    schema.ts      - Database schema

/components
  auth-form.tsx    - Sign-in/sign-up form
  /ui              - shadcn UI components

/app/actions
  pharmacy.ts      - Server actions for data management
```

## Database Schema

### Core Tables

- **user**: Authentication users with roles
- **session**: User sessions
- **account**: Authentication accounts
- **verification**: Email verification tokens

### Application Tables

- **patients**: Patient records
- **appointments**: Appointment scheduling
- **medicines**: Medicine inventory
- **prescriptions**: Prescription records
- **invoices**: Invoice records
- **invoice_items**: Invoice line items

## API Routes / Server Actions

All database operations use Server Actions in `/app/actions/pharmacy.ts`:

- `getPatients()` - Fetch all patients
- `createPatient(data)` - Add new patient
- `updatePatient(id, data)` - Update patient
- `deletePatient(id)` - Delete patient
- `getMedicines()` - Fetch all medicines
- `createMedicine(data)` - Add new medicine
- `getLowStockMedicines()` - Get medicines below reorder level
- `getExpiredMedicines()` - Get expired medicines
- `getAppointments()` - Fetch all appointments
- `createAppointment(data)` - Schedule appointment
- `getPrescriptions()` - Fetch all prescriptions
- `createPrescription(data)` - Create prescription
- `getInvoices()` - Fetch all invoices
- `createInvoice(data)` - Create invoice
- `getDashboardStats()` - Get dashboard statistics

## Features by Phase

### Phase 1: Project & Database ✅
- Database schema setup
- Better Auth configuration
- Environment variables

### Phase 2: Backend API ✅
- Server actions for all entities
- CRUD operations
- Dashboard statistics

### Phase 3: Frontend Pages ✅
- Patient management UI
- Medicine inventory UI
- Appointments UI
- Invoices UI
- Dashboard overview

### Phase 4: Role-Based Features 🔄
- Admin dashboard
- Role-specific menus
- Permission checks
- User management

### Phase 5: Pharmacy Features & Localization
- Ethiopian phone number validation
- ETB currency formatting
- Expiry date alerts
- Low stock alerts
- Reports generation

### Phase 6: Deployment
- Vercel deployment
- Environment setup
- Database backups
- Monitoring

## Security

- ✅ Password hashing with Better Auth
- ✅ Session-based authentication
- ✅ Server actions for data mutations
- ✅ User-scoped data queries
- ✅ CSRF protection
- ✅ Secure cookies (dev: sameSite=none for iframe)


