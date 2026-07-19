'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ArrowLeft, Loader2, Save } from 'lucide-react'

import { createMedicine } from '@/app/actions/pharmacy'
import { Button } from '@/components/ui/button'

export default function NewMedicinePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const formData = new FormData(event.currentTarget)

      await createMedicine({
        name: formData.get('name') as string,
        genericName: (formData.get('genericName') as string) || undefined,
        dosage: (formData.get('dosage') as string) || undefined,
        strength: (formData.get('strength') as string) || undefined,
        manufacturer: (formData.get('manufacturer') as string) || undefined,
        batchNumber: (formData.get('batchNumber') as string) || undefined,
        expiryDate: (formData.get('expiryDate') as string) || undefined,
        quantity: Number(formData.get('quantity') || 0),
        reorderLevel: Number(formData.get('reorderLevel') || 10),
        unitPrice: String(formData.get('unitPrice') || '0'),
        category: (formData.get('category') as string) || undefined,
      })

      router.push('/medicines')
      router.refresh()
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : 'Failed to add medicine'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.2),_transparent_28%),linear-gradient(180deg,_#fffdf7_0%,_#edfdf5_55%,_#f4f8ff_100%)] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl rounded-[2rem] border border-white/70 bg-white/85 p-6 shadow-[0_30px_70px_rgba(148,163,184,0.24)] backdrop-blur sm:p-8">
        <Link href="/medicines">
          <Button variant="outline" className="rounded-full">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to inventory
          </Button>
        </Link>

        <div className="mt-6 border-b border-slate-200 pb-6">
          <p className="text-xs uppercase tracking-[0.3em] text-emerald-700">
            Inventory Intake
          </p>
          <h1 className="mt-3 font-serif text-4xl text-slate-950">
            Add a medicine record
          </h1>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            Register the product, pricing, batch data, and stock thresholds so
            reordering and billing can work accurately.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-8">
          {error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          ) : null}

          <section className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-sm md:col-span-2">
              <span className="font-medium text-slate-700">Medicine name</span>
              <input
                required
                name="name"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-emerald-400 focus:bg-white"
              />
            </label>
            <label className="space-y-2 text-sm md:col-span-2">
              <span className="font-medium text-slate-700">Generic name</span>
              <input
                name="genericName"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-emerald-400 focus:bg-white"
              />
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium text-slate-700">Dosage</span>
              <input
                name="dosage"
                placeholder="500 mg"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-emerald-400 focus:bg-white"
              />
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium text-slate-700">Strength</span>
              <input
                name="strength"
                placeholder="250 mg / 5 ml"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-emerald-400 focus:bg-white"
              />
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium text-slate-700">Category</span>
              <input
                name="category"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-emerald-400 focus:bg-white"
              />
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium text-slate-700">Manufacturer</span>
              <input
                name="manufacturer"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-emerald-400 focus:bg-white"
              />
            </label>
          </section>

          <section className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-sm">
              <span className="font-medium text-slate-700">Batch number</span>
              <input
                name="batchNumber"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-emerald-400 focus:bg-white"
              />
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium text-slate-700">Expiry date</span>
              <input
                type="date"
                name="expiryDate"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-emerald-400 focus:bg-white"
              />
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium text-slate-700">Quantity</span>
              <input
                required
                type="number"
                min="0"
                name="quantity"
                defaultValue="0"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-emerald-400 focus:bg-white"
              />
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium text-slate-700">Reorder level</span>
              <input
                type="number"
                min="0"
                name="reorderLevel"
                defaultValue="10"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-emerald-400 focus:bg-white"
              />
            </label>
            <label className="space-y-2 text-sm md:col-span-2">
              <span className="font-medium text-slate-700">Unit price</span>
              <input
                required
                type="number"
                min="0"
                step="0.01"
                name="unitPrice"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-emerald-400 focus:bg-white"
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
              Save medicine
            </Button>
            <Link href="/medicines">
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
