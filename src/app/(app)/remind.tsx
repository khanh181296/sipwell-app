import { useTranslation } from 'react-i18next'
import { Platform, ScrollView, View } from 'react-native'

import { toast } from '@/components/feedback'
import { Chip, Screen, Switch, Text } from '@/components/ui'
import { appReminders, useAppStore } from '@/features/app'
import {
  REMINDER_ENDS,
  REMINDER_INTERVALS,
  REMINDER_STARTS,
  type ReminderPlan,
  reminderTimes,
  useWaterStore,
} from '@/features/water'
import { disableReminders, enableReminders, scheduleReminders } from '@/lib/reminders'

/** When to be reminded: wake-up and bedtime, how often, and a preview of the day */
export default function RemindScreen() {
  const { t, i18n } = useTranslation()
  const enabled = useAppStore((state) => state.remindersEnabled)
  const plan = useWaterStore((state) => state.reminderPlan)
  const times = reminderTimes(plan)
  const hours = (minutes: number) =>
    (minutes / 60).toLocaleString(i18n.language, { maximumFractionDigits: 1 })

  const toggle = async (value: boolean) => {
    if (!value) {
      useAppStore.getState().setRemindersEnabled(false)
      await disableReminders()
      return
    }
    const granted = await enableReminders(appReminders())
    useAppStore.getState().setRemindersEnabled(granted)
    if (!granted) toast.info(t('settings.remindersDenied'))
  }

  const update = (change: Partial<ReminderPlan>) => {
    useWaterStore.getState().setReminderPlan({ ...plan, ...change })
    if (enabled) void scheduleReminders(appReminders())
  }

  return (
    <Screen scroll contentClassName="gap-4">
      <Text variant="h1">{t('remind.title')}</Text>

      <View className="flex-row items-center gap-3 rounded-3xl bg-primary p-5">
        <Text className="text-4xl">⏰</Text>
        <View className="flex-1">
          <Text variant="h3" className="text-primary-foreground">
            {t('remind.toggle')}
          </Text>
          <Text variant="caption" className="text-primary-foreground opacity-90">
            {Platform.OS === 'web'
              ? t('remind.webHint')
              : t('remind.summary', { count: times.length, hours: hours(plan.everyMinutes) })}
          </Text>
        </View>
        <Switch
          value={enabled}
          onValueChange={(value) => void toggle(value)}
          accessibilityLabel={t('remind.toggle')}
          testID="reminders-toggle"
        />
      </View>

      <Section title={t('remind.wake')}>
        {REMINDER_STARTS.map((start) => (
          <Chip
            key={start}
            label={start}
            selected={plan.start === start}
            onPress={() => update({ start })}
          />
        ))}
      </Section>
      <Section title={t('remind.sleep')}>
        {REMINDER_ENDS.map((end) => (
          <Chip key={end} label={end} selected={plan.end === end} onPress={() => update({ end })} />
        ))}
      </Section>
      <Section title={t('remind.every')}>
        {REMINDER_INTERVALS.map((everyMinutes) => (
          <Chip
            key={everyMinutes}
            label={t('remind.hours', { hours: hours(everyMinutes) })}
            selected={plan.everyMinutes === everyMinutes}
            onPress={() => update({ everyMinutes })}
          />
        ))}
      </Section>

      <View className="gap-3 rounded-3xl border border-border bg-card p-4">
        <Text variant="h3">{t('remind.preview')}</Text>
        <View className="flex-row flex-wrap gap-2">
          {times.map((time) => (
            <View key={time} className="rounded-full bg-secondary px-3 py-1.5">
              <Text variant="label" className="text-secondary-foreground">
                🔔 {time}
              </Text>
            </View>
          ))}
        </View>
        <Text variant="caption" tone="muted">
          {t('remind.smart')}
        </Text>
      </View>
    </Screen>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="gap-2">
      <Text variant="label">{title}</Text>
      <ScrollView
        horizontal
        className="grow-0"
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2"
      >
        {children}
      </ScrollView>
    </View>
  )
}
