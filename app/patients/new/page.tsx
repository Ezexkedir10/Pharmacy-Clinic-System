'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ArrowLeft, Loader2, Save } from 'lucide-react'

import { createPatient } from '@/app/actions/pharmacy'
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
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.24),_transparent_28%),linear-gradient(180deg,_#fffdf7_0%,_#f4f8ff_52%,_#eef8f4_100%)] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl rounded-[2rem] border border-white/70 bg-white/85 p-6 shadow-[0_30px_70px_rgba(148,163,184,0.24)] backdrop-blur sm:p-8">
        <Link href="/patients">
          <Button variant="outline" className="rounded-full">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to patients
          </Button>
        </Link>

        <div className="mt-6 border-b border-slate-200 pb-6">
          <p className="text-xs uppercase tracking-[0.3em] text-sky-700">
            Intake Form
          </p>
          <h1 className="mt-3 font-serif text-4xl text-slate-950">
            Register a new patient
          </h1>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            Capture patient identity, primary contact, and location so
            appointments, prescriptions, and invoices can link cleanly later.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-8">
          {error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          ) : null}

          <section className="grid gap-4 md:grid-cols-2">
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
          </section>

          <section className="grid gap-4 md:grid-cols-2">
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
      </div>
    </div>
  )
}
