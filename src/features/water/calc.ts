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

/** Longest run of days that reached the goal, anywhere in the log */
export function bestStreak(log: DrinkLog, goal: number) {
  const days = Object.keys(log).sort()
  let best = 0
  let run = 0
  let previous: Date | null = null
  for (const key of days) {
    const [y, m, d] = key.split('-').map(Number)
    const date = new Date(y!, m! - 1, d!)
    const met = dayTotal(log, key) >= goal
    const next = previous && Math.round((date.getTime() - previous.getTime()) / 86_400_000) === 1
    run = met ? (next ? run + 1 : 1) : 0
    best = Math.max(best, run)
    previous = date
  }
  return best
}

export type ReminderPlan = { start: string; end: string; everyMinutes: number }
export const DEFAULT_REMINDER_PLAN: ReminderPlan = {
  start: '08:00',
  end: '21:00',
  everyMinutes: 120,
}
export const REMINDER_STARTS = ['06:00', '07:00', '08:00', '09:00', '10:00'] as const
export const REMINDER_ENDS = ['19:00', '20:00', '21:00', '22:00', '23:00'] as const
export const REMINDER_INTERVALS = [60, 90, 120, 180] as const

const toMinutes = (time: string) => {
  const [h = 0, m = 0] = time.split(':').map(Number)
  return h * 60 + m
}
const toTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`

/** Reminder times ("HH:MM") from wake-up to bedtime at a fixed interval */
export function reminderTimes({ start, end, everyMinutes }: ReminderPlan) {
  const times: string[] = []
  for (let at = toMinutes(start); at <= toMinutes(end); at += everyMinutes) times.push(toTime(at))
  return times
}

/** Above this a day's water is a lot for most adults (kept above any goal the app suggests) */
export const DAY_CAUTION_ML = 5000
/** Drinking more than this within an hour is too fast for the kidneys to keep up */
export const HOUR_CAUTION_ML = 1000
/** How far past the goal before a gentle "that's plenty" note */
export const PLENTY_OVER_ML = 1000

export type HydrationNote = 'tooMuch' | 'fast' | 'plenty'

/**
 * A caution for today's drinking, most serious first: a very large day, a lot within the last
 * hour, or simply well past the goal. Gentle reminders, not medical advice.
 */
export function hydrationNote(
  drinks: readonly Drink[],
  goal: number,
  now = new Date(),
): HydrationNote | null {
  const total = drinks.reduce((sum, drink) => sum + drink.ml, 0)
  const lastHour = drinks
    .filter((drink) => now.getTime() - drink.at <= 3_600_000)
    .reduce((sum, drink) => sum + drink.ml, 0)
  if (total > DAY_CAUTION_ML && total > goal + PLENTY_OVER_ML) return 'tooMuch'
  if (lastHour > HOUR_CAUTION_ML) return 'fast'
  if (total >= goal + PLENTY_OVER_ML) return 'plenty'
  return null
}
