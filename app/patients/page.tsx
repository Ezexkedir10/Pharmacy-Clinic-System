import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPatients } from '../actions/pharmacy'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Plus, Phone, Mail, MapPin } from 'lucide-react'

export default async function PatientsPage() {
  if (process.env.NODE_ENV === 'development') {
    try {
      // eslint-disable-next-line no-console
      console.log('[v0] PatientsPage - fetching patients')
    } catch (e) {}
  }
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    redirect('/sign-in')
  }

  const patientsList = await getPatients()

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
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
                Patients Management
              </h1>
              <p className="text-gray-600">
                Manage all patient records and information
              </p>
            </div>
            <Link href="/patients/new">
              <Button className="bg-blue-600 hover:bg-blue-700 gap-2">
                <Plus className="w-5 h-5" />
                Add New Patient
              </Button>
            </Link>
          </div>
        </div>

        {/* Patients List */}
        {patientsList.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <p className="text-gray-600 text-lg mb-4">
              No patients found. Start by adding a new patient.
            </p>
            <Link href="/patients/new">
              <Button className="bg-blue-600 hover:bg-blue-700">
                Add First Patient
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {patientsList.map((patient) => (
              <Link key={patient.id} href={`/patients/${patient.id}`}>
                <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-all hover:scale-105 cursor-pointer h-full">
                  <div className="mb-4">
                    <h3 className="text-xl font-bold text-gray-900">
                      {patient.firstName} {patient.lastName}
                    </h3>
                    <p className="text-gray-600 text-sm">
                      {patient.gender
                        ? `${patient.gender} • `
                        : ''}
                      {patient.dateOfBirth
                        ? new Date(patient.dateOfBirth).toLocaleDateString()
                        : 'DOB not set'}
                    </p>
                  </div>

                  <div className="space-y-2 text-sm text-gray-700">
                    {patient.phoneNumber && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-blue-600 flex-shrink-0" />
                        <span>{patient.phoneNumber}</span>
                      </div>
                    )}
                    {patient.email && (
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-blue-600 flex-shrink-0" />
                        <span className="truncate">{patient.email}</span>
                      </div>
                    )}
                    {patient.city && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-blue-600 flex-shrink-0" />
                        <span>
                          {patient.city}
                          {patient.region ? `, ${patient.region}` : ''}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="text-xs text-gray-500">
                      Added:{' '}
                      {new Date(patient.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
