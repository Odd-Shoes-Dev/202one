import { connection } from 'next/server'
import { db } from '@/lib/adapters/db'
import { plans, type StudioCatalog, type StudioPlan } from './studio-quote'

export async function studioCatalog(): Promise<StudioCatalog> {
  await connection()
  const [tiers, promotions] = await Promise.all([db.listPricing(), db.listActivePromotions()])
  const available: StudioCatalog['plans'] = { ...plans }
  for (const row of tiers) {
    if (!Object.hasOwn(plans, row.tier)) continue
    const key = row.tier as StudioPlan
    available[key] = { ...plans[key], hourly: row.rate, description: row.description, note: row.note, tagline: row.tagline }
  }
  return {
    plans: available,
    promotions: promotions.map(({ name, applies_to, discount_type, discount_value, badge_label }) =>
      ({ name, applies_to, discount_type, discount_value, badge_label })),
  }
}
