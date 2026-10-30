import { useEffect } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg'

import { useThemeColors } from '@/lib/theme'

/** A wave band twice as wide as the screen, so sliding it left loops without a seam */
function WaveBand({
  width,
  height,
  color,
  amplitude,
  duration,
  bottom,
  opacity = 1,
}: {
  width: number
  height: number
  color: string
  amplitude: number
  duration: number
  bottom: number
  opacity?: number
}) {
  const x = useSharedValue(0)
  useEffect(() => {
    x.value = withRepeat(withTiming(-width, { duration, easing: Easing.linear }), -1, false)
  }, [x, width, duration])
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }))
  const period = width / 2
  let d = `M0 ${amplitude}`
  for (let px = 0; px < width * 2; px += period) {
    d += ` Q${px + period / 4} 0 ${px + period / 2} ${amplitude} T${px + period} ${amplitude}`
  }
  d += ` V${height} H0 Z`
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, bottom, opacity }, style]}>
      <Svg width={width * 2} height={height}>
        <Path d={d} fill={color} />
      </Svg>
    </Animated.View>
  )
}

/** One bubble drifting up from the sea floor, wobbling, then starting again */
function Bubble({
  left,
  size,
  delay,
  rise,
}: {
  left: number
  size: number
  delay: number
  rise: number
}) {
  const y = useSharedValue(0)
  const wobble = useSharedValue(0)
  useEffect(() => {
    y.value = withDelay(
      delay,
      withRepeat(
        withTiming(-rise, { duration: 4200 + size * 120, easing: Easing.in(Easing.quad) }),
        -1,
      ),
    )
    wobble.value = withRepeat(
      withSequence(withTiming(6, { duration: 700 }), withTiming(-6, { duration: 700 })),
      -1,
      true,
    )
  }, [y, wobble, delay, rise, size])
  const style = useAnimatedStyle(() => ({
    opacity: 0.85 - (-y.value / rise) * 0.8,
    transform: [{ translateY: y.value }, { translateX: wobble.value }],
  }))
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          bottom: 6,
          left,
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 1.5,
          borderColor: 'rgba(255,255,255,0.85)',
          backgroundColor: 'rgba(255,255,255,0.18)',
        },
        style,
      ]}
    />
  )
}

const BUBBLES = [
  { left: 0.08, size: 10, delay: 0 },
  { left: 0.2, size: 6, delay: 1600 },
  { left: 0.33, size: 14, delay: 800 },
  { left: 0.62, size: 8, delay: 2400 },
  { left: 0.74, size: 12, delay: 400 },
  { left: 0.9, size: 7, delay: 3000 },
]

/** The sea behind the cup: a deep-to-bright gradient, rising bubbles and two rolling waves */
export function Ocean({
  width,
  height,
  children,
}: {
  width: number
  height: number
  children: React.ReactNode
}) {
  const { colors } = useThemeColors()
  return (
    <View style={{ width, height, borderRadius: 32, overflow: 'hidden' }}>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.aqua} />
            <Stop offset="0.55" stopColor={colors.primary} />
            <Stop offset="1" stopColor={colors.deep} />
          </LinearGradient>
        </Defs>
        <Rect width={width} height={height} fill="url(#sea)" />
        <Circle cx={width * 0.86} cy={height * 0.12} r={44} fill="#ffffff" opacity={0.12} />
        <Circle cx={width * 0.86} cy={height * 0.12} r={26} fill="#ffffff" opacity={0.16} />
      </Svg>
      {width > 0 &&
        BUBBLES.map((b) => (
          <Bubble
            key={b.left}
            left={b.left * width}
            size={b.size}
            delay={b.delay}
            rise={height * 0.9}
          />
        ))}
      <WaveBand
        width={width}
        height={46}
        color={colors.wave}
        amplitude={12}
        duration={7000}
        bottom={0}
        opacity={0.55}
      />
      <WaveBand
        width={width}
        height={34}
        color={colors.deep}
        amplitude={9}
        duration={4800}
        bottom={0}
        opacity={0.65}
      />
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
        {children}
      </View>
    </View>
  )
}

/** A drop that falls into the cup each time something is drunk; `dropKey` restarts it */
export function Droplet({ dropKey, from = -140 }: { dropKey: number; from?: number }) {
  const y = useSharedValue(from)
  const opacity = useSharedValue(0)
  const scale = useSharedValue(1)
  useEffect(() => {
    if (!dropKey) return
    y.value = from
    opacity.value = 1
    scale.value = 1
    y.value = withTiming(-10, { duration: 420, easing: Easing.in(Easing.quad) })
    scale.value = withDelay(400, withTiming(1.8, { duration: 220 }))
    opacity.value = withDelay(400, withTiming(0, { duration: 220 }))
  }, [dropKey, y, opacity, scale, from])
  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: y.value }, { scaleX: scale.value }],
  }))
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: '45%' }, style]}>
      <Svg width={26} height={34} viewBox="0 0 26 34">
        <Path d="M13 1 C20 12 25 18 25 23 A12 12 0 0 1 1 23 C1 18 6 12 13 1 Z" fill="#E9FBFF" />
        <Path
          d="M8 21 A5 5 0 0 0 11 27"
          stroke="#7FD6F2"
          strokeWidth={2.5}
          fill="none"
          strokeLinecap="round"
        />
      </Svg>
    </Animated.View>
  )
}

/** Drawn vessels for the quick-add buttons, from a small cup to a big bottle */
export function Vessel({ ml, size = 46 }: { ml: number; size?: number }) {
  const { colors } = useThemeColors()
  const water = colors.aqua
  const glass = colors.primary
  if (ml >= 500)
    return (
      <Svg width={size} height={size} viewBox="0 0 48 48">
        <Rect x={19} y={3} width={10} height={6} rx={2} fill={colors.coral} />
        <Path
          d="M17 9 H31 V14 Q36 17 36 23 V42 Q36 45 33 45 H15 Q12 45 12 42 V23 Q12 17 17 14 Z"
          fill="#ffffff"
          stroke={glass}
          strokeWidth={2.5}
        />
        <Path d="M13.5 26 H34.5 V42 Q34.5 43.5 33 43.5 H15 Q13.5 43.5 13.5 42 Z" fill={water} />
        <Path
          d="M17 30 V39"
          stroke="#ffffff"
          strokeWidth={2.5}
          strokeLinecap="round"
          opacity={0.8}
        />
      </Svg>
    )
  if (ml >= 350)
    return (
      <Svg width={size} height={size} viewBox="0 0 48 48">
        <Path
          d="M14 6 H34 L31 44 H17 Z"
          fill="#ffffff"
          stroke={glass}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        <Path d="M15.6 18 H32.4 L30.2 42.5 H17.8 Z" fill={water} />
        <Path d="M27 2 L23 30" stroke={colors.coral} strokeWidth={3} strokeLinecap="round" />
      </Svg>
    )
  if (ml >= 250)
    return (
      <Svg width={size} height={size} viewBox="0 0 48 48">
        <Path
          d="M12 8 H36 L33 44 H15 Z"
          fill="#ffffff"
          stroke={glass}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        <Path d="M13.5 20 H34.5 L32.2 42.5 H15.8 Z" fill={water} />
        <Path
          d="M17 24 V36"
          stroke="#ffffff"
          strokeWidth={2.5}
          strokeLinecap="round"
          opacity={0.8}
        />
      </Svg>
    )
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Path
        d="M9 16 H33 V34 Q33 42 25 42 H17 Q9 42 9 34 Z"
        fill="#ffffff"
        stroke={glass}
        strokeWidth={2.5}
      />
      <Path d="M33 20 Q41 20 41 27 Q41 33 33 33" stroke={glass} strokeWidth={2.5} fill="none" />
      <Path d="M10.5 24 H31.5 V34 Q31.5 40.5 25 40.5 H17 Q10.5 40.5 10.5 34 Z" fill={water} />
      <Path
        d="M16 6 Q19 10 16 13 M22 5 Q25 9 22 12"
        stroke={colors['muted-foreground']}
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
      />
    </Svg>
  )
}
