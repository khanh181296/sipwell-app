import * as Haptics from 'expo-haptics'
import { X } from 'lucide-react-native'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'
import Animated, { FadeInDown } from 'react-native-reanimated'

import { Icon, Screen, SegmentedControl, Text } from '@/components/ui'
import { bestStreak, lastDays, streak, useWaterStore } from '@/features/water'
import { playEffect } from '@/lib/sound'
import { localDateKey } from '@/lib/utils'

type Range = '7' | '30'

export default function StatsScreen() {
  const { t, i18n } = useTranslation()
  const log = useWaterStore((state) => state.log)
  const goal = useWaterStore((state) => state.goalMl)
  const [range, setRange] = useState<Range>('7')
  const days = useMemo(() => lastDays(log, Number(range)), [log, range])
  const today = localDateKey()
  const drinks = [...(log[today] ?? [])].reverse()
  const tracked = days.filter((day) => day.ml > 0)
  const average = tracked.length
    ? Math.round(tracked.reduce((sum, day) => sum + day.ml, 0) / tracked.length)
    : 0
  const met = days.filter((day) => day.ml >= goal).length
  const number = (value: number) => value.toLocaleString(i18n.language)
  const time = (at: number) =>
    new Intl.DateTimeFormat(i18n.language, { hour: '2-digit', minute: '2-digit' }).format(at)

  const remove = (id: string) => {
    void Haptics.selectionAsync()
    playEffect('tap')
    useWaterStore.getState().remove(today, id)
  }

  return (
    <Screen scroll contentClassName="gap-4">
      <Text variant="h1">{t('stats.title')}</Text>
      <SegmentedControl<Range>
        options={[
          { value: '7', label: t('stats.days', { count: 7 }) },
          { value: '30', label: t('stats.days', { count: 30 }) },
        ]}
        value={range}
        onChange={setRange}
      />

      <View className="flex-row flex-wrap gap-3">
        <Tile emoji="💧" label={t('stats.average')} value={`${number(average)} ml`} />
        <Tile emoji="🎯" label={t('stats.met')} value={`${met}/${range}`} />
        <Tile emoji="🔥" label={t('stats.streak')} value={String(streak(log, goal))} />
        <Tile emoji="🏆" label={t('stats.best')} value={String(bestStreak(log, goal))} />
      </View>

      <View className="gap-3 rounded-3xl border border-border bg-card p-4">
        <View className="flex-row items-center justify-between">
          <Text variant="h3">{t('stats.chart')}</Text>
          <Text variant="caption" tone="muted">
            {t('stats.goalLine', { ml: number(goal) })}
          </Text>
        </View>
        <View className="h-40 flex-row items-end gap-1">
          {days.map((day) => (
            <View key={day.key} className="flex-1 items-center gap-1">
              <View className="h-32 w-full justify-end overflow-hidden rounded-md bg-muted">
                <View
                  className={day.ml >= goal ? 'bg-primary' : 'bg-primary/45'}
                  style={{ height: `${Math.min(100, (day.ml / goal) * 100)}%` }}
                />
              </View>
              {range === '7' && (
                <Text variant="caption" tone="muted">
                  {new Intl.DateTimeFormat(i18n.language, { weekday: 'narrow' }).format(day.date)}
                </Text>
              )}
            </View>
          ))}
        </View>
      </View>

      <View className="gap-2 rounded-3xl border border-border bg-card p-4">
        <Text variant="h3">{t('stats.today')}</Text>
        {drinks.length ? (
          drinks.map((drink, index) => (
            <Animated.View key={drink.id} entering={FadeInDown.delay(Math.min(index, 6) * 40)}>
              <View
                className={
                  index === drinks.length - 1
                    ? 'flex-row items-center gap-3 py-2'
                    : 'flex-row items-center gap-3 border-b border-border py-2'
                }
              >
                <Text className="text-xl">
                  {drink.ml >= 500 ? '🍶' : drink.ml >= 350 ? '🥤' : drink.ml >= 250 ? '🥛' : '☕'}
                </Text>
                <Text variant="label" className="flex-1">
                  {number(drink.ml)} ml
                </Text>
                <Text variant="caption" tone="muted">
                  {time(drink.at)}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('stats.remove')}
                  hitSlop={10}
                  onPress={() => remove(drink.id)}
                >
                  <Icon as={X} size={18} color="muted-foreground" />
                </Pressable>
              </View>
            </Animated.View>
          ))
        ) : (
          <Text tone="muted">{t('stats.empty')}</Text>
        )}
      </View>
    </Screen>
  )
}

function Tile({ emoji, label, value }: { emoji: string; label: string; value: string }) {
  return (
    <View className="min-w-[45%] flex-1 gap-1 rounded-2xl border border-border bg-card p-4">
      <Text className="text-2xl">{emoji}</Text>
      <Text variant="h2">{value}</Text>
      <Text variant="caption" tone="muted">
        {label}
      </Text>
    </View>
  )
}
