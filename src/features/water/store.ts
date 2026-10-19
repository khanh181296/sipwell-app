import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { zustandStorage } from '@/lib/storage'
import { localDateKey } from '@/lib/utils'

import { DEFAULT_GOAL_ML, type DrinkLog } from './calc'

type WaterState = {
  goalMl: number
  log: DrinkLog
  setGoal: (ml: number) => void
  add: (ml: number, now?: Date) => void
  /** Removes today's last drink */
  undo: (now?: Date) => void
}

export const useWaterStore = create<WaterState>()(
  persist(
    (set, get) => ({
      goalMl: DEFAULT_GOAL_ML,
      log: {},
      setGoal: (goalMl) => set({ goalMl }),
      add: (ml, now = new Date()) => {
        const day = localDateKey(now)
        const drinks = get().log[day] ?? []
        set({
          log: {
            ...get().log,
            [day]: [...drinks, { id: `${now.getTime()}`, ml, at: now.getTime() }],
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
    { name: 'water', storage: createJSONStorage(() => zustandStorage) },
  ),
)
