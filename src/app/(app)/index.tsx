import * as Haptics from 'expo-haptics'
import { router } from 'expo-router'
import { Undo2 } from 'lucide-react-native'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, useWindowDimensions, View } from 'react-native'

import { toast } from '@/components/feedback'
import { Confetti, CountUp } from '@/components/motion'
import { Button, Screen, Text } from '@/components/ui'
import { appReminders, useAppStore } from '@/features/app'
import {
  Cup,
  dayTotal,
  Droplet,
  hydrationNote,
  lastDays,
  Ocean,
  QUICK_ADD_ML,
  streak,
  useWaterStore,
  Vessel,
} from '@/features/water'
import { analytics } from '@/lib/analytics'
import { scheduleReminders } from '@/lib/reminders'
import { playEffect } from '@/lib/sound'
import { localDateKey } from '@/lib/utils'

export default function HomeScreen() {
  const { t, i18n } = useTranslation()
  const log = useWaterStore((state) => state.log)
  const goal = useWaterStore((state) => state.goalMl)
  const { add, undo } = useWaterStore.getState()
  const [burst, setBurst] = useState(0)
  const [drop, setDrop] = useState(0)
  const { width } = useWindowDimensions()
  const today = localDateKey()
  const total = dayTotal(log, today)
  const week = useMemo(() => lastDays(log), [log])
  const days = streak(log, goal)
  const left = Math.max(0, goal - total)
  const note = hydrationNote(log[today] ?? [], goal)

  const drink = (ml: number) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    playEffect(ml >= 350 ? 'gulp' : 'drop')
    setDrop((value) => value + 1)
    const before = total
    add(ml)
    analytics.track({ name: 'water_added', ml })
    const after = hydrationNote(useWaterStore.getState().log[today] ?? [], goal)
    if ((after === 'fast' || after === 'tooMuch') && after !== note)
      toast.info(t(`water.notes.${after}`))
    if (before < goal && before + ml >= goal) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      playEffect('fanfare')
      setBurst((value) => value + 1)
      // Goal reached: keep the rest of today quiet
      if (useAppStore.getState().remindersEnabled) void scheduleReminders(appReminders())
    }
  }

  return (
    <Screen scroll contentClassName="gap-5">
      <View className="flex-row items-end justify-between">
        <Text variant="h1">{t('water.title')}</Text>
        {days > 0 && (
          <Text variant="label" tone="primary">
            🔥 {t('water.streak', { count: days })}
          </Text>
        )}
      </View>

      <Ocean width={width - 32} height={360}>
        {burst > 0 && <Confetti burstKey={String(burst)} emojis={['💧', '✨', '🐠', '🫧']} />}
        <Cup progress={total / goal} />
        <Droplet dropKey={drop} />
        <View className="mt-3 items-center">
          <View className="flex-row items-baseline gap-1">
            <CountUp value={total} className="font-nunito-black text-4xl text-white" />
            <Text className="text-lg text-white/90">/ {goal.toLocaleString(i18n.language)} ml</Text>
          </View>
          <Text className="font-nunito-semibold text-white/90">
            {left ? t('water.left', { ml: left.toLocaleString(i18n.language) }) : t('water.done')}
          </Text>
        </View>
      </Ocean>

      {note && (
        <View
          testID="hydration-note"
          className={
            note === 'plenty'
              ? 'gap-1 rounded-3xl bg-secondary p-4'
              : 'gap-1 rounded-3xl border-2 border-coral bg-coral/15 p-4'
          }
        >
          <Text className="font-nunito-bold leading-6">{t(`water.notes.${note}`)}</Text>
          <Text variant="caption" tone="muted">
            {t('water.notMedical')}
          </Text>
        </View>
      )}

      <View className="flex-row gap-2.5">
        {QUICK_ADD_ML.map((ml) => (
          <Pressable
            key={ml}
            accessibilityRole="button"
            accessibilityLabel={t('water.add', { ml })}
            onPress={() => drink(ml)}
            testID={`add-${ml}`}
            className="flex-1 items-center gap-1 rounded-3xl border-2 border-secondary bg-card pb-3 pt-2 active:scale-90 active:bg-secondary"
          >
            <Vessel ml={ml} />
            <Text className="font-nunito-black text-sm text-primary">+{ml}</Text>
            <Text variant="caption" tone="muted">
              ml
            </Text>
          </Pressable>
        ))}
      </View>

      {total > 0 && (
        <Button
          variant="ghost"
          icon={Undo2}
          label={t('water.undo')}
          onPress={() => undo()}
          testID="undo"
        />
      )}

      <View className="gap-3 rounded-3xl border border-border bg-card p-4">
        <Text variant="h3">{t('water.week')}</Text>
        <View className="h-28 flex-row items-end justify-between gap-2">
          {week.map((day) => (
            <View key={day.key} className="flex-1 items-center gap-1">
              <View className="h-20 w-full justify-end overflow-hidden rounded-lg bg-muted">
                <View
                  className={day.ml >= goal ? 'bg-aqua' : 'bg-primary/50'}
                  style={{ height: `${Math.min(100, (day.ml / goal) * 100)}%` }}
                />
              </View>
              <Text variant="caption" tone="muted">
                {new Intl.DateTimeFormat(i18n.language, { weekday: 'narrow' }).format(day.date)}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/goal')}
        className="flex-row items-center gap-3 rounded-3xl bg-secondary p-4 active:opacity-70"
      >
        <Text className="text-2xl">🎯</Text>
        <Text variant="label" className="flex-1">
          {t('water.goalLink', { ml: goal.toLocaleString(i18n.language) })}
        </Text>
        <Text tone="primary">›</Text>
      </Pressable>
    </Screen>
  )
}
