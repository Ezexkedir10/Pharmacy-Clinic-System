/**
 * Localization utilities for Ethiopian pharmacy system
 */

// Ethiopian regions
export const ETHIOPIAN_REGIONS = [
  'Addis Ababa',
  'Afar',
  'Amhara',
  'Benishangul-Gumuz',
  'Dire Dawa',
  'Gambela',
  'Harari',
  'Oromia',
  'SNNPR (Southern Nations)',
  'Somali',
  'Tigray',
]

// Currency formatting
export const formatETB = (amount: number | string): string => {
  if (process.env.NODE_ENV === 'development') {
    try {
      // eslint-disable-next-line no-console
      console.log('[v0] formatETB called with', amount)
    } catch (e) {}
  }
  const num = typeof amount === 'string' ? parseFloat(amount) : amount
  return new Intl.NumberFormat('en-ET', {
    style: 'currency',
    currency: 'ETB',
    minimumFractionDigits: 2,
  }).format(num)
}

// Phone number validation for Ethiopian numbers
export const isValidEthiopianPhone = (phoneNumber: string): boolean => {
  // Ethiopian phone numbers start with +251 or 0
  // Pattern: +251-9-XX-XXX-XXXX or 09XXXXXXXXX or +251912345678
  const patterns = [
    /^\+251\d{9}$/, // +251 followed by 9 digits
    /^0\d{9}$/, // 0 followed by 9 digits
    /^(\+251|0)9\d{8}$/, // Mobile format
  ]

  return patterns.some((pattern) => pattern.test(phoneNumber.replace(/[-\s]/g, '')))
}

// Format phone number to standard format
export const formatEthiopianPhone = (phoneNumber: string): string => {
  const cleaned = phoneNumber.replace(/\D/g, '')

  // If it starts with 251 (Ethiopia country code)
  if (cleaned.startsWith('251')) {
    return `+${cleaned.slice(0, 3)} ${cleaned.slice(3, 4)} ${cleaned.slice(4, 6)} ${cleaned.slice(6, 9)} ${cleaned.slice(9)}`
  }

  // If it starts with 0
  if (cleaned.startsWith('0')) {
    return cleaned
  }

  return phoneNumber
}

// Date formatting for Ethiopian context
export const formatDateEthiopian = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString('en-ET', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

// Get age from date of birth
export const getAge = (dateOfBirth: Date | string): number => {
  const dob = typeof dateOfBirth === 'string' ? new Date(dateOfBirth) : dateOfBirth
  const today = new Date()
  let age = today.getFullYear() - dob.getFullYear()
  const monthDiff = today.getMonth() - dob.getMonth()

  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < dob.getDate())
  ) {
    age--
  }

  return age
}

// Medicine expiry status
export const getMedicineExpiryStatus = (expiryDate: Date | string | null): {
  status: 'valid' | 'expiring-soon' | 'expired'
  daysLeft: number
} => {
  if (!expiryDate) {
    return { status: 'valid', daysLeft: 365 }
  }

  const expiry = typeof expiryDate === 'string' ? new Date(expiryDate) : expiryDate
  const today = new Date()
  const timeDiff = expiry.getTime() - today.getTime()
  const daysLeft = Math.ceil(timeDiff / (1000 * 3600 * 24))

  if (daysLeft < 0) {
    return { status: 'expired', daysLeft: 0 }
  }

  if (daysLeft < 90) {
    return { status: 'expiring-soon', daysLeft }
  }

  return { status: 'valid', daysLeft }
}

// Stock level status
export const getStockStatus = (
  quantity: number,
  reorderLevel: number
): {
  status: 'low' | 'sufficient'
  isLow: boolean
} => {
  if (quantity < reorderLevel) {
    return { status: 'low', isLow: true }
  }
  return { status: 'sufficient', isLow: false }
}

// Invoice status colors
export const getInvoiceStatusColor = (
  status: string
): {
  bg: string
  text: string
} => {
  const colors: Record<string, { bg: string; text: string }> = {
    paid: { bg: 'bg-green-100', text: 'text-green-800' },
    pending: { bg: 'bg-yellow-100', text: 'text-yellow-800' },
    overdue: { bg: 'bg-red-100', text: 'text-red-800' },
    cancelled: { bg: 'bg-gray-100', text: 'text-gray-800' },
  }

  return colors[status] || { bg: 'bg-gray-100', text: 'text-gray-800' }
}

// Appointment status colors
export const getAppointmentStatusColor = (
  status: string
): {
  bg: string
  text: string
} => {
  const colors: Record<string, { bg: string; text: string }> = {
    scheduled: { bg: 'bg-blue-100', text: 'text-blue-800' },
    completed: { bg: 'bg-green-100', text: 'text-green-800' },
    cancelled: { bg: 'bg-red-100', text: 'text-red-800' },
    no_show: { bg: 'bg-gray-100', text: 'text-gray-800' },
  }

  return colors[status] || { bg: 'bg-blue-100', text: 'text-blue-800' }
}

// Export PDF functionality helper
export const generateInvoicePDF = async (invoiceData: {
  invoiceNumber: string
  date: string
  patientName: string
  items: Array<{
    description: string
    quantity: number
    unitPrice: number
    total: number
  }>
  subtotal: number
  tax: number
  total: number
}): Promise<string> => {
  // This is a placeholder - in production, use a library like jsPDF or html2pdf
  console.log('Generating PDF for invoice:', invoiceData.invoiceNumber)
  return `Invoice-${invoiceData.invoiceNumber}.pdf`
}

// Validate Ethiopian phone input
export const validatePhoneInput = (
  value: string
): { valid: boolean; message?: string } => {
  if (!value) {
    return { valid: false, message: 'Phone number is required' }
  }

  if (!isValidEthiopianPhone(value)) {
    return {
      valid: false,
      message: 'Please enter a valid Ethiopian phone number (e.g., +251912345678 or 0912345678)',
    }
  }

  return { valid: true }
}
