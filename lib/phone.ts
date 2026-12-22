export function normalizePhone(input: unknown): string | null {
  if (typeof input !== 'string' || input.length > 40 || !/^[+\d\s()-]+$/.test(input)) return null
  let number = input.replace(/[\s()-]/g, '')
  if (/^0[1-9]\d{8}$/.test(number)) number = `+256${number.slice(1)}`
  if (/^256[1-9]\d{8}$/.test(number)) number = `+${number}`
  return /^\+[1-9]\d{7,14}$/.test(number) ? number : null
}

export function whatsAppUrl(phone: string) {
  return `https://wa.me/${phone.replace(/\D/g, '')}`
}
