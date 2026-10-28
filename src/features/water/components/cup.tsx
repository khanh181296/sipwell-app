import { useEffect } from 'react'
import { View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated'
import Svg, { Path } from 'react-native-svg'

const WIDTH = 190
const HEIGHT = 230
const WAVE_HEIGHT = 14
const WATER = '#2E9BE6'
const WAVE_BACK = '#8CCDF7'

/** One wave period per cup width, drawn twice so it can slide left in a seamless loop */
const wavePath = (amplitude: number) => {
  const half = WIDTH / 2
  let d = `M0 ${WAVE_HEIGHT / 2}`
  for (let x = 0; x < WIDTH * 2; x += half) {
    d += ` Q${x + half / 2} ${WAVE_HEIGHT / 2 + ((x / half) % 2 === 0 ? -amplitude : amplitude)} ${x + half} ${WAVE_HEIGHT / 2}`
  }
  return `${d} V${WAVE_HEIGHT} H0 Z`
}
const BACK_WAVE = wavePath(5)
const FRONT_WAVE = wavePath(4)

function Wave({
  path,
  color,
  duration,
  offset,
}: {
  path: string
  color: string
  duration: number
  offset: number
}) {
  const x = useSharedValue(-offset)
  useEffect(() => {
    x.value = withRepeat(
      withTiming(-offset - WIDTH, { duration, easing: Easing.linear }),
      -1,
      false,
    )
  }, [x, duration, offset])
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }))
  return (
    <Animated.View style={[{ position: 'absolute', top: -WAVE_HEIGHT + 1, left: 0 }, style]}>
      <Svg width={WIDTH * 2} height={WAVE_HEIGHT}>
        <Path d={path} fill={color} />
      </Svg>
    </Animated.View>
  )
}

/** The Sipwell cup: fills up with water as the day's total grows, and smiles wider when full */
export function Cup({ progress }: { progress: number }) {
  const fill = useSharedValue(0)
  useEffect(() => {
    // Timing, not a spring, so the level settles exactly on the share drunk (200 ml of 2 L = 10%)
    fill.value = withTiming(Math.min(1, Math.max(0, progress)), {
      duration: 900,
      easing: Easing.out(Easing.cubic),
    })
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
        backgroundColor: 'rgba(255,255,255,0.92)',
        overflow: 'hidden',
        justifyContent: 'flex-end',
      }}
    >
      <Animated.View style={[{ backgroundColor: WATER, width: '100%' }, water]}>
        {progress > 0 && progress < 1 && (
          <>
            <Wave path={BACK_WAVE} color={WAVE_BACK} duration={3200} offset={WIDTH / 3} />
            <Wave path={FRONT_WAVE} color={WATER} duration={2200} offset={0} />
          </>
        )}
      </Animated.View>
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
