import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getAppointments } from '../actions/pharmacy'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Plus, Clock } from 'lucide-react'

export default async function AppointmentsPage() {
  if (process.env.NODE_ENV === 'development') {
    try {
      // eslint-disable-next-line no-console
      console.log('[v0] AppointmentsPage - fetching appointments')
    } catch (e) {}
  }
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    redirect('/sign-in')
  }

  const appointmentsList = await getAppointments()

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 p-8">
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
                Appointments
              </h1>
              <p className="text-gray-600">Manage patient appointments</p>
            </div>
            <Link href="/appointments/new">
              <Button className="bg-purple-600 hover:bg-purple-700 gap-2">
                <Plus className="w-5 h-5" />
                Schedule Appointment
              </Button>
            </Link>
          </div>
        </div>

        {/* Appointments List */}
        {appointmentsList.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <Clock className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600 text-lg mb-4">
              No appointments scheduled yet.
            </p>
            <Link href="/appointments/new">
              <Button className="bg-purple-600 hover:bg-purple-700">
                Schedule First Appointment
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {appointmentsList.map((appointment) => (
              <div
                key={appointment.id}
                className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-all"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">
                      Appointment ID: {appointment.id}
                    </p>
                    <p className="font-semibold text-gray-900">
                      {new Date(
                        appointment.appointmentDate
                      ).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                    <p className="text-gray-600">
                      {new Date(
                        appointment.appointmentDate
                      ).toLocaleTimeString()}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      appointment.status === 'completed'
                        ? 'bg-green-100 text-green-800'
                        : appointment.status === 'cancelled'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {appointment.status.charAt(0).toUpperCase() +
                      appointment.status.slice(1)}
                  </span>
                </div>
                {appointment.notes && (
                  <p className="text-gray-600 text-sm mt-3">
                    Notes: {appointment.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
