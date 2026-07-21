import Link from 'next/link'
import { redirect } from 'next/navigation'
import { FileText, Plus } from 'lucide-react'

import {
  createPrescription,
  getMedicineOptions,
  getPatientOptions,
  getPrescriptions,
  updatePrescriptionStatus,
} from '@/app/actions/pharmacy'
import { AppShell } from '@/components/app-shell'
import { MetricCard } from '@/components/metric-card'
import { StatusBadge } from '@/components/status-badge'
import {
  EmptyState,
  InfoChip,
  SectionHeader,
  Surface,
} from '@/components/workspace'
import { Button } from '@/components/ui/button'
import { getStatusTone } from '@/lib/dashboard'

export default async function PrescriptionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>
}) {
  const params = await searchParams
  const [prescriptions, patients, medicines] = await Promise.all([
    getPrescriptions(),
    getPatientOptions(),
    getMedicineOptions(),
  ])

  const patientMap = new Map(patients.map((patient) => [patient.id, patient]))
  const medicineMap = new Map(medicines.map((medicine) => [medicine.id, medicine]))
  const filteredPrescriptions = params.patientId
    ? prescriptions.filter((item) => item.patientId === params.patientId)
    : prescriptions
  const activeCount = filteredPrescriptions.filter(
    (item) => item.status === 'active'
  ).length
  const dispensedCount = filteredPrescriptions.filter(
    (item) => item.status === 'dispensed'
  ).length

  return (
    <AppShell
      currentPath="/prescriptions"
      title="Prescription Desk"
      subtitle="Issue medication plans, keep dosage instructions visible, and track which orders are still active or already dispensed."
      actions={
        <Link href="/invoices/new">
          <Button variant="outline" className="rounded-full px-5">
            <Plus className="mr-2 h-4 w-4" />
            Bill medication
          </Button>
        </Link>
      }
    >
      <section className="grid gap-6 xl:grid-cols-[1fr_1.4fr]">
        <Surface>
          <SectionHeader
            eyebrow="New Order"
            title="Create prescription"
            description="A more polished entry form for medication plans, dosage instructions, and dispensing notes."
          />

          <form
            action={async (formData) => {
              'use server'

              await createPrescription({
                patientId: String(formData.get('patientId')),
                medicineId: String(formData.get('medicineId')),
                dosage: String(formData.get('dosage')),
                frequency: String(formData.get('frequency')),
                duration: String(formData.get('duration')),
                quantity: Number(formData.get('quantity') || 0),
                notes: String(formData.get('notes') || ''),
              })

              const patientId = String(formData.get('patientId') || '')
              redirect(
                patientId
                  ? `/prescriptions?patientId=${patientId}`
                  : '/prescriptions'
              )
            }}
            className="mt-6 space-y-4"
          >
            <label className="block space-y-2 text-sm">
              <span className="font-medium text-slate-700">Patient</span>
              <select
                required
                name="patientId"
                defaultValue={params.patientId || ''}
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-sky-400 focus:bg-white"
              >
                <option value="">Select a patient</option>
                {patients.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-2 text-sm">
              <span className="font-medium text-slate-700">Medicine</span>
              <select
                required
                name="medicineId"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-sky-400 focus:bg-white"
              >
                <option value="">Select a medicine</option>
                {medicines.map((medicine) => (
                  <option key={medicine.id} value={medicine.id}>
                    {medicine.label} ({medicine.quantity} in stock)
                  </option>
                ))}
              </select>
            </label>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-2 text-sm">
                <span className="font-medium text-slate-700">Dosage</span>
                <input
                  required
                  name="dosage"
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-sky-400 focus:bg-white"
                  placeholder="1 tablet"
                />
              </label>
              <label className="space-y-2 text-sm">
                <span className="font-medium text-slate-700">Frequency</span>
                <input
                  required
                  name="frequency"
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-sky-400 focus:bg-white"
                  placeholder="Twice daily"
                />
              </label>
              <label className="space-y-2 text-sm">
                <span className="font-medium text-slate-700">Duration</span>
                <input
                  required
                  name="duration"
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-sky-400 focus:bg-white"
                  placeholder="7 days"
                />
              </label>
              <label className="space-y-2 text-sm">
                <span className="font-medium text-slate-700">Quantity</span>
                <input
                  required
                  type="number"
                  min="1"
                  name="quantity"
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-sky-400 focus:bg-white"
                />
              </label>
            </div>

            <label className="block space-y-2 text-sm">
              <span className="font-medium text-slate-700">Notes</span>
              <textarea
                name="notes"
                rows={4}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-sky-400 focus:bg-white"
              />
            </label>

            <Button
              type="submit"
              className="h-12 rounded-full bg-slate-950 px-6 text-white hover:bg-slate-800"
            >
              Save prescription
            </Button>
          </form>
        </Surface>

        <div>
          <section className="grid gap-4 md:grid-cols-3">
            <MetricCard
              label="Visible Orders"
              value={filteredPrescriptions.length}
              hint="Current filtered result"
              tone="sky"
            />
            <MetricCard
              label="Active"
              value={activeCount}
              hint="Still to be dispensed"
              tone="amber"
            />
            <MetricCard
              label="Dispensed"
              value={dispensedCount}
              hint="Already handed out"
              tone="emerald"
            />
          </section>

          <Surface className="mt-6">
            <SectionHeader
              eyebrow="Medication Plans"
              title="Prescription queue"
              description="Cleaner cards keep dosage, timing, and fulfillment state visible at a glance."
              action={
                params.patientId ? (
                  <InfoChip tone="sky">Filtered by patient</InfoChip>
                ) : (
                  <InfoChip>All patients</InfoChip>
                )
              }
            />

            <section className="mt-6 space-y-4">
              {filteredPrescriptions.length ? (
                filteredPrescriptions.map((prescription) => (
                  <div
                    key={prescription.id}
                    className="rounded-[1.7rem] border border-slate-200/90 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(248,250,252,0.9))] p-6 shadow-[0_14px_35px_rgba(148,163,184,0.12)]"
                  >
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                      <div>
                        <p className="text-xl font-semibold text-slate-950">
                          {patientMap.get(prescription.patientId)?.label || 'Patient'}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {medicineMap.get(prescription.medicineId)?.label || 'Medicine'}
                        </p>
                        <div className="mt-4 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
                          <p>Dosage: {prescription.dosage}</p>
                          <p>Frequency: {prescription.frequency}</p>
                          <p>Duration: {prescription.duration}</p>
                          <p>Quantity: {prescription.quantity}</p>
                        </div>
                        <p className="mt-3 text-sm text-slate-500">
                          {prescription.notes || 'No notes attached.'}
                        </p>
                      </div>

                      <div className="flex flex-col items-start gap-3 lg:items-end">
                        <StatusBadge
                          label={prescription.status}
                          tone={getStatusTone('prescription', prescription.status)}
                        />
                        <form
                          action={async (formData) => {
                            'use server'
                            await updatePrescriptionStatus(
                              String(formData.get('id')),
                              String(formData.get('status'))
                            )
                          }}
                          className="flex flex-wrap gap-2"
                        >
                          <input type="hidden" name="id" value={prescription.id} />
                          <Button
                            type="submit"
                            name="status"
                            value="active"
                            variant="outline"
                            className="rounded-full"
                          >
                            Active
                          </Button>
                          <Button
                            type="submit"
                            name="status"
                            value="dispensed"
                            className="rounded-full bg-emerald-600 text-white hover:bg-emerald-700"
                          >
                            Dispensed
                          </Button>
                          <Button
                            type="submit"
                            name="status"
                            value="cancelled"
                            variant="outline"
                            className="rounded-full"
                          >
                            Cancelled
                          </Button>
                        </form>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <EmptyState
                  icon={<FileText className="h-7 w-7" />}
                  title="No prescriptions yet"
                  description="Use the form to start medication tracking and the queue will populate here."
                />
              )}
            </section>
          </Surface>
        </div>
      </section>
    </AppShell>
  )
}
