import {
  getAppointmentStatusColor,
  getInvoiceStatusColor,
} from '@/lib/localization'

export function getStatusTone(
  kind: 'appointment' | 'invoice' | 'prescription',
  status: string
): 'blue' | 'green' | 'yellow' | 'red' | 'slate' {
  if (kind === 'appointment') {
    const colors = getAppointmentStatusColor(status)
    if (colors.text.includes('green')) return 'green'
    if (colors.text.includes('red')) return 'red'
    if (colors.text.includes('blue')) return 'blue'
    return 'slate'
  }

  if (kind === 'invoice') {
    const colors = getInvoiceStatusColor(status)
    if (colors.text.includes('green')) return 'green'
    if (colors.text.includes('red')) return 'red'
    if (colors.text.includes('yellow')) return 'yellow'
    return 'slate'
  }

  if (status === 'active') return 'blue'
  if (status === 'dispensed') return 'green'
  if (status === 'cancelled') return 'red'
  return 'slate'
}
