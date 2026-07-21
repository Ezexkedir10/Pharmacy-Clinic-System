'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Calculator, Plus, ReceiptText, ShieldCheck, Trash2 } from 'lucide-react'

import { createInvoice } from '@/app/actions/pharmacy'
import { EditorShell } from '@/components/editor-shell'
import { Button } from '@/components/ui/button'

type PatientOption = {
  id: string
  label: string
  phoneNumber: string
}

type MedicineOption = {
  id: string
  label: string
  quantity: number
  unitPrice: string
}

type InvoiceRow = {
  medicineId: string
  quantity: number
}

export function InvoiceCreator({
  patients,
  medicines,
}: {
  patients: PatientOption[]
  medicines: MedicineOption[]
}) {
  const router = useRouter()
  const [rows, setRows] = useState<InvoiceRow[]>([{ medicineId: '', quantity: 1 }])
  const [patientId, setPatientId] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [status, setStatus] = useState('pending')
  const [notes, setNotes] = useState('')
  const [taxRate, setTaxRate] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const totals = rows.reduce(
    (acc, row) => {
      const medicine = medicines.find((item) => item.id === row.medicineId)
      const unitPrice = medicine ? Number(medicine.unitPrice) : 0
      const lineTotal = unitPrice * row.quantity

      return {
        subtotal: acc.subtotal + lineTotal,
      }
    },
    { subtotal: 0 }
  )

  const tax = totals.subtotal * (taxRate / 100)
  const total = totals.subtotal + tax

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const items = rows
        .map((row) => {
          const medicine = medicines.find((item) => item.id === row.medicineId)

          return medicine
            ? {
                medicineId: row.medicineId,
                quantity: row.quantity,
                unitPrice: medicine.unitPrice,
              }
            : null
        })
        .filter(Boolean) as Array<{
        medicineId: string
        quantity: number
        unitPrice: string
      }>

      await createInvoice({
        patientId,
        items,
        subtotal: totals.subtotal.toFixed(2),
        tax: tax.toFixed(2),
        total: total.toFixed(2),
        paymentMethod,
        notes,
        status,
      })

      router.push('/invoices')
      router.refresh()
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : 'Failed to create invoice'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <EditorShell
      backHref="/invoices"
      backLabel="Back to billing"
      eyebrow="Billing Intake"
      title="Create an invoice"
      description="Select the patient, add billed medicines, and calculate the final charge before marking the invoice pending or paid."
      tone="amber"
      aside={
        <div className="space-y-4">
          <div className="rounded-[1.3rem] border border-orange-200 bg-white/90 p-4">
            <div className="flex items-center gap-3">
              <ReceiptText className="h-5 w-5 text-orange-700" />
              <div>
                <p className="font-medium text-slate-900">Structured billing</p>
                <p className="text-sm text-slate-600">
                  Keep the invoice tied to the correct patient and medicines.
                </p>
              </div>
            </div>
          </div>
          <div className="rounded-[1.3rem] border border-orange-200 bg-white/90 p-4">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-5 w-5 text-orange-700" />
              <div>
                <p className="font-medium text-slate-900">Status visibility</p>
                <p className="text-sm text-slate-600">
                  Start as pending or paid, then manage the rest from the ledger.
                </p>
              </div>
            </div>
          </div>
          <div className="rounded-[1.3rem] border border-orange-200 bg-white/90 p-4">
            <div className="flex items-center gap-3">
              <Calculator className="h-5 w-5 text-orange-700" />
              <div>
                <p className="font-medium text-slate-900">Live totals</p>
                <p className="text-sm text-slate-600">
                  Tax and totals recalculate instantly as you build the invoice.
                </p>
              </div>
            </div>
          </div>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="grid gap-8 xl:grid-cols-[1.4fr_0.8fr]">
        <div className="space-y-8">
          {error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          ) : null}

          <section className="rounded-[1.8rem] border border-slate-200/90 bg-white/92 p-6 shadow-[0_14px_35px_rgba(148,163,184,0.12)]">
            <div className="border-b border-slate-200 pb-4">
              <h2 className="text-xl font-semibold text-slate-950">
                Invoice setup
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Choose the patient, payment method, and initial settlement state.
              </p>
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <label className="space-y-2 text-sm md:col-span-2">
                <span className="font-medium text-slate-700">Patient</span>
                <select
                  required
                  value={patientId}
                  onChange={(event) => setPatientId(event.target.value)}
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-orange-400 focus:bg-white"
                >
                  <option value="">Select a patient</option>
                  {patients.map((patient) => (
                    <option key={patient.id} value={patient.id}>
                      {patient.label} - {patient.phoneNumber}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-2 text-sm">
                <span className="font-medium text-slate-700">Payment method</span>
                <select
                  value={paymentMethod}
                  onChange={(event) => setPaymentMethod(event.target.value)}
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-orange-400 focus:bg-white"
                >
                  <option value="cash">Cash</option>
                  <option value="card">Card</option>
                  <option value="transfer">Transfer</option>
                  <option value="insurance">Insurance</option>
                </select>
              </label>
              <label className="space-y-2 text-sm">
                <span className="font-medium text-slate-700">Initial status</span>
                <select
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-orange-400 focus:bg-white"
                >
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                </select>
              </label>
            </div>
          </section>

          <section className="rounded-[1.8rem] border border-slate-200/90 bg-white/92 p-6 shadow-[0_14px_35px_rgba(148,163,184,0.12)]">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-950">Line items</h2>
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={() =>
                  setRows((current) => [...current, { medicineId: '', quantity: 1 }])
                }
              >
                <Plus className="mr-2 h-4 w-4" />
                Add row
              </Button>
            </div>

            <div className="mt-5 space-y-4">
              {rows.map((row, index) => {
                const medicine = medicines.find((item) => item.id === row.medicineId)
                const unitPrice = medicine ? Number(medicine.unitPrice) : 0
                const lineTotal = unitPrice * row.quantity

                return (
                  <div
                    key={`${index}-${row.medicineId}`}
                    className="grid gap-4 rounded-[1.5rem] border border-slate-200 bg-white p-4 md:grid-cols-[1.5fr_0.7fr_0.7fr_auto]"
                  >
                    <label className="space-y-2 text-sm">
                      <span className="font-medium text-slate-700">Medicine</span>
                      <select
                        required
                        value={row.medicineId}
                        onChange={(event) =>
                          setRows((current) =>
                            current.map((item, itemIndex) =>
                              itemIndex === index
                                ? { ...item, medicineId: event.target.value }
                                : item
                            )
                          )
                        }
                        className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-orange-400 focus:bg-white"
                      >
                        <option value="">Select medicine</option>
                        {medicines.map((option) => (
                          <option key={option.id} value={option.id}>
                            {option.label} ({option.quantity} in stock)
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="space-y-2 text-sm">
                      <span className="font-medium text-slate-700">Quantity</span>
                      <input
                        required
                        min="1"
                        type="number"
                        value={row.quantity}
                        onChange={(event) =>
                          setRows((current) =>
                            current.map((item, itemIndex) =>
                              itemIndex === index
                                ? {
                                    ...item,
                                    quantity: Number(event.target.value || 1),
                                  }
                                : item
                            )
                          )
                        }
                        className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 outline-none transition focus:border-orange-400 focus:bg-white"
                      />
                    </label>

                    <div className="space-y-2 text-sm">
                      <span className="font-medium text-slate-700">Line total</span>
                      <div className="flex h-12 items-center rounded-2xl border border-slate-200 bg-slate-50 px-4 font-medium text-slate-900">
                        ETB {lineTotal.toFixed(2)}
                      </div>
                    </div>

                    <div className="flex items-end">
                      <Button
                        type="button"
                        variant="outline"
                        className="h-12 rounded-full"
                        disabled={rows.length === 1}
                        onClick={() =>
                          setRows((current) =>
                            current.filter((_, itemIndex) => itemIndex !== index)
                          )
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          <section className="rounded-[1.8rem] border border-slate-200/90 bg-white/92 p-6 shadow-[0_14px_35px_rgba(148,163,184,0.12)]">
            <div className="border-b border-slate-200 pb-4">
              <h2 className="text-xl font-semibold text-slate-950">
                Billing notes
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Add settlement context, insurance notes, or anything the desk should keep.
              </p>
            </div>
            <div className="mt-5">
              <label className="block space-y-2 text-sm">
                <span className="font-medium text-slate-700">Billing notes</span>
                <textarea
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  rows={4}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-orange-400 focus:bg-white"
                />
              </label>
            </div>
          </section>
        </div>

        <aside className="rounded-[1.8rem] border border-orange-200 bg-[linear-gradient(180deg,rgba(255,247,237,0.96),rgba(255,255,255,0.98))] p-6 shadow-[0_14px_35px_rgba(251,146,60,0.12)]">
          <h2 className="text-lg font-semibold text-slate-950">Summary</h2>
          <div className="mt-5 space-y-4 text-sm text-slate-600">
            <label className="block space-y-2">
              <span className="font-medium text-slate-700">Tax rate (%)</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={taxRate}
                onChange={(event) => setTaxRate(Number(event.target.value || 0))}
                className="h-12 w-full rounded-2xl border border-orange-200 bg-white px-4 outline-none transition focus:border-orange-400"
              />
            </label>
            <div className="rounded-2xl border border-orange-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <span>Subtotal</span>
                <span className="font-medium text-slate-900">
                  ETB {totals.subtotal.toFixed(2)}
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span>Tax</span>
                <span className="font-medium text-slate-900">
                  ETB {tax.toFixed(2)}
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-orange-100 pt-3 text-base">
                <span className="font-semibold text-slate-950">Total</span>
                <span className="font-semibold text-slate-950">
                  ETB {total.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="mt-6 h-12 w-full rounded-full bg-slate-950 px-6 text-white hover:bg-slate-800"
          >
            {loading ? 'Creating invoice...' : 'Create invoice'}
          </Button>
        </aside>
      </form>
    </EditorShell>
  )
}
