import * as Haptics from 'expo-haptics'
import type { LucideIcon } from 'lucide-react-native'
import { BarChart3, BellRing, Droplets, Settings } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { Platform, Pressable, View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Path } from 'react-native-svg'

import { Icon, Text } from '@/components/ui'
import { playEffect } from '@/lib/sound'
import { useThemeColors } from '@/lib/theme'

import type { TabBarProps } from './fun-tab-bar'

const ICONS: Record<string, LucideIcon> = {
  index: Droplets,
  stats: BarChart3,
  remind: BellRing,
  settings: Settings,
}

const BUBBLE = 50

/**
 * The sea-floor tab bar: a deep-water band with a rolling wave along its top edge, and a
 * bubble that floats over to the chosen tab.
 */
export function WaveTabBar({ state, descriptors, navigation }: TabBarProps) {
  const insets = useSafeAreaInsets()
  const { colors } = useThemeColors()
  const [width, setWidth] = useState(0)
  const tab = width / state.routes.length
  const x = useSharedValue(0)

  useEffect(() => {
    x.value = withSpring(state.index * tab + tab / 2 - BUBBLE / 2, { damping: 14, stiffness: 160 })
  }, [state.index, tab, x])
  const bubble = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }))

  const wave = (() => {
    const w = width
    let d = 'M0 14'
    const n = 6
    for (let i = 0; i < n; i++) {
      const x0 = (i * w) / n
      d += ` Q${x0 + w / n / 4} 4 ${x0 + w / n / 2} 14 T${x0 + w / n} 14`
    }
    return `${d} V30 H0 Z`
  })()

  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{ backgroundColor: 'transparent' }}
    >
      {width > 0 && (
        <Svg width={width} height={30} style={{ marginBottom: -1 }}>
          <Path d={wave} fill={colors.deep} />
        </Svg>
      )}
      <View style={{ backgroundColor: colors.deep, paddingBottom: Math.max(insets.bottom, 8) }}>
        {width > 0 && (
          <Animated.View
            pointerEvents="none"
            style={[
              {
                position: 'absolute',
                top: -26,
                width: BUBBLE,
                height: BUBBLE,
                borderRadius: BUBBLE / 2,
                backgroundColor: colors.aqua,
                borderWidth: 4,
                borderColor: colors.deep,
              },
              bubble,
            ]}
          />
        )}
        <View className="flex-row">
          {state.routes.map((route, index) => {
            const focused = state.index === index
            const { options } = descriptors[route.key]!
            const label = typeof options.title === 'string' ? options.title : route.name
            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              })
              if (Platform.OS !== 'web') void Haptics.selectionAsync()
              if (!focused) playEffect('bubble')
              if (!focused && !event.defaultPrevented) navigation.navigate(route.name)
            }
            return (
              <Pressable
                key={route.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: focused }}
                accessibilityLabel={label}
                testID={options.tabBarButtonTestID ?? `tab-${route.name}`}
                onPress={onPress}
                className="flex-1 items-center gap-1 pb-1"
              >
                <View
                  style={{ marginTop: focused ? -14 : 2, height: 26, justifyContent: 'center' }}
                >
                  <Icon
                    as={ICONS[route.name] ?? Droplets}
                    size={focused ? 24 : 22}
                    color={focused ? 'deep' : 'wave'}
                    strokeWidth={focused ? 2.6 : 2}
                  />
                </View>
                <Text
                  numberOfLines={1}
                  className={`text-[11px] ${focused ? 'font-nunito-black text-foam' : 'font-nunito-semibold text-wave'}`}
                  style={{ marginTop: focused ? 6 : 0 }}
                >
                  {label}
                </Text>
              </Pressable>
            )
          })}
        </View>
      </View>
    </View>
  )
}
