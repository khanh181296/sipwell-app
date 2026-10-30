import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { zustandStorage } from '@/lib/storage'
import { localDateKey } from '@/lib/utils'

import {
  DEFAULT_GOAL_ML,
  DEFAULT_REMINDER_PLAN,
  type DrinkLog,
  type ReminderPlan,
  type WaterActivity,
} from './calc'

/** The same log with every drink's id unique within its day */
export function uniqueIds(log: DrinkLog): DrinkLog {
  return Object.fromEntries(
    Object.entries(log).map(([day, drinks]) => {
      const seen = new Set<string>()
      return [
        day,
        drinks.map((drink, index) => {
          let id = drink.id
          while (seen.has(id)) id = `${drink.id}-${index}`
          seen.add(id)
          return id === drink.id ? drink : { ...drink, id }
        }),
      ]
    }),
  )
}

export type WaterBody = { weightKg?: number; activity: WaterActivity; hot: boolean }

type WaterState = {
  goalMl: number
  log: DrinkLog
  body: WaterBody
  reminderPlan: ReminderPlan
  setGoal: (ml: number) => void
  setReminderPlan: (plan: ReminderPlan) => void
  remove: (day: string, id: string) => void
  setBody: (body: WaterBody) => void
  add: (ml: number, now?: Date) => void
  /** Removes today's last drink */
  undo: (now?: Date) => void
}

export const useWaterStore = create<WaterState>()(
  persist(
    (set, get) => ({
      goalMl: DEFAULT_GOAL_ML,
      log: {},
      body: { activity: 'sedentary', hot: false },
      setGoal: (goalMl) => set({ goalMl }),
      setBody: (body) => set({ body }),
      reminderPlan: DEFAULT_REMINDER_PLAN,
      setReminderPlan: (reminderPlan) => set({ reminderPlan }),
      remove: (day, id) =>
        set({
          log: { ...get().log, [day]: (get().log[day] ?? []).filter((drink) => drink.id !== id) },
        }),
      add: (ml, now = new Date()) => {
        const day = localDateKey(now)
        const drinks = get().log[day] ?? []
        // Two taps in the same millisecond still need their own ids
        let id = `${now.getTime()}`
        while (drinks.some((drink) => drink.id === id)) id = `${id}-${drinks.length}`
        set({
          log: {
            ...get().log,
            [day]: [...drinks, { id, ml, at: now.getTime() }],
          },
        })
      },
      undo: (now = new Date()) => {
        const day = localDateKey(now)
        const drinks = get().log[day] ?? []
        if (!drinks.length) return
        set({ log: { ...get().log, [day]: drinks.slice(0, -1) } })
      },
    }),
    {
      name: 'water',
      storage: createJSONStorage(() => zustandStorage),
      // Older builds could give two quick drinks the same id; make them unique when loading
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<WaterState>
        return { ...current, ...saved, log: uniqueIds(saved.log ?? current.log) }
      },
    },
  ),
)
