import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CalendarDays, FileText, Mail, MapPin, Phone, Receipt } from 'lucide-react'

import {
  getAppointments,
  getInvoices,
  getPatientById,
  getPrescriptions,
} from '@/app/actions/pharmacy'
import { AppShell } from '@/components/app-shell'
import { MetricCard } from '@/components/metric-card'
import { StatusBadge } from '@/components/status-badge'
import {
  EmptyState,
  InlineLinkHint,
  SectionHeader,
  Surface,
} from '@/components/workspace'
import { Button } from '@/components/ui/button'
import { getStatusTone } from '@/lib/dashboard'
import { formatDateEthiopian, getAge } from '@/lib/localization'

export default async function PatientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const patient = await getPatientById(id)

  if (!patient) {
    notFound()
  }

  const [appointments, prescriptions, invoices] = await Promise.all([
    getAppointments(),
    getPrescriptions(),
    getInvoices(),
  ])

  const patientAppointments = appointments.filter((item) => item.patientId === id)
  const patientPrescriptions = prescriptions.filter((item) => item.patientId === id)
  const patientInvoices = invoices.filter((item) => item.patientId === id)

  return (
    <AppShell
      currentPath="/patients"
      title={`${patient.firstName} ${patient.lastName}`}
      subtitle="Individual patient record with communications, scheduling, prescriptions, and billing context."
      actions={
        <>
          <Link href={`/appointments/new?patientId=${patient.id}`}>
            <Button className="rounded-full bg-slate-950 px-5 text-white hover:bg-slate-800">
              <CalendarDays className="mr-2 h-4 w-4" />
              Schedule visit
            </Button>
          </Link>
          <Link href={`/prescriptions?patientId=${patient.id}`}>
            <Button variant="outline" className="rounded-full px-5">
              <FileText className="mr-2 h-4 w-4" />
              New prescription
            </Button>
          </Link>
        </>
      }
    >
      <section className="grid gap-4 md:grid-cols-4">
        <MetricCard
          label="Age"
          value={patient.dateOfBirth ? `${getAge(patient.dateOfBirth)}` : 'N/A'}
          hint="Years"
          tone="sky"
        />
        <MetricCard
          label="Appointments"
          value={patientAppointments.length}
          hint="Total scheduled visits"
          tone="amber"
        />
        <MetricCard
          label="Prescriptions"
          value={patientPrescriptions.length}
          hint="Medication orders"
          tone="emerald"
        />
        <MetricCard
          label="Invoices"
          value={patientInvoices.length}
          hint="Billing records"
          tone="rose"
        />
      </section>

      <section className="mt-8 grid gap-6 xl:grid-cols-[1.1fr_1fr]">
        <Surface>
          <SectionHeader
            eyebrow="Patient Details"
            title="Profile and contact context"
            description="The core identity and communication fields that support every downstream workflow."
          />
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-sky-700" />
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                    Phone
                  </p>
                  <p className="mt-1 font-medium text-slate-900">
                    {patient.phoneNumber}
                  </p>
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-sky-700" />
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                    Email
                  </p>
                  <p className="mt-1 font-medium text-slate-900">
                    {patient.email || 'Not available'}
                  </p>
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:col-span-2">
              <div className="flex items-start gap-3">
                <MapPin className="mt-1 h-4 w-4 text-sky-700" />
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                    Address
                  </p>
                  <p className="mt-1 font-medium text-slate-900">
                    {patient.address || 'No street address'}
                  </p>
                  <p className="text-sm text-slate-500">
                    {[patient.city, patient.region].filter(Boolean).join(', ') ||
                      'No city or region'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
              Registration
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-sm text-slate-500">Birth date</p>
                <p className="mt-1 font-medium text-slate-900">
                  {patient.dateOfBirth
                    ? formatDateEthiopian(patient.dateOfBirth)
                    : 'Not recorded'}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Created</p>
                <p className="mt-1 font-medium text-slate-900">
                  {new Date(patient.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        </Surface>

        <div className="space-y-6">
          <Surface>
            <SectionHeader
              eyebrow="Visit History"
              title="Latest appointments"
              description="Recent scheduled encounters linked to this patient."
              action={
                <Link href={`/appointments?patientId=${patient.id}`}>
                  <Button variant="ghost" className="rounded-full">
                    View all
                  </Button>
                </Link>
              }
            />
            <div className="mt-5 space-y-3">
              {patientAppointments.length ? (
                patientAppointments.slice(0, 4).map((appointment) => (
                  <div
                    key={appointment.id}
                    className="rounded-2xl border border-slate-200 p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-medium text-slate-900">
                          {formatDateEthiopian(appointment.appointmentDate)}
                        </p>
                        <p className="text-sm text-slate-500">
                          {new Date(appointment.appointmentDate).toLocaleTimeString(
                            'en-US',
                            { hour: 'numeric', minute: '2-digit' }
                          )}
                        </p>
                      </div>
                      <StatusBadge
                        label={appointment.status}
                        tone={getStatusTone('appointment', appointment.status)}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <EmptyState
                  title="No appointments linked yet"
                  description="Schedule the first visit and it will appear here with timing and status."
                />
              )}
            </div>
          </Surface>

          <Surface>
            <SectionHeader
              eyebrow="Billing"
              title="Billing overview"
              description="Recent invoice activity and payment state for this patient."
            />
            <div className="mt-5 space-y-3">
              {patientInvoices.length ? (
                patientInvoices.slice(0, 4).map((invoice) => (
                  <div
                    key={invoice.id}
                    className="flex items-center justify-between rounded-2xl border border-slate-200 p-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="rounded-2xl bg-amber-100 p-3 text-amber-700">
                        <Receipt className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">
                          {invoice.invoiceNumber}
                        </p>
                        <p className="text-sm text-slate-500">
                          {new Date(invoice.invoiceDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge
                        label={invoice.status}
                        tone={getStatusTone('invoice', invoice.status)}
                      />
                      <InlineLinkHint>View ledger</InlineLinkHint>
                    </div>
                  </div>
                ))
              ) : (
                <EmptyState
                  title="No invoices created yet"
                  description="Once charges are billed for this patient, the latest invoices will appear here."
                />
              )}
            </div>
          </Surface>
        </div>
      </section>
    </AppShell>
  )
}
