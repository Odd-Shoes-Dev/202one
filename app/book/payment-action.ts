'use server'

import { pesapalConfig } from '@/lib/pesapal'
import { cancelStudioPayment, paymentBookingId, readStudioPayment, startStudioPayment } from '@/lib/studio-payments'

export async function openStudioCheckout(input: Parameters<typeof startStudioPayment>[1]): ReturnType<typeof startStudioPayment> {
  const config = pesapalConfig()
  if (!config) return { error: 'Online payment is temporarily unavailable.' }

  try {
    return await startStudioPayment(config, input)
  } catch {
    console.error('Could not start the Pesapal studio checkout')
    return { error: 'We could not open checkout. Please try again.' }
  }
}

export async function checkStudioCheckout(reference: string) {
  if (!pesapalConfig()) return { ended: true }
  const id = typeof reference === 'string' && paymentBookingId(reference)
  if (!id) return { ended: false }

  const payment = await readStudioPayment(id)
  return { ended: Boolean(payment && (payment.state !== 'pending' || payment.booking_status !== 'pending')) }
}

export async function closeStudioCheckout(reference: string, cancelToken: string, reason: 'customer' | 'timeout') {
  const config = pesapalConfig()
  if (!config || typeof reference !== 'string' || typeof cancelToken !== 'string' || (reason !== 'customer' && reason !== 'timeout')) {
    return { status: 'unavailable' } as const
  }
  try {
    return await cancelStudioPayment(config, reference, cancelToken, reason)
  } catch {
    console.error('Could not finish the Pesapal checkout cancellation')
    return { status: 'unavailable' } as const
  }
}
