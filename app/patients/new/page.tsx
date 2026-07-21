'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Activity, Clock3, Loader2, MapPinned, Save } from 'lucide-react'

import { createPatient } from '@/app/actions/pharmacy'
import { EditorShell } from '@/components/editor-shell'
import { Button } from '@/components/ui/button'

export default function NewPatientPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const formData = new FormData(event.currentTarget)

      await createPatient({
        firstName: formData.get('firstName') as string,
        lastName: formData.get('lastName') as string,
        phoneNumber: formData.get('phoneNumber') as string,
        dateOfBirth: (formData.get('dateOfBirth') as string) || undefined,
        gender: (formData.get('gender') as string) || undefined,
        email: (formData.get('email') as string) || undefined,
        address: (formData.get('address') as string) || undefined,
        city: (formData.get('city') as string) || undefined,
        region: (formData.get('region') as string) || undefined,
      })

      router.push('/patients')
      router.refresh()
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : 'Failed to create patient'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <EditorShell
      backHref="/patients"
      backLabel="Back to patients"
      eyebrow="Intake Form"
      title="Register a new patient"
      description="Capture patient identity, primary contact, and location so appointments, prescriptions, and invoices can link cleanly later."
      tone="sky"
      aside={
        <div className="space-y-5">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
              Intake quality
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">
              Clean records make the rest faster
            </h2>
          </div>
          <div className="space-y-3">
            <div className="rounded-[1.3rem] border border-sky-200 bg-white/90 p-4">
              <div className="flex items-center gap-3">
                <Activity className="h-5 w-5 text-sky-700" />
                <div>
                  <p className="font-medium text-slate-900">Identity first</p>
                  <p className="text-sm text-slate-600">
                    Capture the name and date of birth clearly to anchor every visit.
                  </p>
                </div>
              </div>
            </div>
            <div className="rounded-[1.3rem] border border-sky-200 bg-white/90 p-4">
              <div className="flex items-center gap-3">
                <Clock3 className="h-5 w-5 text-sky-700" />
                <div>
                  <p className="font-medium text-slate-900">Future ready</p>
                  <p className="text-sm text-slate-600">
                    Good intake keeps appointments, prescriptions, and billing aligned.
                  </p>
                </div>
              </div>
            </div>
            <div className="rounded-[1.3rem] border border-sky-200 bg-white/90 p-4">
              <div className="flex items-center gap-3">
                <MapPinned className="h-5 w-5 text-sky-700" />
                <div>
                  <p className="font-medium text-slate-900">Contact context</p>
                  <p className="text-sm text-slate-600">
                    Phone, address, city, and region help follow-up happen cleanly.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-8">
        {error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        ) : null}

        <section className="rounded-[1.8rem] border border-slate-200/90 bg-white/92 p-6 shadow-[0_14px_35px_rgba(148,163,184,0.12)]">
          <div className="border-b border-slate-200 pb-4">
            <h2 className="text-xl font-semibold text-slate-950">
              Personal details
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              The minimum identity data needed for a strong patient profile.
            </p>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-sm">
              <span className="font-medium text-slate-700">First name</span>
              <input
                required
                name="firstName"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-sky-400 focus:bg-white"
              />
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium text-slate-700">Last name</span>
              <input
                required
                name="lastName"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-sky-400 focus:bg-white"
              />
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium text-slate-700">Date of birth</span>
              <input
                type="date"
                name="dateOfBirth"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-sky-400 focus:bg-white"
              />
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium text-slate-700">Gender</span>
              <select
                name="gender"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-sky-400 focus:bg-white"
              >
                <option value="">Select</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </label>
          </div>
        </section>

        <section className="rounded-[1.8rem] border border-slate-200/90 bg-white/92 p-6 shadow-[0_14px_35px_rgba(148,163,184,0.12)]">
          <div className="border-b border-slate-200 pb-4">
            <h2 className="text-xl font-semibold text-slate-950">
              Contact and location
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Use clear contact information so the team can reach the patient fast.
            </p>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-sm">
              <span className="font-medium text-slate-700">Phone number</span>
              <input
                required
                name="phoneNumber"
                placeholder="+251912345678"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-sky-400 focus:bg-white"
              />
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium text-slate-700">Email address</span>
              <input
                type="email"
                name="email"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-sky-400 focus:bg-white"
              />
            </label>
            <label className="space-y-2 text-sm md:col-span-2">
              <span className="font-medium text-slate-700">Street address</span>
              <input
                name="address"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-sky-400 focus:bg-white"
              />
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium text-slate-700">City</span>
              <input
                name="city"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-sky-400 focus:bg-white"
              />
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium text-slate-700">Region</span>
              <input
                name="region"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-sky-400 focus:bg-white"
              />
            </label>
          </div>
        </section>

        <div className="flex flex-col gap-3 border-t border-slate-200 pt-6 sm:flex-row">
          <Button
            type="submit"
            disabled={loading}
            className="h-12 rounded-full bg-slate-950 px-6 text-white hover:bg-slate-800"
          >
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            Save patient
          </Button>
          <Link href="/patients">
            <Button
              type="button"
              variant="outline"
              className="h-12 rounded-full px-6"
              disabled={loading}
            >
              Cancel
            </Button>
          </Link>
        </div>
      </form>
    </EditorShell>
  )
}
