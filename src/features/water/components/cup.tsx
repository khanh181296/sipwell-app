import { useEffect } from 'react'
import { View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'

const WIDTH = 190
const HEIGHT = 230

/** The Sipwell cup: fills up with water as the day's total grows, and smiles wider when full */
export function Cup({ progress }: { progress: number }) {
  const fill = useSharedValue(0)
  useEffect(() => {
    fill.value = withSpring(Math.min(1, Math.max(0, progress)), { damping: 14 })
  }, [progress, fill])
  const water = useAnimatedStyle(() => ({ height: `${fill.value * 100}%` }))
  const full = progress >= 1

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(Math.min(1, progress) * 100) }}
      style={{
        width: WIDTH,
        height: HEIGHT,
        borderBottomLeftRadius: 46,
        borderBottomRightRadius: 46,
        borderTopLeftRadius: 14,
        borderTopRightRadius: 14,
        borderWidth: 6,
        borderColor: '#FFFFFF',
        backgroundColor: 'rgba(255,255,255,0.35)',
        overflow: 'hidden',
        justifyContent: 'flex-end',
      }}
    >
      <Animated.View style={[{ backgroundColor: '#7FCBFA', width: '100%' }, water]} />
      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: HEIGHT * 0.48,
          alignItems: 'center',
        }}
      >
        <View style={{ flexDirection: 'row', gap: 34 }}>
          <View style={eye} />
          <View style={eye} />
        </View>
        <View
          style={{
            marginTop: 8,
            width: full ? 34 : 24,
            height: full ? 16 : 10,
            borderBottomLeftRadius: 20,
            borderBottomRightRadius: 20,
            backgroundColor: '#4A2E22',
          }}
        />
        <View style={{ position: 'absolute', top: 14, flexDirection: 'row', gap: 70 }}>
          <View style={cheek} />
          <View style={cheek} />
        </View>
      </View>
    </View>
  )
}

const eye = { width: 14, height: 14, borderRadius: 7, backgroundColor: '#4A2E22' }
const cheek = { width: 14, height: 9, borderRadius: 5, backgroundColor: '#FFB3A7' }
