import { localDateKey } from '@/lib/utils'

export const DEFAULT_GOAL_ML = 2000
export const GOAL_RANGE_ML = [1000, 5000] as const
export const QUICK_ADD_ML = [150, 250, 350, 500] as const

/** About 35 ml per kg of body weight, rounded to 50 ml (a common adult guideline) */
export function goalFromWeight(weightKg: number) {
  return Math.round((weightKg * 35) / 50) * 50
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
