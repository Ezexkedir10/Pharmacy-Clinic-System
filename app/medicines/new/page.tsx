'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { AlertTriangle, Loader2, PackageSearch, Save } from 'lucide-react'

import { createMedicine } from '@/app/actions/pharmacy'
import { EditorShell } from '@/components/editor-shell'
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
    <EditorShell
      backHref="/medicines"
      backLabel="Back to inventory"
      eyebrow="Inventory Intake"
      title="Add a medicine record"
      description="Register the product, pricing, batch data, and stock thresholds so reordering and billing can work accurately."
      tone="emerald"
      aside={
        <div className="space-y-5">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
              Inventory signal
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">
              Strong stock data prevents avoidable surprises
            </h2>
          </div>
          <div className="space-y-3">
            <div className="rounded-[1.3rem] border border-emerald-200 bg-white/90 p-4">
              <div className="flex items-center gap-3">
                <PackageSearch className="h-5 w-5 text-emerald-700" />
                <div>
                  <p className="font-medium text-slate-900">Track the product</p>
                  <p className="text-sm text-slate-600">
                    Generic name, dosage, and category make search and review easier.
                  </p>
                </div>
              </div>
            </div>
            <div className="rounded-[1.3rem] border border-emerald-200 bg-white/90 p-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-emerald-700" />
                <div>
                  <p className="font-medium text-slate-900">Protect availability</p>
                  <p className="text-sm text-slate-600">
                    Reorder thresholds help the dashboard catch low stock early.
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
              Product profile
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Describe the medicine clearly so stock and prescription workflows stay accurate.
            </p>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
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
          </div>
        </section>

        <section className="rounded-[1.8rem] border border-slate-200/90 bg-white/92 p-6 shadow-[0_14px_35px_rgba(148,163,184,0.12)]">
          <div className="border-b border-slate-200 pb-4">
            <h2 className="text-xl font-semibold text-slate-950">
              Stock and pricing
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Batch, expiry, quantity, and unit price drive reporting and billing.
            </p>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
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
    </EditorShell>
  )
}
