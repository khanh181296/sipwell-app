import { BRAND } from '@/brand'
import { dayTotal, reminderTimes, useWaterStore } from '@/features/water'
import { i18n } from '@/lib/i18n'
import { dailyReminders } from '@/lib/reminders'
import { localDateKey } from '@/lib/utils'

/** Android and iOS keep a limited number of scheduled notifications, so stay well under it */
const MAX_SCHEDULED = 60

/**
 * Water reminders from the user's plan for the coming days. Once today's goal is reached, the rest
 * of today stays quiet and reminders start again tomorrow.
 */
export const appReminders = (now = new Date()) => {
  const { reminderPlan, log, goalMl } = useWaterStore.getState()
  const times = reminderTimes(reminderPlan)
  const days = Math.max(1, Math.min(7, Math.floor(MAX_SCHEDULED / Math.max(1, times.length))))
  const reminders = dailyReminders(
    times,
    {
      title: i18n.t('reminders.title', { app: BRAND.name }),
      body: i18n.t('reminders.body', { app: BRAND.name }),
      url: '/',
    },
    now,
    days,
  )
  if (dayTotal(log, localDateKey(now)) < goalMl) return reminders
  const today = localDateKey(now)
  return reminders.filter((reminder) => localDateKey(reminder.date) !== today)
}
