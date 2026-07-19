import Link from 'next/link'
import { AlertTriangle, PackagePlus, Pill } from 'lucide-react'

import {
  getExpiredMedicines,
  getLowStockMedicines,
  getMedicines,
} from '@/app/actions/pharmacy'
import { AppShell } from '@/components/app-shell'
import { MetricCard } from '@/components/metric-card'
import { StatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'
import {
  formatETB,
  formatDateEthiopian,
  getMedicineExpiryStatus,
} from '@/lib/localization'

export default async function MedicinesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>
}) {
  const params = await searchParams
  const [medicines, lowStock, expired] = await Promise.all([
    getMedicines(),
    getLowStockMedicines(),
    getExpiredMedicines(),
  ])

  const filter = params.filter
  const list =
    filter === 'low-stock'
      ? lowStock
      : filter === 'expired'
        ? expired
        : medicines

  return (
    <AppShell
      currentPath="/medicines"
      title="Inventory Desk"
      subtitle="Monitor batch health, pricing, stock levels, and replenishment risk across your dispensary."
      actions={
        <>
          <Link href="/medicines?filter=low-stock">
            <Button variant="outline" className="rounded-full px-5">
              <AlertTriangle className="mr-2 h-4 w-4" />
              Low stock
            </Button>
          </Link>
          <Link href="/medicines/new">
            <Button className="rounded-full bg-slate-950 px-5 text-white hover:bg-slate-800">
              <PackagePlus className="mr-2 h-4 w-4" />
              Add medicine
            </Button>
          </Link>
        </>
      }
    >
      <section className="grid gap-4 md:grid-cols-3">
        <MetricCard
          label="Catalog"
          value={medicines.length}
          hint="Tracked medicines"
          tone="emerald"
        />
        <MetricCard
          label="Low Stock"
          value={lowStock.length}
          hint="Below reorder threshold"
          tone="amber"
        />
        <MetricCard
          label="Expired"
          value={expired.length}
          hint="Needs review or disposal"
          tone="rose"
        />
      </section>

      <section className="mt-8 rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 pb-5">
          <Link href="/medicines">
            <Button
              variant={filter ? 'outline' : 'default'}
              className="rounded-full"
            >
              All stock
            </Button>
          </Link>
          <Link href="/medicines?filter=low-stock">
            <Button
              variant={filter === 'low-stock' ? 'default' : 'outline'}
              className="rounded-full"
            >
              Low stock
            </Button>
          </Link>
          <Link href="/medicines?filter=expired">
            <Button
              variant={filter === 'expired' ? 'default' : 'outline'}
              className="rounded-full"
            >
              Expired
            </Button>
          </Link>
        </div>

        <div className="mt-6 grid gap-4">
          {list.length ? (
            list.map((medicine) => {
              const expiry = getMedicineExpiryStatus(medicine.expiryDate)

              return (
                <div
                  key={medicine.id}
                  className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5"
                >
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex items-start gap-4">
                      <div className="rounded-[1.25rem] bg-emerald-100 p-3 text-emerald-700">
                        <Pill className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xl font-semibold text-slate-950">
                          {medicine.name}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {medicine.genericName || 'Generic name not set'}
                        </p>
                        <p className="mt-2 text-sm text-slate-600">
                          {medicine.category || 'General'} • {medicine.dosage || 'No dosage'}{' '}
                          {medicine.strength || ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <StatusBadge
                        label={
                          medicine.quantity < medicine.reorderLevel
                            ? 'low stock'
                            : 'in stock'
                        }
                        tone={
                          medicine.quantity < medicine.reorderLevel ? 'yellow' : 'green'
                        }
                      />
                      <StatusBadge
                        label={expiry.status.replace('-', ' ')}
                        tone={
                          expiry.status === 'expired'
                            ? 'red'
                            : expiry.status === 'expiring-soon'
                              ? 'yellow'
                              : 'blue'
                        }
                      />
                    </div>
                  </div>

                  <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                    <div>
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                        Price
                      </p>
                      <p className="mt-1 font-medium text-slate-900">
                        {formatETB(medicine.unitPrice)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                        Quantity
                      </p>
                      <p className="mt-1 font-medium text-slate-900">
                        {medicine.quantity}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                        Reorder Level
                      </p>
                      <p className="mt-1 font-medium text-slate-900">
                        {medicine.reorderLevel}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                        Batch
                      </p>
                      <p className="mt-1 font-medium text-slate-900">
                        {medicine.batchNumber || 'Not set'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                        Expiry
                      </p>
                      <p className="mt-1 font-medium text-slate-900">
                        {medicine.expiryDate
                          ? formatDateEthiopian(medicine.expiryDate)
                          : 'Not set'}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })
          ) : (
            <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
              <h3 className="text-xl font-semibold text-slate-950">
                No medicines match this view
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Add stock or switch the filter to inspect a different slice of
                inventory.
              </p>
            </div>
          )}
        </div>
      </section>
    </AppShell>
  )
}
