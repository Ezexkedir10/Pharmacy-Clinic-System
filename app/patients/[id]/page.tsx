import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { patients } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Phone, Mail, MapPin, Calendar } from 'lucide-react'

export default async function PatientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    redirect('/sign-in')
  }

  const { id } = await params
  const patient = await db
    .select()
    .from(patients)
    .where(eq(patients.id, id))
    .then((rows) => rows[0])

  if (!patient) {
    redirect('/patients')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <Link href="/patients">
          <Button variant="outline" className="mb-8 gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Patients
          </Button>
        </Link>

        {/* Patient Card */}
        <div className="bg-white rounded-lg shadow-md p-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              {patient.firstName} {patient.lastName}
            </h1>
            {patient.dateOfBirth && (
              <p className="text-gray-600">
                DOB:{' '}
                {new Date(patient.dateOfBirth).toLocaleDateString(
                  'en-US',
                  {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  }
                )}
                {patient.gender && ` • ${patient.gender}`}
              </p>
            )}
          </div>

          {/* Contact Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Contact Information
              </h2>
              <div className="space-y-3">
                {patient.phoneNumber && (
                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-blue-600 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-gray-600">Phone</p>
                      <p className="font-semibold text-gray-900">
                        {patient.phoneNumber}
                      </p>
                    </div>
                  </div>
                )}
                {patient.email && (
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-blue-600 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-gray-600">Email</p>
                      <p className="font-semibold text-gray-900">
                        {patient.email}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Address Information */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Address
              </h2>
              <div className="space-y-3">
                {patient.address && (
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-600">Street Address</p>
                      <p className="font-semibold text-gray-900">
                        {patient.address}
                      </p>
                    </div>
                  </div>
                )}
                {(patient.city || patient.region) && (
                  <div className="flex items-start gap-3 ml-8">
                    <div>
                      <p className="text-sm text-gray-600">City/Region</p>
                      <p className="font-semibold text-gray-900">
                        {patient.city}
                        {patient.region ? `, ${patient.region}` : ''}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Additional Information */}
          <div className="border-t pt-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Patient Information
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b">
                <p className="text-sm text-gray-600">Patient ID</p>
                <p className="font-mono text-sm font-semibold text-gray-900">
                  {patient.id}
                </p>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <p className="text-sm text-gray-600">Member Since</p>
                <p className="text-sm font-semibold text-gray-900">
                  {new Date(patient.createdAt).toLocaleDateString(
                    'en-US',
                    {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    }
                  )}
                </p>
              </div>
              <div className="flex items-center justify-between py-2">
                <p className="text-sm text-gray-600">Last Updated</p>
                <p className="text-sm font-semibold text-gray-900">
                  {new Date(patient.updatedAt).toLocaleDateString(
                    'en-US',
                    {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    }
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mt-8 flex gap-4">
            <Link href={`/prescriptions?patientId=${patient.id}`}>
              <Button className="bg-blue-600 hover:bg-blue-700">
                View Prescriptions
              </Button>
            </Link>
            <Link href={`/appointments?patientId=${patient.id}`}>
              <Button variant="outline">Schedule Appointment</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
