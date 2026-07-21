import Link from 'next/link'
import { redirect } from 'next/navigation'
import { CalendarClock, ClipboardList, TimerReset } from 'lucide-react'

import { createAppointment, getPatientOptions } from '@/app/actions/pharmacy'
import { EditorShell } from '@/components/editor-shell'
import { Button } from '@/components/ui/button'

export default async function NewAppointmentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>
}) {
  const params = await searchParams
  const patients = await getPatientOptions()

  return (
    <EditorShell
      backHref="/appointments"
      backLabel="Back to appointments"
      eyebrow="Visit Planning"
      title="Schedule an appointment"
      description="Select a patient, lock in a date and time, and capture any context the team should see before the visit starts."
      tone="rose"
      aside={
        <div className="space-y-3">
          <div className="rounded-[1.3rem] border border-fuchsia-200 bg-white/90 p-4">
            <div className="flex items-center gap-3">
              <CalendarClock className="h-5 w-5 text-fuchsia-700" />
              <div>
                <p className="font-medium text-slate-900">Set a clear time slot</p>
                <p className="text-sm text-slate-600">
                  Consistent times keep the front desk and clinicians aligned.
                </p>
              </div>
            </div>
          </div>
          <div className="rounded-[1.3rem] border border-fuchsia-200 bg-white/90 p-4">
            <div className="flex items-center gap-3">
              <ClipboardList className="h-5 w-5 text-fuchsia-700" />
              <div>
                <p className="font-medium text-slate-900">Add context early</p>
                <p className="text-sm text-slate-600">
                  Short visit notes reduce confusion at check-in.
                </p>
              </div>
            </div>
          </div>
          <div className="rounded-[1.3rem] border border-fuchsia-200 bg-white/90 p-4">
            <div className="flex items-center gap-3">
              <TimerReset className="h-5 w-5 text-fuchsia-700" />
              <div>
                <p className="font-medium text-slate-900">Statuses update later</p>
                <p className="text-sm text-slate-600">
                  The board will track whether the visit is scheduled, completed, or cancelled.
                </p>
              </div>
            </div>
          </div>
        </div>
      }
    >
      <form
        action={async (formData) => {
          'use server'

          await createAppointment({
            patientId: String(formData.get('patientId')),
            appointmentDate: String(formData.get('appointmentDate')),
            notes: String(formData.get('notes') || ''),
          })

          redirect('/appointments')
        }}
        className="space-y-8"
      >
        <section className="rounded-[1.8rem] border border-slate-200/90 bg-white/92 p-6 shadow-[0_14px_35px_rgba(148,163,184,0.12)]">
          <div className="border-b border-slate-200 pb-4">
            <h2 className="text-xl font-semibold text-slate-950">
              Visit setup
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Choose the patient and assign a dependable date and time.
            </p>
          </div>
          <div className="mt-5 space-y-4">
            <label className="block space-y-2 text-sm">
              <span className="font-medium text-slate-700">Patient</span>
              <select
                required
                name="patientId"
                defaultValue={params.patientId || ''}
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-fuchsia-400 focus:bg-white"
              >
                <option value="">Select a patient</option>
                {patients.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-2 text-sm">
                <span className="font-medium text-slate-700">Date and time</span>
                <input
                  required
                  type="datetime-local"
                  name="appointmentDate"
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-fuchsia-400 focus:bg-white"
                />
              </label>
              <div className="rounded-[1.5rem] border border-fuchsia-200 bg-fuchsia-50 p-4 text-sm text-slate-600">
                Keep time slots consistent. The appointment board updates status
                after check-in, completion, or cancellation.
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-[1.8rem] border border-slate-200/90 bg-white/92 p-6 shadow-[0_14px_35px_rgba(148,163,184,0.12)]">
          <div className="border-b border-slate-200 pb-4">
            <h2 className="text-xl font-semibold text-slate-950">
              Visit notes
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Add any instructions the team should see before the visit starts.
            </p>
          </div>
          <div className="mt-5">
            <label className="block space-y-2 text-sm">
              <span className="font-medium text-slate-700">Visit notes</span>
              <textarea
                name="notes"
                rows={5}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-fuchsia-400 focus:bg-white"
                placeholder="Reason for visit, doctor preference, pre-visit instructions..."
              />
            </label>
          </div>
        </section>

        <div className="flex flex-col gap-3 border-t border-slate-200 pt-6 sm:flex-row">
          <Button
            type="submit"
            className="h-12 rounded-full bg-slate-950 px-6 text-white hover:bg-slate-800"
          >
            Confirm appointment
          </Button>
          <Link href="/appointments">
            <Button type="button" variant="outline" className="h-12 rounded-full px-6">
              Cancel
            </Button>
          </Link>
        </div>
      </form>
    </EditorShell>
  )
}
