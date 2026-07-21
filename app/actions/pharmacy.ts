'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import {
  appointments,
  invoiceItems,
  invoices,
  medicines,
  patients,
  prescriptions,
} from '@/lib/db/schema'
import { and, desc, eq, inArray, lt, sql } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { v4 as uuidv4 } from 'uuid'

type PatientPayload = {
  firstName: string
  lastName: string
  phoneNumber: string
  dateOfBirth?: string
  gender?: string
  email?: string
  address?: string
  city?: string
  region?: string
}

type AppointmentPayload = {
  patientId: string
  appointmentDate: string
  notes?: string
}

type PrescriptionPayload = {
  patientId: string
  medicineId: string
  dosage: string
  frequency: string
  duration: string
  quantity: number
  notes?: string
}

type InvoicePayload = {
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
  status?: string
}

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    redirect('/sign-in')
  }

  return session.user.id
}

function required(value: string | undefined, label: string) {
  if (!value?.trim()) {
    throw new Error(`${label} is required`)
  }

  return value.trim()
}

function optional(value: string | undefined) {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

function toDate(value: string | undefined) {
  if (!value) {
    return null
  }

  return new Date(value)
}

async function assertOwnedPatient(userId: string, patientId: string) {
  const patient = await db.query.patients.findFirst({
    where: and(eq(patients.id, patientId), eq(patients.userId, userId)),
  })

  if (!patient) {
    throw new Error('Patient not found')
  }

  return patient
}

async function assertOwnedMedicine(userId: string, medicineId: string) {
  const medicine = await db.query.medicines.findFirst({
    where: and(eq(medicines.id, medicineId), eq(medicines.userId, userId)),
  })

  if (!medicine) {
    throw new Error('Medicine not found')
  }

  return medicine
}

function revalidateWorkspace() {
  revalidatePath('/')
  revalidatePath('/patients')
  revalidatePath('/medicines')
  revalidatePath('/appointments')
  revalidatePath('/prescriptions')
  revalidatePath('/invoices')
}

export async function getPatients() {
  const userId = await getUserId()

  return db
    .select()
    .from(patients)
    .where(eq(patients.userId, userId))
    .orderBy(desc(patients.createdAt))
}

export async function getPatientById(id: string) {
  const userId = await getUserId()

  return db.query.patients.findFirst({
    where: and(eq(patients.id, id), eq(patients.userId, userId)),
  })
}

export async function getPatientOptions() {
  const list = await getPatients()

  return list.map((patient) => ({
    id: patient.id,
    label: `${patient.firstName} ${patient.lastName}`,
    phoneNumber: patient.phoneNumber,
  }))
}

export async function createPatient(data: PatientPayload) {
  const userId = await getUserId()
  const id = uuidv4()

  await db.insert(patients).values({
    id,
    userId,
    firstName: required(data.firstName, 'First name'),
    lastName: required(data.lastName, 'Last name'),
    phoneNumber: required(data.phoneNumber, 'Phone number'),
    dateOfBirth: data.dateOfBirth || null,
    gender: optional(data.gender),
    email: optional(data.email),
    address: optional(data.address),
    city: optional(data.city),
    region: optional(data.region),
  })

  revalidateWorkspace()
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

  revalidateWorkspace()
}

export async function deletePatient(id: string) {
  const userId = await getUserId()

  await db
    .delete(patients)
    .where(and(eq(patients.id, id), eq(patients.userId, userId)))

  revalidateWorkspace()
}

export async function getMedicines() {
  const userId = await getUserId()

  return db
    .select()
    .from(medicines)
    .where(eq(medicines.userId, userId))
    .orderBy(desc(medicines.createdAt))
}

export async function getMedicineOptions() {
  const list = await getMedicines()

  return list.map((medicine) => ({
    id: medicine.id,
    label: medicine.name,
    quantity: medicine.quantity,
    unitPrice: medicine.unitPrice,
  }))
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
    .orderBy(medicines.quantity)
}

export async function getExpiredMedicines() {
  const userId = await getUserId()
  const today = new Date().toISOString().split('T')[0]

  return db
    .select()
    .from(medicines)
    .where(
      and(eq(medicines.userId, userId), lt(medicines.expiryDate, today))
    )
    .orderBy(medicines.expiryDate)
}

export async function createMedicine(data: typeof medicines.$inferInsert) {
  const userId = await getUserId()
  const id = uuidv4()

  await db.insert(medicines).values({
    id,
    userId,
    name: required(data.name, 'Medicine name'),
    genericName: optional(data.genericName ?? undefined),
    dosage: optional(data.dosage ?? undefined),
    strength: optional(data.strength ?? undefined),
    manufacturer: optional(data.manufacturer ?? undefined),
    batchNumber: optional(data.batchNumber ?? undefined),
    expiryDate: (data.expiryDate as string | null | undefined) ?? null,
    quantity: data.quantity ?? 0,
    reorderLevel: data.reorderLevel ?? 10,
    unitPrice: data.unitPrice,
    category: optional(data.category ?? undefined),
  })

  revalidateWorkspace()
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

  revalidateWorkspace()
}

export async function deleteMedicine(id: string) {
  const userId = await getUserId()

  await db
    .delete(medicines)
    .where(and(eq(medicines.id, id), eq(medicines.userId, userId)))

  revalidateWorkspace()
}

export async function getAppointments() {
  const userId = await getUserId()

  return db
    .select()
    .from(appointments)
    .where(eq(appointments.userId, userId))
    .orderBy(desc(appointments.appointmentDate))
}

export async function createAppointment(data: AppointmentPayload) {
  const userId = await getUserId()
  const id = uuidv4()

  await assertOwnedPatient(userId, data.patientId)

  await db.insert(appointments).values({
    id,
    userId,
    patientId: data.patientId,
    appointmentDate: new Date(required(data.appointmentDate, 'Appointment date')),
    notes: optional(data.notes),
    status: 'scheduled',
  })

  revalidateWorkspace()
  return { id }
}

export async function updateAppointmentStatus(id: string, status: string) {
  const userId = await getUserId()

  await db
    .update(appointments)
    .set({ status, updatedAt: new Date() })
    .where(and(eq(appointments.id, id), eq(appointments.userId, userId)))

  revalidateWorkspace()
}

export async function getPrescriptions() {
  const userId = await getUserId()

  return db
    .select()
    .from(prescriptions)
    .where(eq(prescriptions.userId, userId))
    .orderBy(desc(prescriptions.prescribedDate))
}

export async function createPrescription(data: PrescriptionPayload) {
  const userId = await getUserId()
  const id = uuidv4()

  await assertOwnedPatient(userId, data.patientId)
  await assertOwnedMedicine(userId, data.medicineId)

  await db.insert(prescriptions).values({
    id,
    userId,
    patientId: data.patientId,
    medicineId: data.medicineId,
    dosage: required(data.dosage, 'Dosage'),
    frequency: required(data.frequency, 'Frequency'),
    duration: required(data.duration, 'Duration'),
    quantity: data.quantity,
    notes: optional(data.notes),
    status: 'active',
  })

  revalidateWorkspace()
  return { id }
}

export async function updatePrescriptionStatus(id: string, status: string) {
  const userId = await getUserId()

  await db
    .update(prescriptions)
    .set({ status, updatedAt: new Date() })
    .where(and(eq(prescriptions.id, id), eq(prescriptions.userId, userId)))

  revalidateWorkspace()
}

export async function getInvoices() {
  const userId = await getUserId()

  return db
    .select()
    .from(invoices)
    .where(eq(invoices.userId, userId))
    .orderBy(desc(invoices.invoiceDate))
}

export async function createInvoice(data: InvoicePayload) {
  const userId = await getUserId()
  const invoiceId = uuidv4()
  const invoiceNumber = `INV-${Date.now()}`
  const validItems = data.items.filter(
    (item) => item.medicineId && Number(item.quantity) > 0
  )

  if (!validItems.length) {
    throw new Error('At least one invoice item is required')
  }

  await assertOwnedPatient(userId, data.patientId)

  const medicineIds = validItems.map((item) => item.medicineId)
  const medicineRows = await db
    .select()
    .from(medicines)
    .where(
      and(eq(medicines.userId, userId), inArray(medicines.id, medicineIds))
    )

  const medicineMap = new Map(medicineRows.map((row) => [row.id, row]))

  for (const item of validItems) {
    const medicine = medicineMap.get(item.medicineId)

    if (!medicine) {
      throw new Error('One or more medicines could not be found')
    }

    if (medicine.quantity < item.quantity) {
      throw new Error(`Not enough stock for ${medicine.name}`)
    }
  }

  await db.insert(invoices).values({
    id: invoiceId,
    userId,
    patientId: data.patientId,
    invoiceNumber,
    subtotal: data.subtotal,
    tax: data.tax,
    total: data.total,
    paymentMethod: optional(data.paymentMethod),
    notes: optional(data.notes),
    status: data.status || 'pending',
  })

  for (const item of validItems) {
    await db.insert(invoiceItems).values({
      id: uuidv4(),
      userId,
      invoiceId,
      medicineId: item.medicineId,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      total: (parseFloat(item.unitPrice) * item.quantity).toFixed(2),
    })

    const medicine = medicineMap.get(item.medicineId)

    if (medicine) {
      await db
        .update(medicines)
        .set({
          quantity: medicine.quantity - item.quantity,
          updatedAt: new Date(),
        })
        .where(and(eq(medicines.id, medicine.id), eq(medicines.userId, userId)))
    }
  }

  revalidateWorkspace()
  return { invoiceId, invoiceNumber }
}

export async function updateInvoiceStatus(id: string, status: string) {
  const userId = await getUserId()

  await db
    .update(invoices)
    .set({ status, updatedAt: new Date() })
    .where(and(eq(invoices.id, id), eq(invoices.userId, userId)))

  revalidateWorkspace()
}

export async function getDashboardStats() {
  const userId = await getUserId()
  const now = new Date()
  const startOfToday = new Date(now)
  startOfToday.setHours(0, 0, 0, 0)
  const endOfToday = new Date(now)
  endOfToday.setHours(23, 59, 59, 999)

  const [
    totalPatients,
    totalMedicines,
    lowStockCount,
    pendingInvoices,
    totalAppointments,
    activePrescriptions,
    todayAppointments,
    revenueRow,
  ] = await Promise.all([
    db
      .select({ count: sql<number>`count(*)` })
      .from(patients)
      .where(eq(patients.userId, userId)),
    db
      .select({ count: sql<number>`count(*)` })
      .from(medicines)
      .where(eq(medicines.userId, userId)),
    db
      .select({ count: sql<number>`count(*)` })
      .from(medicines)
      .where(
        and(
          eq(medicines.userId, userId),
          lt(medicines.quantity, medicines.reorderLevel)
        )
      ),
    db
      .select({ count: sql<number>`count(*)` })
      .from(invoices)
      .where(and(eq(invoices.userId, userId), eq(invoices.status, 'pending'))),
    db
      .select({ count: sql<number>`count(*)` })
      .from(appointments)
      .where(eq(appointments.userId, userId)),
    db
      .select({ count: sql<number>`count(*)` })
      .from(prescriptions)
      .where(
        and(eq(prescriptions.userId, userId), eq(prescriptions.status, 'active'))
      ),
    db
      .select({ count: sql<number>`count(*)` })
      .from(appointments)
      .where(
        and(
          eq(appointments.userId, userId),
          sql`${appointments.appointmentDate} >= ${startOfToday}`,
          sql`${appointments.appointmentDate} <= ${endOfToday}`
        )
      ),
    db
      .select({
        total: sql<string>`coalesce(sum(case when ${invoices.status} = 'paid' then ${invoices.total} else 0 end), 0)`,
      })
      .from(invoices)
      .where(eq(invoices.userId, userId)),
  ])

  return {
    totalPatients: Number(totalPatients[0]?.count ?? 0),
    totalMedicines: Number(totalMedicines[0]?.count ?? 0),
    lowStockCount: Number(lowStockCount[0]?.count ?? 0),
    pendingInvoices: Number(pendingInvoices[0]?.count ?? 0),
    totalAppointments: Number(totalAppointments[0]?.count ?? 0),
    activePrescriptions: Number(activePrescriptions[0]?.count ?? 0),
    todayAppointments: Number(todayAppointments[0]?.count ?? 0),
    paidRevenue: revenueRow[0]?.total ?? '0',
  }
}
