import * as Haptics from 'expo-haptics'
import { router } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'

import { SubScreen } from '@/components/layout/sub-screen'
import { Button, Chip, Input, Switch, Text } from '@/components/ui'
import { useHealthProfile } from '@/features/health'
import {
  GOAL_RANGE_ML,
  goalFromBody,
  useWaterStore,
  WATER_ACTIVITIES,
  type WaterActivity,
  WEIGHT_RANGE_KG,
} from '@/features/water'
import { maybeShowInterstitial } from '@/lib/ads'
import { analytics } from '@/lib/analytics'
import { playEffect } from '@/lib/sound'

const STEP = 250

/** Daily goal: a suggestion from weight, activity and weather, or pick your own */
export default function GoalScreen() {
  const { t, i18n } = useTranslation()
  const current = useWaterStore((state) => state.goalMl)
  const body = useWaterStore((state) => state.body)
  const profileWeight = useHealthProfile((state) => state.profile?.weightKg)
  const [goal, setGoal] = useState(current)
  const [weightText, setWeightText] = useState(
    String(body.weightKg ?? profileWeight ?? '').replace('.', i18n.language === 'en' ? '.' : ','),
  )
  const [activity, setActivity] = useState<WaterActivity>(body.activity)
  const [hot, setHot] = useState(body.hot)

  const weight = Number(weightText.replace(',', '.'))
  const validWeight = weight >= WEIGHT_RANGE_KG[0] && weight <= WEIGHT_RANGE_KG[1]
  const suggested = validWeight ? goalFromBody(weight, activity, hot) : null
  const ml = (value: number) => value.toLocaleString(i18n.language)
  const options = Array.from(
    { length: (GOAL_RANGE_ML[1] - GOAL_RANGE_ML[0]) / STEP + 1 },
    (_, index) => GOAL_RANGE_ML[0] + index * STEP,
  )

  const save = (value: number, fromProfile: boolean) => {
    const store = useWaterStore.getState()
    store.setGoal(value)
    store.setBody({ weightKg: validWeight ? weight : body.weightKg, activity, hot })
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    playEffect('add')
    analytics.track({ name: 'goal_set', ml: value, fromProfile })
    router.back()
    maybeShowInterstitial()
  }

  return (
    <SubScreen title={t('water.goalTitle')} subtitle={t('water.goalHint')}>
      <View className="gap-4 rounded-3xl border border-border bg-card p-4">
        <Text variant="h3">{t('water.bodyTitle')}</Text>
        <Input
          label={t('water.weight')}
          value={weightText}
          onChangeText={setWeightText}
          placeholder="60"
          keyboardType="decimal-pad"
          maxLength={5}
          error={weightText && !validWeight ? t('water.weightError') : undefined}
          testID="goal-weight"
        />
        <View className="gap-2">
          <Text variant="label">{t('water.activity')}</Text>
          <View className="flex-row flex-wrap gap-2">
            {WATER_ACTIVITIES.map((item) => (
              <Chip
                key={item}
                label={t(`water.activities.${item}`)}
                selected={item === activity}
                onPress={() => setActivity(item)}
              />
            ))}
          </View>
        </View>
        <View className="flex-row items-center gap-3">
          <View className="flex-1">
            <Text variant="label">{t('water.hot')}</Text>
            <Text variant="caption" tone="muted">
              {t('water.hotHint')}
            </Text>
          </View>
          <Switch value={hot} onValueChange={setHot} accessibilityLabel={t('water.hot')} />
        </View>
        {suggested ? (
          <View className="items-center gap-2 rounded-2xl bg-primary p-4">
            <Text className="text-primary-foreground opacity-90">{t('water.suggestion')}</Text>
            <Text className="font-nunito-black text-4xl leading-[48px] text-primary-foreground">
              {ml(suggested)} ml
            </Text>
            <Button
              variant="secondary"
              label={t('water.useSuggestion')}
              onPress={() => save(suggested, true)}
              testID="use-suggestion"
            />
          </View>
        ) : (
          <Text variant="caption" tone="muted">
            {t('water.enterWeight')}
          </Text>
        )}
      </View>

      <View className="gap-2">
        <Text variant="h3">{t('water.orPick')}</Text>
        <View className="flex-row flex-wrap gap-2">
          {options.map((value) => (
            <Chip
              key={value}
              label={`${(value / 1000).toLocaleString(i18n.language)} L`}
              selected={value === goal}
              onPress={() => setGoal(value)}
            />
          ))}
        </View>
      </View>
      <Button
        size="lg"
        label={t('water.saveGoal', { ml: ml(goal) })}
        onPress={() => save(goal, false)}
        testID="save-goal"
      />
      <Text variant="caption" tone="muted" className="text-center">
        {t('water.disclaimer')}
      </Text>
    </SubScreen>
  )
}
