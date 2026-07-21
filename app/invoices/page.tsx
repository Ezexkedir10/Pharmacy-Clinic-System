import Link from 'next/link'
import { Plus, Receipt } from 'lucide-react'

import {
  getInvoices,
  getPatientOptions,
  updateInvoiceStatus,
} from '@/app/actions/pharmacy'
import { AppShell } from '@/components/app-shell'
import { MetricCard } from '@/components/metric-card'
import { StatusBadge } from '@/components/status-badge'
import { EmptyState, SectionHeader, Surface } from '@/components/workspace'
import { Button } from '@/components/ui/button'
import { getStatusTone } from '@/lib/dashboard'
import { formatETB } from '@/lib/localization'

export default async function InvoicesPage() {
  const [invoices, patients] = await Promise.all([
    getInvoices(),
    getPatientOptions(),
  ])

  const patientMap = new Map(patients.map((patient) => [patient.id, patient]))
  const paid = invoices.filter((invoice) => invoice.status === 'paid')
  const pending = invoices.filter((invoice) => invoice.status === 'pending')

  return (
    <AppShell
      currentPath="/invoices"
      title="Billing Console"
      subtitle="Review charges, settle outstanding invoices, and keep the money trail aligned with dispensing and patient care."
      actions={
        <Link href="/invoices/new">
          <Button className="rounded-full bg-slate-950 px-5 text-white hover:bg-slate-800">
            <Plus className="mr-2 h-4 w-4" />
            Create invoice
          </Button>
        </Link>
      }
    >
      <section className="grid gap-4 md:grid-cols-3">
        <MetricCard
          label="Invoices"
          value={invoices.length}
          hint="Billing documents created"
          tone="sky"
        />
        <MetricCard
          label="Paid"
          value={paid.length}
          hint={formatETB(
            paid.reduce((sum, invoice) => sum + Number(invoice.total), 0)
          )}
          tone="emerald"
        />
        <MetricCard
          label="Pending"
          value={pending.length}
          hint="Awaiting settlement"
          tone="amber"
        />
      </section>

      <Surface className="mt-8">
        <SectionHeader
          eyebrow="Accounts"
          title="Invoice ledger"
          description="A cleaner billing view with the same card language, spacing, and action rhythm as the rest of the workspace."
        />

        <section className="mt-6 space-y-4">
          {invoices.length ? (
            invoices.map((invoice) => (
              <div
                key={invoice.id}
                className="rounded-[1.7rem] border border-slate-200/90 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(248,250,252,0.92))] p-6 shadow-[0_14px_35px_rgba(148,163,184,0.12)]"
              >
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <p className="text-xl font-semibold text-slate-950">
                      {invoice.invoiceNumber}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {patientMap.get(invoice.patientId)?.label || 'Patient'}
                    </p>
                    <div className="mt-4 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
                      <p>Date: {new Date(invoice.invoiceDate).toLocaleDateString()}</p>
                      <p>Payment: {invoice.paymentMethod || 'Not specified'}</p>
                      <p>Subtotal: {formatETB(invoice.subtotal)}</p>
                      <p>Tax: {formatETB(invoice.tax)}</p>
                    </div>
                    <p className="mt-3 text-sm text-slate-500">
                      {invoice.notes || 'No billing notes attached.'}
                    </p>
                  </div>

                  <div className="flex flex-col items-start gap-3 lg:items-end">
                    <p className="text-2xl font-semibold text-slate-950">
                      {formatETB(invoice.total)}
                    </p>
                    <StatusBadge
                      label={invoice.status}
                      tone={getStatusTone('invoice', invoice.status)}
                    />
                    <form
                      action={async (formData) => {
                        'use server'
                        await updateInvoiceStatus(
                          String(formData.get('id')),
                          String(formData.get('status'))
                        )
                      }}
                      className="flex flex-wrap gap-2"
                    >
                      <input type="hidden" name="id" value={invoice.id} />
                      <Button
                        type="submit"
                        name="status"
                        value="pending"
                        variant="outline"
                        className="rounded-full"
                      >
                        Pending
                      </Button>
                      <Button
                        type="submit"
                        name="status"
                        value="paid"
                        className="rounded-full bg-emerald-600 text-white hover:bg-emerald-700"
                      >
                        Mark paid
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
            ))
          ) : (
            <EmptyState
              icon={<Receipt className="h-7 w-7" />}
              title="No invoices created yet"
              description="Start with a patient bill and the payment flow will appear here."
            />
          )}
        </section>
      </Surface>
    </AppShell>
  )
}
