import { router } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'

import { SubScreen } from '@/components/layout/sub-screen'
import { Button, Chip, Text } from '@/components/ui'
import { useHealthProfile } from '@/features/health'
import { GOAL_RANGE_ML, goalFromWeight, useWaterStore } from '@/features/water'
import { analytics } from '@/lib/analytics'

const STEP = 250

/** Daily goal: a suggestion from the body profile, or pick your own */
export default function GoalScreen() {
  const { t, i18n } = useTranslation()
  const profile = useHealthProfile((state) => state.profile)
  const current = useWaterStore((state) => state.goalMl)
  const [goal, setGoal] = useState(current)
  const suggested = profile ? goalFromWeight(profile.weightKg) : null
  const options = Array.from(
    { length: (GOAL_RANGE_ML[1] - GOAL_RANGE_ML[0]) / STEP + 1 },
    (_, index) => GOAL_RANGE_ML[0] + index * STEP,
  )

  const save = (ml: number, fromProfile: boolean) => {
    useWaterStore.getState().setGoal(ml)
    analytics.track({ name: 'goal_set', ml, fromProfile })
    router.back()
  }

  return (
    <SubScreen title={t('water.goalTitle')} subtitle={t('water.goalHint')}>
      <View className="items-center rounded-3xl bg-secondary p-6">
        <Text className="text-5xl font-extrabold">{goal.toLocaleString(i18n.language)} ml</Text>
      </View>
      {suggested ? (
        <Button
          variant="secondary"
          label={t('water.useSuggested', { ml: suggested.toLocaleString(i18n.language) })}
          onPress={() => save(suggested, true)}
        />
      ) : (
        <Button
          variant="secondary"
          label={t('water.fillProfile')}
          onPress={() => router.push('/body')}
        />
      )}
      <View className="flex-row flex-wrap gap-2">
        {options.map((ml) => (
          <Chip
            key={ml}
            label={`${(ml / 1000).toLocaleString(i18n.language)} L`}
            selected={ml === goal}
            onPress={() => setGoal(ml)}
          />
        ))}
      </View>
      <Button
        size="lg"
        label={t('common.save')}
        onPress={() => save(goal, false)}
        testID="save-goal"
      />
      <Text variant="caption" tone="muted" className="text-center">
        {t('water.disclaimer')}
      </Text>
    </SubScreen>
  )
}
