import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getMedicines, getLowStockMedicines } from '../actions/pharmacy'
import { formatETB, getMedicineExpiryStatus } from '@/lib/localization'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Plus, AlertTriangle, TrendingDown } from 'lucide-react'

export default async function MedicinesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>
}) {
  if (process.env.NODE_ENV === 'development') {
    try {
      // eslint-disable-next-line no-console
      console.log('[v0] MedicinesPage - fetching medicines')
    } catch (e) {}
  }
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    redirect('/sign-in')
  }

  const params = await searchParams
  const filter = params?.filter

  let medicinesList = await getMedicines()

  if (filter === 'low-stock') {
    medicinesList = await getLowStockMedicines()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link href="/">
            <Button variant="outline" className="mb-4 gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Button>
          </Link>
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                Medicines Inventory
              </h1>
              <p className="text-gray-600">
                Manage medicine stock and information
              </p>
            </div>
            <Link href="/medicines/new">
              <Button className="bg-green-600 hover:bg-green-700 gap-2">
                <Plus className="w-5 h-5" />
                Add Medicine
              </Button>
            </Link>
          </div>
        </div>

        {/* Medicines List */}
        {medicinesList.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <p className="text-gray-600 text-lg mb-4">
              No medicines found. Start by adding a new medicine.
            </p>
            <Link href="/medicines/new">
              <Button className="bg-green-600 hover:bg-green-700">
                Add First Medicine
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {medicinesList.map((medicine) => {
              const isLowStock = (medicine.quantity ?? 0) < (medicine.reorderLevel ?? 10)
              const isExpired =
                medicine.expiryDate &&
                new Date(medicine.expiryDate) < new Date()

              return (
                <div
                  key={medicine.id}
                  className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-all"
                >
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
                    {/* Medicine Info */}
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">
                        {medicine.name}
                      </h3>
                      {medicine.genericName && (
                        <p className="text-sm text-gray-600">
                          Generic: {medicine.genericName}
                        </p>
                      )}
                      {medicine.manufacturer && (
                        <p className="text-xs text-gray-500">
                          {medicine.manufacturer}
                        </p>
                      )}
                    </div>

                    {/* Dosage & Strength */}
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Dosage</p>
                      <p className="font-semibold text-gray-900">
                        {medicine.dosage || '-'} {medicine.strength || ''}
                      </p>
                      {medicine.category && (
                        <p className="text-xs text-gray-500 mt-1">
                          Category: {medicine.category}
                        </p>
                      )}
                    </div>

                    {/* Stock Level */}
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Stock Level</p>
                      <div className="flex items-center gap-2">
                        <p
                          className={`font-semibold text-lg ${
                            isLowStock
                              ? 'text-red-600'
                              : 'text-green-600'
                          }`}
                        >
                          {medicine.quantity}
                        </p>
                        {isLowStock && (
                          <AlertTriangle className="w-5 h-5 text-red-500" />
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Reorder at: {medicine.reorderLevel}
                      </p>
                    </div>

                    {/* Price & Expiry */}
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Unit Price</p>
                      <p className="font-semibold text-gray-900">
                        {formatETB(medicine.unitPrice)}
                      </p>
                      {medicine.expiryDate && (
                        <>
                          <p className="text-sm text-gray-600 mt-2 mb-1">
                            Expiry
                          </p>
                          <p
                            className={`text-sm ${
                              isExpired
                                ? 'text-red-600 font-semibold'
                                : 'text-gray-900'
                            }`}
                          >
                            {new Date(
                              medicine.expiryDate
                            ).toLocaleDateString('en-ET')}
                            {isExpired && (
                              <span className="ml-2 text-red-600">
                                (Expired)
                              </span>
                            )}
                          </p>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Batch Number */}
                  {medicine.batchNumber && (
                    <p className="text-xs text-gray-500 mt-4">
                      Batch: {medicine.batchNumber}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
