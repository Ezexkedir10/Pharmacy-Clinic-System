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
2. **Navigate to** the dashboard at `/`
3. **Add patients** via "New Patient" button
4. **Add medicines** via "Add Medicine" button
5. **Create appointments** and invoices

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

## Localization Notes

The system is designed for Ethiopian context:
- Phone numbers: `+251...` format supported
- Currency: ETB (Ethiopian Birr)
- Dates: Gregorian format (can be extended to Ethiopian calendar)
- Region/City: Fields for Ethiopian provinces

## Deployment

### Vercel Deployment

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Connect to Vercel**
   - Go to [vercel.com/new](https://vercel.com/new)
   - Import this repository
   - Add environment variables:
     - `DATABASE_URL` (from Neon)
     - `BETTER_AUTH_SECRET` (generate new for production)
     - `BETTER_AUTH_URL` (your Vercel domain)

3. **Deploy**
   - Vercel will automatically deploy on git push

### Database Backup

- Neon provides automatic backups
- Configure retention policies in Neon dashboard
- Export data regularly for archival

## Troubleshooting

### "Unauthorized" error
- Check that you're logged in: navigate to `/` and should redirect to `/sign-in`
- Verify `BETTER_AUTH_SECRET` is set correctly
- Clear cookies and try logging in again

### Database errors
- Verify `DATABASE_URL` is correct
- Check Neon connection is active
- Ensure database schema is created (see Installation)

### Missing components
- Run `pnpm dlx shadcn@latest info` to check installed components
- Install missing components: `pnpm dlx shadcn@latest add <component>`

## Contributing

This is a v0-generated application. To make modifications:

1. Edit files in the project
2. Save changes
3. Browser preview will auto-refresh

## License

Generated by v0.app - Vercel's AI-powered design-to-code tool

## Support

For issues with v0 projects, visit [vercel.com/help](https://vercel.com/help)

## Next Steps

1. **Add more users** with different roles
2. **Customize** the dashboard for each role
3. **Add reports** and data export features
4. **Implement** SMS notifications for appointments
5. **Create mobile** app using React Native
