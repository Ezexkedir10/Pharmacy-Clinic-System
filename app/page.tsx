import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getDashboardStats } from './actions/pharmacy'
import Link from 'next/link'
import {
  Users,
  Pill,
  Calendar,
  FileText,
  AlertTriangle,
  LogOut,
} from 'lucide-react'
import { Button } from '@/components/ui/button'

export default async function Dashboard() {
  if (process.env.NODE_ENV === 'development') {
    try {
      // eslint-disable-next-line no-console
      console.log('[v0] Rendering Dashboard')
    } catch (e) {}
  }
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    redirect('/sign-in')
  }

  const stats = await getDashboardStats()

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Welcome, {session.user.name || 'User'}
            </h1>
            <p className="text-gray-600">
              Pharmacy & Clinic Management System
            </p>
          </div>
          <form
            action={async () => {
              'use server'
              await auth.api.signOut({ headers: await headers() })
              redirect('/sign-in')
            }}
          >
            <Button variant="outline" size="lg" className="gap-2">
              <LogOut className="w-5 h-5" />
              Sign Out
            </Button>
          </form>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Link href="/patients" className="group">
            <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-all group-hover:scale-105">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">
                    Total Patients
                  </p>
                  <p className="text-3xl font-bold text-blue-600 mt-2">
                    {stats.totalPatients}
                  </p>
                </div>
                <Users className="w-12 h-12 text-blue-100" />
              </div>
            </div>
          </Link>

          <Link href="/medicines" className="group">
            <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-all group-hover:scale-105">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">
                    Total Medicines
                  </p>
                  <p className="text-3xl font-bold text-green-600 mt-2">
                    {stats.totalMedicines}
                  </p>
                </div>
                <Pill className="w-12 h-12 text-green-100" />
              </div>
            </div>
          </Link>

          <Link href="/appointments" className="group">
            <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-all group-hover:scale-105">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">
                    Appointments
                  </p>
                  <p className="text-3xl font-bold text-purple-600 mt-2">0</p>
                </div>
                <Calendar className="w-12 h-12 text-purple-100" />
              </div>
            </div>
          </Link>

          <Link href="/invoices" className="group">
            <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-all group-hover:scale-105">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">
                    Pending Invoices
                  </p>
                  <p className="text-3xl font-bold text-orange-600 mt-2">
                    {stats.pendingInvoices}
                  </p>
                </div>
                <FileText className="w-12 h-12 text-orange-100" />
              </div>
            </div>
          </Link>
        </div>

        {/* Alerts */}
        {stats.lowStockCount > 0 && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded mb-8">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-red-500 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-red-900">Low Stock Alert</h3>
                <p className="text-red-700 text-sm mt-1">
                  {stats.lowStockCount} medicine(s) are running low on stock.{' '}
                  <Link
                    href="/medicines?filter=low-stock"
                    className="underline font-semibold hover:text-red-900"
                  >
                    View details
                  </Link>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link href="/patients/new">
              <Button className="w-full bg-blue-600 hover:bg-blue-700">
                <Users className="w-4 h-4 mr-2" />
                New Patient
              </Button>
            </Link>
            <Link href="/medicines/new">
              <Button className="w-full bg-green-600 hover:bg-green-700">
                <Pill className="w-4 h-4 mr-2" />
                Add Medicine
              </Button>
            </Link>
            <Link href="/appointments/new">
              <Button className="w-full bg-purple-600 hover:bg-purple-700">
                <Calendar className="w-4 h-4 mr-2" />
                Schedule Appointment
              </Button>
            </Link>
            <Link href="/invoices/new">
              <Button className="w-full bg-orange-600 hover:bg-orange-700">
                <FileText className="w-4 h-4 mr-2" />
                Create Invoice
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
