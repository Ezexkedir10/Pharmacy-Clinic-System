import { getMedicineOptions, getPatientOptions } from '@/app/actions/pharmacy'

import { InvoiceCreator } from './invoice-creator'

export default async function NewInvoicePage() {
  const [patients, medicines] = await Promise.all([
    getPatientOptions(),
    getMedicineOptions(),
  ])

  return <InvoiceCreator patients={patients} medicines={medicines} />
}
