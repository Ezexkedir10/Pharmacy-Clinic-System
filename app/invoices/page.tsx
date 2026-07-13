import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getInvoices } from '../actions/pharmacy'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Plus, FileText } from 'lucide-react'

export default async function InvoicesPage() {
  if (process.env.NODE_ENV === 'development') {
    try {
      // eslint-disable-next-line no-console
      console.log('[v0] InvoicesPage - fetching invoices')
    } catch (e) {}
  }
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    redirect('/sign-in')
  }

  const invoicesList = await getInvoices()

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-100 p-8">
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
                Invoices
              </h1>
              <p className="text-gray-600">Manage and track invoices</p>
            </div>
            <Link href="/invoices/new">
              <Button className="bg-orange-600 hover:bg-orange-700 gap-2">
                <Plus className="w-5 h-5" />
                Create Invoice
              </Button>
            </Link>
          </div>
        </div>

        {/* Invoices List */}
        {invoicesList.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <FileText className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600 text-lg mb-4">
              No invoices created yet.
            </p>
            <Link href="/invoices/new">
              <Button className="bg-orange-600 hover:bg-orange-700">
                Create First Invoice
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {invoicesList.map((invoice) => (
              <div
                key={invoice.id}
                className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-all"
              >
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Invoice Number</p>
                    <p className="font-semibold text-gray-900">
                      {invoice.invoiceNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Date</p>
                    <p className="font-semibold text-gray-900">
                      {new Date(invoice.invoiceDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Total Amount</p>
                    <p className="font-semibold text-gray-900 text-lg">
                      ETB {parseFloat(invoice.total).toFixed(2)}
                    </p>
                  </div>
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Status</p>
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium inline-block ${
                          invoice.status === 'paid'
                            ? 'bg-green-100 text-green-800'
                            : invoice.status === 'overdue'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {invoice.status.charAt(0).toUpperCase() +
                          invoice.status.slice(1)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
