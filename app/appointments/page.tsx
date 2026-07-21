import Link from 'next/link'
import { Plus } from 'lucide-react'

import {
  getAppointments,
  getPatientOptions,
  updateAppointmentStatus,
} from '@/app/actions/pharmacy'
import { AppShell } from '@/components/app-shell'
import { MetricCard } from '@/components/metric-card'
import { StatusBadge } from '@/components/status-badge'
import { EmptyState, SectionHeader, Surface } from '@/components/workspace'
import { Button } from '@/components/ui/button'
import { getStatusTone } from '@/lib/dashboard'
import { formatDateEthiopian } from '@/lib/localization'

export default async function AppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>
}) {
  const params = await searchParams
  const [appointments, patients] = await Promise.all([
    getAppointments(),
    getPatientOptions(),
  ])

  const patientMap = new Map(patients.map((patient) => [patient.id, patient]))
  const filteredAppointments = params.patientId
    ? appointments.filter((item) => item.patientId === params.patientId)
    : appointments

  const completed = filteredAppointments.filter(
    (item) => item.status === 'completed'
  ).length

  return (
    <AppShell
      currentPath="/appointments"
      title="Scheduling Board"
      subtitle="Coordinate visits, keep front desk timing clear, and update progress as each appointment moves through the day."
      actions={
        <Link
          href={`/appointments/new${
            params.patientId ? `?patientId=${params.patientId}` : ''
          }`}
        >
          <Button className="rounded-full bg-slate-950 px-5 text-white hover:bg-slate-800">
            <Plus className="mr-2 h-4 w-4" />
            Schedule appointment
          </Button>
        </Link>
      }
    >
      <section className="grid gap-4 md:grid-cols-3">
        <MetricCard
          label="Appointments"
          value={filteredAppointments.length}
          hint="Visible in this view"
          tone="sky"
        />
        <MetricCard
          label="Completed"
          value={completed}
          hint="Visits already closed"
          tone="emerald"
        />
        <MetricCard
          label="Pending"
          value={filteredAppointments.length - completed}
          hint="Still active or upcoming"
          tone="amber"
        />
      </section>

      <Surface className="mt-8">
        <SectionHeader
          eyebrow="Visit Queue"
          title="Appointments in motion"
          description="Readable visit cards, cleaner actions, and a layout that feels aligned with the rest of the workspace."
        />

        <section className="mt-6 space-y-4">
          {filteredAppointments.length ? (
            filteredAppointments.map((appointment) => {
              const patient = patientMap.get(appointment.patientId)

              return (
                <div
                  key={appointment.id}
                  className="rounded-[1.7rem] border border-slate-200/90 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(248,250,252,0.9))] p-6 shadow-[0_14px_35px_rgba(148,163,184,0.14)]"
                >
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <p className="text-xl font-semibold text-slate-950">
                        {patient?.label || 'Patient record'}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {patient?.phoneNumber || 'No phone number'}
                      </p>
                      <p className="mt-4 text-sm text-slate-600">
                        {formatDateEthiopian(appointment.appointmentDate)} at{' '}
                        {new Date(appointment.appointmentDate).toLocaleTimeString(
                          'en-US',
                          {
                            hour: 'numeric',
                            minute: '2-digit',
                          }
                        )}
                      </p>
                      <p className="mt-2 text-sm text-slate-500">
                        {appointment.notes || 'No visit notes added yet.'}
                      </p>
                    </div>

                    <div className="flex flex-col items-start gap-3 lg:items-end">
                      <StatusBadge
                        label={appointment.status}
                        tone={getStatusTone('appointment', appointment.status)}
                      />
                      <form
                        action={async (formData) => {
                          'use server'
                          const id = String(formData.get('id'))
                          const status = String(formData.get('status'))
                          await updateAppointmentStatus(id, status)
                        }}
                        className="flex flex-wrap gap-2"
                      >
                        <input type="hidden" name="id" value={appointment.id} />
                        <Button
                          type="submit"
                          name="status"
                          value="scheduled"
                          variant="outline"
                          className="rounded-full"
                        >
                          Mark scheduled
                        </Button>
                        <Button
                          type="submit"
                          name="status"
                          value="completed"
                          className="rounded-full bg-emerald-600 text-white hover:bg-emerald-700"
                        >
                          Complete
                        </Button>
                        <Button
                          type="submit"
                          name="status"
                          value="cancelled"
                          variant="outline"
                          className="rounded-full"
                        >
                          Cancel
                        </Button>
                      </form>
                    </div>
                  </div>
                </div>
              )
            })
          ) : (
            <EmptyState
              title="No appointments in this view"
              description="Schedule a patient visit to start organizing the queue."
            />
          )}
        </section>
      </Surface>
    </AppShell>
  )
}
