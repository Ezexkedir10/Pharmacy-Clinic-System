import Link from 'next/link'
import {
  CalendarDays,
  FileText,
  Pill,
  Receipt,
  TriangleAlert,
  Users,
} from 'lucide-react'

import {
  getAppointments,
  getDashboardStats,
  getInvoices,
  getLowStockMedicines,
  getMedicines,
  getPatients,
  getPrescriptions,
} from '@/app/actions/pharmacy'
import { AppShell } from '@/components/app-shell'
import { MetricCard } from '@/components/metric-card'
import { StatusBadge } from '@/components/status-badge'
import {
  EmptyState,
  InfoChip,
  InlineLinkHint,
  SectionHeader,
  Surface,
} from '@/components/workspace'
import { Button } from '@/components/ui/button'
import { getStatusTone } from '@/lib/dashboard'
import { formatETB, formatDateEthiopian } from '@/lib/localization'

export default async function DashboardPage() {
  const [stats, patients, medicines, appointments, prescriptions, invoices, lowStock] =
    await Promise.all([
      getDashboardStats(),
      getPatients(),
      getMedicines(),
      getAppointments(),
      getPrescriptions(),
      getInvoices(),
      getLowStockMedicines(),
    ])

  const latestPatients = patients.slice(0, 4)
  const upcomingAppointments = appointments.slice(0, 5)
  const latestInvoices = invoices.slice(0, 5)
  const activePrescriptions = prescriptions.slice(0, 5)

  return (
    <AppShell
      currentPath="/"
      title="Operational Command Center"
      subtitle="Keep front desk intake, stock supervision, scheduling, and billing moving from one place."
      actions={
        <>
          <Link href="/patients/new">
            <Button className="h-10 rounded-full bg-slate-950 px-5 text-white hover:bg-slate-800">
              <Users className="mr-2 h-4 w-4" />
              Add patient
            </Button>
          </Link>
          <Link href="/invoices/new">
            <Button
              variant="outline"
              className="h-10 rounded-full border-slate-300 px-5"
            >
              <Receipt className="mr-2 h-4 w-4" />
              Create invoice
            </Button>
          </Link>
        </>
      }
    >
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Patients"
          value={stats.totalPatients}
          hint="Registered profiles"
          tone="sky"
        />
        <MetricCard
          label="Medicines"
          value={stats.totalMedicines}
          hint={`${stats.lowStockCount} low stock`}
          tone="emerald"
        />
        <MetricCard
          label="Today"
          value={stats.todayAppointments}
          hint={`${stats.totalAppointments} appointments total`}
          tone="amber"
        />
        <MetricCard
          label="Paid Revenue"
          value={formatETB(stats.paidRevenue)}
          hint={`${stats.pendingInvoices} invoices pending`}
          tone="rose"
        />
      </section>

      <section className="mt-8 grid gap-6 xl:grid-cols-[1.7fr_1fr]">
        <Surface>
          <SectionHeader
            eyebrow="Live Workflow"
            title="What needs attention"
            description="A unified view of visits, active medication plans, and the next operational moves for the clinic."
            action={
              <Link href="/appointments">
                <Button variant="outline" className="rounded-full">
                  Open schedule
                </Button>
              </Link>
            }
          />

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-[1.6rem] border border-slate-200/90 bg-[linear-gradient(180deg,rgba(240,249,255,0.95),rgba(255,255,255,0.98))] p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-[1rem] bg-sky-100 p-2.5 text-sky-700">
                  <CalendarDays className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-slate-950">
                    Upcoming appointments
                  </p>
                  <p className="text-sm text-slate-500">
                    Next visits waiting in queue
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {upcomingAppointments.length ? (
                  upcomingAppointments.map((appointment) => (
                    <div
                      key={appointment.id}
                      className="rounded-[1.2rem] border border-slate-200 bg-white p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {formatDateEthiopian(appointment.appointmentDate)}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {new Date(appointment.appointmentDate).toLocaleTimeString(
                              'en-US',
                              {
                                hour: 'numeric',
                                minute: '2-digit',
                              }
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
                    title="No appointments scheduled"
                    description="Once visits are booked, they will appear here in a more readable queue."
                  />
                )}
              </div>
            </div>

            <div className="rounded-[1.6rem] border border-slate-200/90 bg-[linear-gradient(180deg,rgba(248,250,252,0.94),rgba(255,255,255,0.98))] p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-[1rem] bg-slate-100 p-2.5 text-slate-700">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-slate-950">
                    Active prescriptions
                  </p>
                  <p className="text-sm text-slate-500">
                    Dosing instructions kept visible
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {activePrescriptions.length ? (
                  activePrescriptions.map((prescription) => (
                    <div
                      key={prescription.id}
                      className="rounded-[1.2rem] border border-slate-200 bg-white p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            Quantity {prescription.quantity}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {prescription.dosage} - {prescription.frequency}
                          </p>
                        </div>
                        <StatusBadge
                          label={prescription.status}
                          tone={getStatusTone('prescription', prescription.status)}
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <EmptyState
                    title="No prescriptions created"
                    description="New medication plans will surface here as soon as they are issued."
                  />
                )}
              </div>
            </div>
          </div>
        </Surface>

        <div className="space-y-6">
          <Surface tone="warm">
            <SectionHeader
              eyebrow="Stock Alerts"
              title="Reorder watch"
              description="Medicines that need closer inventory attention."
              action={
                <InfoChip tone="amber">
                  <TriangleAlert className="h-4 w-4" />
                  {lowStock.length} flagged
                </InfoChip>
              }
            />

            <div className="mt-6 space-y-3">
              {lowStock.length ? (
                lowStock.slice(0, 4).map((medicine) => (
                  <div
                    key={medicine.id}
                    className="rounded-[1.25rem] border border-amber-200 bg-white/90 px-4 py-3"
                  >
                    <p className="font-medium text-slate-900">{medicine.name}</p>
                    <p className="mt-1 text-sm text-slate-600">
                      {medicine.quantity} left - reorder at {medicine.reorderLevel}
                    </p>
                  </div>
                ))
              ) : (
                <EmptyState
                  title="Inventory levels look healthy"
                  description="No medicines are below their reorder threshold right now."
                />
              )}
            </div>
          </Surface>

          <Surface>
            <SectionHeader
              eyebrow="Fresh Activity"
              title="Recent patients"
              description="Quick access to newly active records."
              action={
                <Link href="/patients">
                  <Button variant="ghost" className="rounded-full">
                    View all
                  </Button>
                </Link>
              }
            />

            <div className="mt-6 space-y-3">
              {latestPatients.length ? (
                latestPatients.map((patient) => (
                  <Link
                    key={patient.id}
                    href={`/patients/${patient.id}`}
                    className="flex items-center justify-between rounded-[1.25rem] border border-slate-200 px-4 py-3 transition hover:border-sky-200 hover:bg-sky-50/40"
                  >
                    <div>
                      <p className="font-medium text-slate-900">
                        {patient.firstName} {patient.lastName}
                      </p>
                      <p className="text-sm text-slate-500">{patient.phoneNumber}</p>
                    </div>
                    <InlineLinkHint>Open record</InlineLinkHint>
                  </Link>
                ))
              ) : (
                <EmptyState
                  title="No patients added yet"
                  description="New patient profiles will appear here for quick follow-up."
                />
              )}
            </div>
          </Surface>
        </div>
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-2">
        <Surface>
          <SectionHeader
            eyebrow="Billing Snapshot"
            title="Recent invoices"
            description="Latest payment activity and outstanding billing states."
            action={
              <Link href="/invoices">
                <Button variant="outline" className="rounded-full">
                  Open billing
                </Button>
              </Link>
            }
          />

          <div className="mt-6 space-y-3">
            {latestInvoices.length ? (
              latestInvoices.map((invoice) => (
                <div
                  key={invoice.id}
                  className="flex items-center justify-between rounded-[1.25rem] border border-slate-200 p-4"
                >
                  <div>
                    <p className="font-medium text-slate-900">
                      {invoice.invoiceNumber}
                    </p>
                    <p className="text-sm text-slate-500">
                      {new Date(invoice.invoiceDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-slate-900">
                      {formatETB(invoice.total)}
                    </p>
                    <div className="mt-2">
                      <StatusBadge
                        label={invoice.status}
                        tone={getStatusTone('invoice', invoice.status)}
                      />
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState
                title="No invoices created yet"
                description="Billing activity will appear here as soon as invoices are issued."
              />
            )}
          </div>
        </Surface>

        <Surface>
          <SectionHeader
            eyebrow="Inventory Highlights"
            title="Key medicines on hand"
            description="Fast stock visibility for the most recently tracked medicines."
            action={
              <Link href="/medicines">
                <Button variant="outline" className="rounded-full">
                  Open inventory
                </Button>
              </Link>
            }
          />

          <div className="mt-6 space-y-3">
            {medicines.length ? (
              medicines.slice(0, 5).map((medicine) => (
                <div
                  key={medicine.id}
                  className="flex items-center justify-between rounded-[1.25rem] border border-slate-200 p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-[1rem] bg-emerald-100 p-3 text-emerald-700">
                      <Pill className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">{medicine.name}</p>
                      <p className="text-sm text-slate-500">
                        {medicine.category || 'General stock'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-slate-900">{medicine.quantity}</p>
                    <p className="text-sm text-slate-500">
                      {formatETB(medicine.unitPrice)}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState
                title="No medicine records yet"
                description="Add inventory items and the dashboard will start surfacing them here."
              />
            )}
          </div>
        </Surface>
      </section>
    </AppShell>
  )
}
