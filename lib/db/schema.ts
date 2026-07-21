import {
  text,
  timestamp,
  pgTable,
  date,
  integer,
  decimal,
  boolean,
} from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

// Better Auth tables
// Note: PostgreSQL lowercases unquoted identifiers. If you create tables
// without quotes, column names will be lowercase (emailverified). Better
// Auth expects camelCase column names; ensure DB column names match.
export const user = pgTable('user', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  name: text('name'),
  image: text('image'),
  role: text('role').notNull().default('user'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  token: text('token').notNull().unique(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  expiresAt: timestamp('expiresAt'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

// Pharmacy tables
export const patients = pgTable('patients', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  firstName: text('firstName').notNull(),
  lastName: text('lastName').notNull(),
  dateOfBirth: date('dateOfBirth'),
  gender: text('gender'),
  phoneNumber: text('phoneNumber').notNull(),
  email: text('email'),
  address: text('address'),
  city: text('city'),
  region: text('region'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const appointments = pgTable('appointments', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  patientId: text('patientId').notNull(),
  appointmentDate: timestamp('appointmentDate').notNull(),
  status: text('status').notNull().default('scheduled'),
  notes: text('notes'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const medicines = pgTable('medicines', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  name: text('name').notNull(),
  genericName: text('genericName'),
  dosage: text('dosage'),
  strength: text('strength'),
  manufacturer: text('manufacturer'),
  batchNumber: text('batchNumber'),
  expiryDate: date('expiryDate'),
  quantity: integer('quantity').notNull().default(0),
  reorderLevel: integer('reorderLevel').notNull().default(10),
  unitPrice: decimal('unitPrice', { precision: 10, scale: 2 }).notNull(),
  category: text('category'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const prescriptions = pgTable('prescriptions', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  patientId: text('patientId').notNull(),
  medicineId: text('medicineId').notNull(),
  dosage: text('dosage').notNull(),
  frequency: text('frequency').notNull(),
  duration: text('duration').notNull(),
  quantity: integer('quantity').notNull(),
  prescribedDate: timestamp('prescribedDate').notNull().defaultNow(),
  status: text('status').notNull().default('active'),
  notes: text('notes'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const invoices = pgTable('invoices', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  patientId: text('patientId').notNull(),
  invoiceNumber: text('invoiceNumber').notNull().unique(),
  invoiceDate: timestamp('invoiceDate').notNull().defaultNow(),
  dueDate: date('dueDate'),
  subtotal: decimal('subtotal', { precision: 10, scale: 2 }).notNull(),
  tax: decimal('tax', { precision: 10, scale: 2 }).notNull().default('0'),
  total: decimal('total', { precision: 10, scale: 2 }).notNull(),
  status: text('status').notNull().default('pending'),
  paymentMethod: text('paymentMethod'),
  notes: text('notes'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const invoiceItems = pgTable('invoice_items', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  invoiceId: text('invoiceId').notNull(),
  medicineId: text('medicineId').notNull(),
  quantity: integer('quantity').notNull(),
  unitPrice: decimal('unitPrice', { precision: 10, scale: 2 }).notNull(),
  total: decimal('total', { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

// Relations
export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
  patients: many(patients),
  appointments: many(appointments),
  medicines: many(medicines),
  prescriptions: many(prescriptions),
  invoices: many(invoices),
  invoiceItems: many(invoiceItems),
}))

export const patientsRelations = relations(patients, ({ many }) => ({
  appointments: many(appointments),
  prescriptions: many(prescriptions),
  invoices: many(invoices),
}))

export const appointmentsRelations = relations(appointments, ({ one }) => ({
  patient: one(patients, {
    fields: [appointments.patientId],
    references: [patients.id],
  }),
}))

export const medicinesRelations = relations(medicines, ({ many }) => ({
  prescriptions: many(prescriptions),
  invoiceItems: many(invoiceItems),
}))

export const prescriptionsRelations = relations(prescriptions, ({ one }) => ({
  medicine: one(medicines, {
    fields: [prescriptions.medicineId],
    references: [medicines.id],
  }),
  patient: one(patients, {
    fields: [prescriptions.patientId],
    references: [patients.id],
  }),
}))

export const invoicesRelations = relations(invoices, ({ many, one }) => ({
  items: many(invoiceItems),
  patient: one(patients, {
    fields: [invoices.patientId],
    references: [patients.id],
  }),
}))

export const invoiceItemsRelations = relations(invoiceItems, ({ one }) => ({
  invoice: one(invoices, {
    fields: [invoiceItems.invoiceId],
    references: [invoices.id],
  }),
  medicine: one(medicines, {
    fields: [invoiceItems.medicineId],
    references: [medicines.id],
  }),
}))
