import Link from 'next/link'
import { Plus, Search, Users } from 'lucide-react'

import {
  getAppointments,
  getPatients,
  getPrescriptions,
} from '@/app/actions/pharmacy'
import { AppShell } from '@/components/app-shell'
import { MetricCard } from '@/components/metric-card'
import {
  EmptyState,
  InfoChip,
  InlineLinkHint,
  SectionHeader,
  Surface,
} from '@/components/workspace'
import { Button } from '@/components/ui/button'
import { getAge } from '@/lib/localization'

export default async function PatientsPage() {
  const [patients, appointments, prescriptions] = await Promise.all([
    getPatients(),
    getAppointments(),
    getPrescriptions(),
  ])

  const appointmentCount = appointments.reduce<Record<string, number>>(
    (acc, item) => {
      acc[item.patientId] = (acc[item.patientId] || 0) + 1
      return acc
    },
    {}
  )

  const prescriptionCount = prescriptions.reduce<Record<string, number>>(
    (acc, item) => {
      acc[item.patientId] = (acc[item.patientId] || 0) + 1
      return acc
    },
    {}
  )

  return (
    <AppShell
      currentPath="/patients"
      title="Patient Registry"
      subtitle="Track demographic details, contact information, appointment history, and prescription activity."
      actions={
        <Link href="/patients/new">
          <Button className="h-10 rounded-full bg-slate-950 px-5 text-white hover:bg-slate-800">
            <Plus className="mr-2 h-4 w-4" />
            New Patient
          </Button>
        </Link>
      }
    >
      <section className="grid gap-4 md:grid-cols-3">
        <MetricCard
          label="Total Profiles"
          value={patients.length}
          hint="Patients in your workspace"
          tone="sky"
        />
        <MetricCard
          label="With Appointments"
          value={Object.keys(appointmentCount).length}
          hint="Patients that have been scheduled"
          tone="amber"
        />
        <MetricCard
          label="With Prescriptions"
          value={Object.keys(prescriptionCount).length}
          hint="Patients with medication plans"
          tone="emerald"
        />
      </section>

      <Surface className="mt-8">
        <SectionHeader
          eyebrow="Directory"
          title="All patients"
          description="A calmer, more readable registry with consistent cards and quick context for every patient."
          action={
            <InfoChip tone="sky">
              <Search className="h-4 w-4" />
              Search-ready layout
            </InfoChip>
          }
        />

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {patients.length ? (
            patients.map((patient) => (
              <Link
                key={patient.id}
                href={`/patients/${patient.id}`}
                className="group rounded-[1.7rem] border border-slate-200/90 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(248,250,252,0.92))] p-5 transition hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-[0_18px_40px_rgba(148,163,184,0.18)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xl font-semibold text-slate-950">
                      {patient.firstName} {patient.lastName}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {patient.dateOfBirth
                        ? `${getAge(patient.dateOfBirth)} years old`
                        : 'Age not recorded'}
                    </p>
                  </div>
                  <div className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-sky-800">
                    {patient.gender || 'Patient'}
                  </div>
                </div>

                <div className="mt-5 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                      Contact
                    </p>
                    <p className="mt-1 font-medium text-slate-900">
                      {patient.phoneNumber}
                    </p>
                    <p>{patient.email || 'No email on file'}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                      City
                    </p>
                    <p className="mt-1 font-medium text-slate-900">
                      {patient.city || 'Not recorded'}
                    </p>
                    <p>{patient.region || 'No region saved'}</p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 text-sm text-slate-500">
                  <span>
                    {appointmentCount[patient.id] || 0} appointments -{' '}
                    {prescriptionCount[patient.id] || 0} prescriptions
                  </span>
                  <InlineLinkHint>Open record</InlineLinkHint>
                </div>
              </Link>
            ))
          ) : (
            <div className="lg:col-span-2">
              <EmptyState
                icon={<Users className="h-7 w-7" />}
                title="No patients registered yet"
                description="Start with intake and the rest of the clinical workflow will have a clean anchor to build from."
                action={
                  <Link href="/patients/new">
                    <Button className="rounded-full bg-slate-950 px-5 text-white hover:bg-slate-800">
                      Add first patient
                    </Button>
                  </Link>
                }
              />
            </div>
          )}
        </div>
      </Surface>
    </AppShell>
  )
}
