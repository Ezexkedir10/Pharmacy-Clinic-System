'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import {
  patients,
  appointments,
  medicines,
  prescriptions,
  invoices,
  invoiceItems,
} from '@/lib/db/schema'
import { and, desc, eq, gte, lt } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { v4 as uuidv4 } from 'uuid'

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

// Patient Actions
export async function getPatients() {
  try {
    const userId = await getUserId()
    return db
      .select()
      .from(patients)
      .where(eq(patients.userId, userId))
      .orderBy(desc(patients.createdAt))
  } catch (err) {
    console.error('[v0] getPatients error:', err)
    throw err
  }
}

export async function createPatient(data: {
  firstName: string
  lastName: string
  phoneNumber: string
  dateOfBirth?: string
  gender?: string
  email?: string
  address?: string
  city?: string
  region?: string
}) {
  const userId = await getUserId()
  const id = uuidv4()

  await db.insert(patients).values({
    id,
    userId,
    firstName: data.firstName,
    lastName: data.lastName,
    phoneNumber: data.phoneNumber,
    dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : null,
    gender: data.gender,
    email: data.email,
    address: data.address,
    city: data.city,
    region: data.region,
  })

  revalidatePath('/patients')
  return { id }
}

export async function updatePatient(
  id: string,
  data: Partial<typeof patients.$inferInsert>
) {
  const userId = await getUserId()

  await db
    .update(patients)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(patients.id, id), eq(patients.userId, userId)))

  revalidatePath('/patients')
}

export async function deletePatient(id: string) {
  const userId = await getUserId()

  await db
    .delete(patients)
    .where(and(eq(patients.id, id), eq(patients.userId, userId)))

  revalidatePath('/patients')
}

// Medicine Actions
export async function getMedicines() {
  const userId = await getUserId()
  return db
    .select()
    .from(medicines)
    .where(eq(medicines.userId, userId))
    .orderBy(desc(medicines.createdAt))
}

export async function getLowStockMedicines() {
  const userId = await getUserId()
  return db
    .select()
    .from(medicines)
    .where(
      and(
        eq(medicines.userId, userId),
        lt(medicines.quantity, medicines.reorderLevel)
      )
    )
}

export async function getExpiredMedicines() {
  const userId = await getUserId()
  const today = new Date()
  return db
    .select()
    .from(medicines)
    .where(
      and(
        eq(medicines.userId, userId),
        lt(medicines.expiryDate, today.toISOString().split('T')[0])
      )
    )
}

export async function createMedicine(data: typeof medicines.$inferInsert) {
  const userId = await getUserId()
  const id = uuidv4()

  await db.insert(medicines).values({
    ...data,
    id,
    userId,
  })

  revalidatePath('/medicines')
  return { id }
}

export async function updateMedicine(
  id: string,
  data: Partial<typeof medicines.$inferInsert>
) {
  const userId = await getUserId()

  await db
    .update(medicines)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(medicines.id, id), eq(medicines.userId, userId)))

  revalidatePath('/medicines')
}

export async function deleteMedicine(id: string) {
  const userId = await getUserId()

  await db
    .delete(medicines)
    .where(and(eq(medicines.id, id), eq(medicines.userId, userId)))

  revalidatePath('/medicines')
}

// Appointment Actions
export async function getAppointments() {
  const userId = await getUserId()
  return db
    .select()
    .from(appointments)
    .where(eq(appointments.userId, userId))
    .orderBy(desc(appointments.appointmentDate))
}

export async function createAppointment(data: {
  patientId: string
  appointmentDate: string
  notes?: string
}) {
  const userId = await getUserId()
  const id = uuidv4()

  await db.insert(appointments).values({
    id,
    userId,
    patientId: data.patientId,
    appointmentDate: new Date(data.appointmentDate),
    notes: data.notes,
    status: 'scheduled',
  })

  revalidatePath('/appointments')
  return { id }
}

export async function updateAppointmentStatus(id: string, status: string) {
  const userId = await getUserId()

  await db
    .update(appointments)
    .set({ status, updatedAt: new Date() })
    .where(and(eq(appointments.id, id), eq(appointments.userId, userId)))

  revalidatePath('/appointments')
}

// Prescription Actions
export async function getPrescriptions() {
  const userId = await getUserId()
  return db
    .select()
    .from(prescriptions)
    .where(eq(prescriptions.userId, userId))
    .orderBy(desc(prescriptions.prescribedDate))
}

export async function createPrescription(data: {
  patientId: string
  medicineId: string
  dosage: string
  frequency: string
  duration: string
  quantity: number
  notes?: string
}) {
  const userId = await getUserId()
  const id = uuidv4()

  await db.insert(prescriptions).values({
    id,
    userId,
    patientId: data.patientId,
    medicineId: data.medicineId,
    dosage: data.dosage,
    frequency: data.frequency,
    duration: data.duration,
    quantity: data.quantity,
    notes: data.notes,
    status: 'active',
  })

  revalidatePath('/prescriptions')
  return { id }
}

// Invoice Actions
export async function getInvoices() {
  const userId = await getUserId()
  return db
    .select()
    .from(invoices)
    .where(eq(invoices.userId, userId))
    .orderBy(desc(invoices.invoiceDate))
}

export async function createInvoice(data: {
  patientId: string
  items: Array<{
    medicineId: string
    quantity: number
    unitPrice: string
  }>
  subtotal: string
  tax: string
  total: string
  paymentMethod?: string
  notes?: string
}) {
  const userId = await getUserId()
  const invoiceId = uuidv4()
  const invoiceNumber = `INV-${Date.now()}`

  // Create invoice
  await db.insert(invoices).values({
    id: invoiceId,
    userId,
    patientId: data.patientId,
    invoiceNumber,
    subtotal: data.subtotal,
    tax: data.tax,
    total: data.total,
    paymentMethod: data.paymentMethod,
    notes: data.notes,
    status: 'pending',
  })

  // Create invoice items
  for (const item of data.items) {
    await db.insert(invoiceItems).values({
      id: uuidv4(),
      userId,
      invoiceId,
      medicineId: item.medicineId,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      total: (
        parseFloat(item.unitPrice) * item.quantity
      ).toFixed(2),
    })
  }

  revalidatePath('/invoices')
  return { invoiceId, invoiceNumber }
}

export async function updateInvoiceStatus(id: string, status: string) {
  const userId = await getUserId()

  await db
    .update(invoices)
    .set({ status, updatedAt: new Date() })
    .where(and(eq(invoices.id, id), eq(invoices.userId, userId)))

  revalidatePath('/invoices')
}

// Dashboard Stats
export async function getDashboardStats() {
  const userId = await getUserId()

  const totalPatients = await db
    .select()
    .from(patients)
    .where(eq(patients.userId, userId))

  const totalMedicines = await db
    .select()
    .from(medicines)
    .where(eq(medicines.userId, userId))

  const lowStockMedicines = await db
    .select()
    .from(medicines)
    .where(
      and(
        eq(medicines.userId, userId),
        lt(medicines.quantity, medicines.reorderLevel)
      )
    )

  const pendingInvoices = await db
    .select()
    .from(invoices)
    .where(
      and(
        eq(invoices.userId, userId),
        eq(invoices.status, 'pending')
      )
    )

  return {
    totalPatients: totalPatients.length,
    totalMedicines: totalMedicines.length,
    lowStockCount: lowStockMedicines.length,
    pendingInvoices: pendingInvoices.length,
  }
}
