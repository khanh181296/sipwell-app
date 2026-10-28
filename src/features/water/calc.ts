import { localDateKey } from '@/lib/utils'

export const DEFAULT_GOAL_ML = 2000
export const GOAL_RANGE_ML = [1000, 5000] as const
export const QUICK_ADD_ML = [150, 250, 350, 500] as const

export type WaterActivity = 'sedentary' | 'light' | 'moderate' | 'active'
export const WATER_ACTIVITIES: readonly WaterActivity[] = [
  'sedentary',
  'light',
  'moderate',
  'active',
]
export const WEIGHT_RANGE_KG = [25, 250] as const

/** Extra water for daily exercise and sweating, on top of the weight-based base */
const ACTIVITY_EXTRA_ML: Record<WaterActivity, number> = {
  sedentary: 0,
  light: 250,
  moderate: 500,
  active: 750,
}
const HOT_EXTRA_ML = 500

/**
 * Daily suggestion from the body: about 33 ml per kg, plus extra for activity and hot weather,
 * rounded to 50 ml and kept inside the goal range. A common adult guideline, not medical advice.
 */
export function goalFromBody(weightKg: number, activity: WaterActivity = 'sedentary', hot = false) {
  const ml = weightKg * 33 + ACTIVITY_EXTRA_ML[activity] + (hot ? HOT_EXTRA_ML : 0)
  const rounded = Math.round(ml / 50) * 50
  return Math.min(GOAL_RANGE_ML[1], Math.max(GOAL_RANGE_ML[0], rounded))
}

export type Drink = { id: string; ml: number; at: number }

/** Drinks per day, keyed by local date (YYYY-MM-DD) */
export type DrinkLog = Record<string, Drink[]>

export const dayTotal = (log: DrinkLog, day: string) =>
  (log[day] ?? []).reduce((sum, drink) => sum + drink.ml, 0)

/** Days in a row, ending today or yesterday, on which the goal was reached */
export function streak(log: DrinkLog, goal: number, now = new Date()) {
  let count = 0
  const day = new Date(now)
  if (dayTotal(log, localDateKey(day)) < goal) day.setDate(day.getDate() - 1)
  while (dayTotal(log, localDateKey(day)) >= goal) {
    count++
    day.setDate(day.getDate() - 1)
  }
  return count
}

/** The last `days` days, oldest first, with each day's total */
export function lastDays(log: DrinkLog, days = 7, now = new Date()) {
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(now)
    date.setDate(now.getDate() - (days - 1 - index))
    const key = localDateKey(date)
    return { key, date, ml: dayTotal(log, key) }
  })
}
