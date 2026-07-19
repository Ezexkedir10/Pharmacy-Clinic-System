import Link from 'next/link'
import {
  ArrowRight,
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
              Add Patient
            </Button>
          </Link>
          <Link href="/invoices/new">
            <Button
              variant="outline"
              className="h-10 rounded-full border-slate-300 px-5"
            >
              <Receipt className="mr-2 h-4 w-4" />
              Create Invoice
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
        <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
                Live Workflow
              </p>
              <h3 className="mt-2 text-2xl font-semibold text-slate-950">
                What needs attention
              </h3>
            </div>
            <Link href="/appointments">
              <Button variant="outline" className="rounded-full">
                Open Schedule
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center gap-3">
                <CalendarDays className="h-5 w-5 text-sky-700" />
                <p className="font-medium text-slate-900">Upcoming appointments</p>
              </div>
              <div className="mt-4 space-y-3">
                {upcomingAppointments.length ? (
                  upcomingAppointments.map((appointment) => (
                    <div
                      key={appointment.id}
                      className="rounded-2xl border border-slate-200 bg-white p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-slate-900">
                            {formatDateEthiopian(appointment.appointmentDate)}
                          </p>
                          <p className="text-xs text-slate-500">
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
                  <p className="text-sm text-slate-500">
                    No appointments scheduled yet.
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-slate-700" />
                <p className="font-medium text-slate-900">Active prescriptions</p>
              </div>
              <div className="mt-4 space-y-3">
                {activePrescriptions.length ? (
                  activePrescriptions.map((prescription) => (
                    <div
                      key={prescription.id}
                      className="rounded-2xl border border-slate-200 bg-white p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-slate-900">
                            Quantity {prescription.quantity}
                          </p>
                          <p className="text-xs text-slate-500">
                            {prescription.dosage} • {prescription.frequency}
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
                  <p className="text-sm text-slate-500">
                    No prescriptions have been created.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-[1.75rem] border border-amber-200 bg-amber-50 p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <TriangleAlert className="h-5 w-5 text-amber-700" />
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-amber-700">
                  Stock Alerts
                </p>
                <h3 className="mt-1 text-xl font-semibold text-slate-950">
                  {lowStock.length} item(s) need reorder attention
                </h3>
              </div>
            </div>
            <div className="mt-5 space-y-3">
              {lowStock.slice(0, 4).map((medicine) => (
                <div
                  key={medicine.id}
                  className="rounded-2xl border border-amber-200 bg-white px-4 py-3"
                >
                  <p className="font-medium text-slate-900">{medicine.name}</p>
                  <p className="text-sm text-slate-600">
                    {medicine.quantity} left • reorder at {medicine.reorderLevel}
                  </p>
                </div>
              ))}
              {!lowStock.length ? (
                <p className="text-sm text-slate-600">
                  Inventory levels are healthy.
                </p>
              ) : null}
            </div>
          </div>

          <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
                  Fresh Activity
                </p>
                <h3 className="mt-1 text-xl font-semibold text-slate-950">
                  Recent patients
                </h3>
              </div>
              <Link href="/patients">
                <Button variant="ghost" className="rounded-full">
                  View all
                </Button>
              </Link>
            </div>
            <div className="mt-5 space-y-3">
              {latestPatients.length ? (
                latestPatients.map((patient) => (
                  <Link
                    key={patient.id}
                    href={`/patients/${patient.id}`}
                    className="flex items-center justify-between rounded-2xl border border-slate-200 px-4 py-3 transition hover:bg-slate-50"
                  >
                    <div>
                      <p className="font-medium text-slate-900">
                        {patient.firstName} {patient.lastName}
                      </p>
                      <p className="text-sm text-slate-500">{patient.phoneNumber}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400" />
                  </Link>
                ))
              ) : (
                <p className="text-sm text-slate-500">
                  No patients have been added yet.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold text-slate-950">
                Billing snapshot
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Latest invoice statuses and amounts.
              </p>
            </div>
            <Link href="/invoices">
              <Button variant="outline" className="rounded-full">
                Open billing
              </Button>
            </Link>
          </div>

          <div className="mt-5 space-y-3">
            {latestInvoices.length ? (
              latestInvoices.map((invoice) => (
                <div
                  key={invoice.id}
                  className="flex items-center justify-between rounded-2xl border border-slate-200 p-4"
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
              <p className="text-sm text-slate-500">No invoices created yet.</p>
            )}
          </div>
        </div>

        <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold text-slate-950">
                Inventory highlights
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Key medicines currently on hand.
              </p>
            </div>
            <Link href="/medicines">
              <Button variant="outline" className="rounded-full">
                Open inventory
              </Button>
            </Link>
          </div>

          <div className="mt-5 space-y-3">
            {medicines.slice(0, 5).map((medicine) => (
              <div
                key={medicine.id}
                className="flex items-center justify-between rounded-2xl border border-slate-200 p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-emerald-100 p-3 text-emerald-700">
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
            ))}
            {!medicines.length ? (
              <p className="text-sm text-slate-500">
                No medicine records are available yet.
              </p>
            ) : null}
          </div>
        </div>
      </section>
    </AppShell>
  )
}
