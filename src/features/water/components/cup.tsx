import { useEffect } from 'react'
import { View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import Svg, { Circle, Path } from 'react-native-svg'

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
      <Face mood={moodFor(progress)} />
    </View>
  )
}

export type CupMood = 'thirsty' | 'meh' | 'happy' | 'full' | 'over'

/** How the cup feels about the share of the goal drunk so far */
export function moodFor(progress: number): CupMood {
  if (progress >= 1.5) return 'over'
  if (progress >= 1) return 'full'
  if (progress >= 0.6) return 'happy'
  if (progress >= 0.25) return 'meh'
  return 'thirsty'
}

const INK = '#4A2E22'
const MOUTH: Record<CupMood, string> = {
  thirsty: 'M14 16 Q24 6 34 16',
  meh: 'M15 11 L33 11',
  happy: 'M13 7 Q24 18 35 7',
  full: 'M10 5 Q24 24 38 5 Z',
  over: 'M18 10 Q24 4 30 10 Q24 16 18 10 Z',
}

function Face({ mood }: { mood: CupMood }) {
  const scale = useSharedValue(1)
  useEffect(() => {
    scale.value = withSequence(
      withTiming(1.12, { duration: 140 }),
      withTiming(1, { duration: 220 }),
    )
  }, [mood, scale])
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }))

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        { position: 'absolute', left: 0, right: 0, top: HEIGHT * 0.44, alignItems: 'center' },
        style,
      ]}
    >
      <Svg width={90} height={60} viewBox="0 0 90 60">
        {mood === 'full' || mood === 'over' ? (
          <>
            <Path
              d="M16 16 Q23 8 30 16"
              stroke={INK}
              strokeWidth={4}
              fill="none"
              strokeLinecap="round"
            />
            <Path
              d="M60 16 Q67 8 74 16"
              stroke={INK}
              strokeWidth={4}
              fill="none"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <Circle cx={23} cy={14} r={7} fill={INK} />
            <Circle cx={67} cy={14} r={7} fill={INK} />
            <Circle cx={25} cy={11} r={2.2} fill="#fff" />
            <Circle cx={69} cy={11} r={2.2} fill="#fff" />
          </>
        )}
        {mood === 'thirsty' && (
          <>
            <Path d="M14 8 L30 3" stroke={INK} strokeWidth={3} strokeLinecap="round" />
            <Path d="M76 8 L60 3" stroke={INK} strokeWidth={3} strokeLinecap="round" />
            <Path
              d="M73 24 q4 7 0 10 q-4 -3 0 -10z"
              fill="#7FCBFA"
              stroke="#fff"
              strokeWidth={1.5}
            />
          </>
        )}
        <Circle cx={11} cy={28} r={mood === 'over' ? 9 : 6} fill="#FFB3A7" />
        <Circle cx={79} cy={28} r={mood === 'over' ? 9 : 6} fill="#FFB3A7" />
        <Path
          d={MOUTH[mood]}
          transform="translate(21 30)"
          stroke={INK}
          strokeWidth={4.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill={mood === 'full' || mood === 'over' ? INK : 'none'}
        />
      </Svg>
    </Animated.View>
  )
}
