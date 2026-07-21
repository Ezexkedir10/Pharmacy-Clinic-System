-- Run this against your PostgreSQL database before using the app.
-- The quoted camelCase column names match the Drizzle schema used by the app.

CREATE TABLE IF NOT EXISTS "user" (
  "id" text PRIMARY KEY,
  "email" text NOT NULL UNIQUE,
  "emailVerified" boolean NOT NULL DEFAULT false,
  "name" text,
  "image" text,
  "role" text NOT NULL DEFAULT 'user',
  "createdAt" timestamp NOT NULL DEFAULT now(),
  "updatedAt" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "session" (
  "id" text PRIMARY KEY,
  "userId" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "token" text NOT NULL UNIQUE,
  "ipAddress" text,
  "userAgent" text,
  "expiresAt" timestamp NOT NULL,
  "createdAt" timestamp NOT NULL DEFAULT now(),
  "updatedAt" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "account" (
  "id" text PRIMARY KEY,
  "userId" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
  "accountId" text NOT NULL,
  "providerId" text NOT NULL,
  "accessToken" text,
  "refreshToken" text,
  "idToken" text,
  "expiresAt" timestamp,
  "password" text,
  "createdAt" timestamp NOT NULL DEFAULT now(),
  "updatedAt" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "verification" (
  "id" text PRIMARY KEY,
  "identifier" text NOT NULL,
  "value" text NOT NULL,
  "expiresAt" timestamp NOT NULL,
  "createdAt" timestamp DEFAULT now(),
  "updatedAt" timestamp DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "patients" (
  "id" text PRIMARY KEY,
  "userId" text NOT NULL,
  "firstName" text NOT NULL,
  "lastName" text NOT NULL,
  "dateOfBirth" date,
  "gender" text,
  "phoneNumber" text NOT NULL,
  "email" text,
  "address" text,
  "city" text,
  "region" text,
  "createdAt" timestamp NOT NULL DEFAULT now(),
  "updatedAt" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "appointments" (
  "id" text PRIMARY KEY,
  "userId" text NOT NULL,
  "patientId" text NOT NULL,
  "appointmentDate" timestamp NOT NULL,
  "status" text NOT NULL DEFAULT 'scheduled',
  "notes" text,
  "createdAt" timestamp NOT NULL DEFAULT now(),
  "updatedAt" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "medicines" (
  "id" text PRIMARY KEY,
  "userId" text NOT NULL,
  "name" text NOT NULL,
  "genericName" text,
  "dosage" text,
  "strength" text,
  "manufacturer" text,
  "batchNumber" text,
  "expiryDate" date,
  "quantity" integer NOT NULL DEFAULT 0,
  "reorderLevel" integer NOT NULL DEFAULT 10,
  "unitPrice" numeric(10, 2) NOT NULL,
  "category" text,
  "createdAt" timestamp NOT NULL DEFAULT now(),
  "updatedAt" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "prescriptions" (
  "id" text PRIMARY KEY,
  "userId" text NOT NULL,
  "patientId" text NOT NULL,
  "medicineId" text NOT NULL,
  "dosage" text NOT NULL,
  "frequency" text NOT NULL,
  "duration" text NOT NULL,
  "quantity" integer NOT NULL,
  "prescribedDate" timestamp NOT NULL DEFAULT now(),
  "status" text NOT NULL DEFAULT 'active',
  "notes" text,
  "createdAt" timestamp NOT NULL DEFAULT now(),
  "updatedAt" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "invoices" (
  "id" text PRIMARY KEY,
  "userId" text NOT NULL,
  "patientId" text NOT NULL,
  "invoiceNumber" text NOT NULL UNIQUE,
  "invoiceDate" timestamp NOT NULL DEFAULT now(),
  "dueDate" date,
  "subtotal" numeric(10, 2) NOT NULL,
  "tax" numeric(10, 2) NOT NULL DEFAULT 0,
  "total" numeric(10, 2) NOT NULL,
  "status" text NOT NULL DEFAULT 'pending',
  "paymentMethod" text,
  "notes" text,
  "createdAt" timestamp NOT NULL DEFAULT now(),
  "updatedAt" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "invoice_items" (
  "id" text PRIMARY KEY,
  "userId" text NOT NULL,
  "invoiceId" text NOT NULL,
  "medicineId" text NOT NULL,
  "quantity" integer NOT NULL,
  "unitPrice" numeric(10, 2) NOT NULL,
  "total" numeric(10, 2) NOT NULL,
  "createdAt" timestamp NOT NULL DEFAULT now()
);
