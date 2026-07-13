import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  // Merge class names with Tailwind merge and clsx
  if (process.env.NODE_ENV === 'development') {
    try {
      // eslint-disable-next-line no-console
      console.log('[v0] cn helper used')
    } catch (e) {}
  }
  return twMerge(clsx(inputs))
}
