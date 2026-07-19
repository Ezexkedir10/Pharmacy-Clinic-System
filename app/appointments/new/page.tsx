import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'

import { createAppointment, getPatientOptions } from '@/app/actions/pharmacy'
import { Button } from '@/components/ui/button'

export default async function NewAppointmentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>
}) {
  const params = await searchParams
  const patients = await getPatientOptions()

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(244,114,182,0.18),_transparent_28%),linear-gradient(180deg,_#fffdf7_0%,_#fdf2f8_55%,_#f4f8ff_100%)] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl rounded-[2rem] border border-white/70 bg-white/85 p-6 shadow-[0_30px_70px_rgba(148,163,184,0.24)] backdrop-blur sm:p-8">
        <Link href="/appointments">
          <Button variant="outline" className="rounded-full">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to appointments
          </Button>
        </Link>

        <div className="mt-6 border-b border-slate-200 pb-6">
          <p className="text-xs uppercase tracking-[0.3em] text-fuchsia-700">
            Visit Planning
          </p>
          <h1 className="mt-3 font-serif text-4xl text-slate-950">
            Schedule an appointment
          </h1>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            Select a patient, lock in a date and time, and capture any context
            the team should see before the visit starts.
          </p>
        </div>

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
          className="mt-8 space-y-6"
        >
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

          <label className="block space-y-2 text-sm">
            <span className="font-medium text-slate-700">Visit notes</span>
            <textarea
              name="notes"
              rows={5}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-fuchsia-400 focus:bg-white"
              placeholder="Reason for visit, doctor preference, pre-visit instructions..."
            />
          </label>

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
      </div>
    </div>
  )
}
