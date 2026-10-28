import * as Haptics from 'expo-haptics'
import { router } from 'expo-router'
import { Undo2 } from 'lucide-react-native'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'

import { Confetti, CountUp } from '@/components/motion'
import { Button, Screen, Text } from '@/components/ui'
import { appReminders, useAppStore } from '@/features/app'
import { Cup, dayTotal, lastDays, QUICK_ADD_ML, streak, useWaterStore } from '@/features/water'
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
  const today = localDateKey()
  const total = dayTotal(log, today)
  const week = useMemo(() => lastDays(log), [log])
  const days = streak(log, goal)
  const left = Math.max(0, goal - total)

  const drink = (ml: number) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    playEffect('tap')
    const before = total
    add(ml)
    analytics.track({ name: 'water_added', ml })
    if (before < goal && before + ml >= goal) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      playEffect('win')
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

      <View className="items-center gap-4 rounded-3xl bg-primary p-6">
        {burst > 0 && <Confetti burstKey={String(burst)} emojis={['💧', '✨', '💙', '🎉']} />}
        <Cup progress={total / goal} />
        <View className="items-center">
          <View className="flex-row items-baseline gap-1">
            <CountUp value={total} className="text-4xl font-extrabold text-primary-foreground" />
            <Text className="text-lg text-primary-foreground">
              / {goal.toLocaleString(i18n.language)} ml
            </Text>
          </View>
          <Text className="text-primary-foreground">
            {left ? t('water.left', { ml: left.toLocaleString(i18n.language) }) : t('water.done')}
          </Text>
        </View>
      </View>

      <View className="flex-row flex-wrap gap-3">
        {QUICK_ADD_ML.map((ml) => (
          <Pressable
            key={ml}
            accessibilityRole="button"
            accessibilityLabel={t('water.add', { ml })}
            onPress={() => drink(ml)}
            testID={`add-${ml}`}
            className="min-w-[45%] flex-1 items-center gap-1 rounded-2xl border border-border bg-card py-4 active:scale-95"
          >
            <Text className="text-3xl">
              {ml >= 500 ? '🍶' : ml >= 350 ? '🥤' : ml >= 250 ? '🥛' : '☕'}
            </Text>
            <Text variant="label">+{ml} ml</Text>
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

      <View className="gap-3 rounded-2xl border border-border bg-card p-4">
        <Text variant="h3">{t('water.week')}</Text>
        <View className="h-28 flex-row items-end justify-between gap-2">
          {week.map((day) => (
            <View key={day.key} className="flex-1 items-center gap-1">
              <View className="h-20 w-full justify-end overflow-hidden rounded-lg bg-muted">
                <View
                  className={day.ml >= goal ? 'bg-primary' : 'bg-primary/50'}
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
        className="flex-row items-center gap-3 rounded-2xl bg-secondary p-4 active:opacity-70"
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
