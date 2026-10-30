import { Redirect, Tabs } from 'expo-router'
import { useTranslation } from 'react-i18next'

import { WaveTabBar } from '@/components/navigation/wave-tab-bar'
import { useAppStore } from '@/features/app'

export default function AppLayout() {
  const { t } = useTranslation()
  const onboarded = useAppStore((state) => state.onboarded)

  if (!onboarded) return <Redirect href="/welcome" />

  return (
    <Tabs tabBar={(props) => <WaveTabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen
        name="index"
        options={{ title: t('tabs.home'), tabBarButtonTestID: 'tab-home' }}
      />
      <Tabs.Screen name="stats" options={{ title: t('tabs.stats') }} />
      <Tabs.Screen name="remind" options={{ title: t('tabs.remind') }} />
      <Tabs.Screen name="settings" options={{ title: t('tabs.settings') }} />
    </Tabs>
  )
}
