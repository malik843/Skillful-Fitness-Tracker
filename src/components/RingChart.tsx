import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

interface RingChartProps {
  bmr: number;
  eee: number;
  neat: number;
  target?: number;
  size?: number;
}

export function RingChart({ bmr, eee, neat, target = 2000, size = 200 }: RingChartProps) {
  const strokeWidth = 14;
  const gap = 6;
  const totalBurned = Math.round(bmr + eee + neat);
  const pct = target > 0 ? Math.min(totalBurned / target, 1) : 0;

  // Concentric rings configuration
  const r1 = size / 2 - strokeWidth;
  const r2 = r1 - strokeWidth - gap;
  const r3 = r2 - strokeWidth - gap;

  const renderRing = (r: number, progress: number, color: string) => {
    const circ = 2 * Math.PI * r;
    const strokeDashoffset = circ - progress * circ;
    return (
      <React.Fragment>
        {/* Background track */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          opacity={0.1}
        />
        {/* Foreground filled path */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={`${circ} ${circ}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </React.Fragment>
    );
  };

  // EEE progress compared to a sensible baseline or proportion (e.g. 500 kcal baseline)
  const eeeProgress = Math.min(eee / 500, 1);
  // NEAT progress compared to a sensible baseline (e.g. 300 kcal baseline)
  const neatProgress = Math.min(neat / 300, 1);
  // BMR is always 100%
  const bmrProgress = 1;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        {renderRing(r1, pct, '#E8704A')}       {/* Outer ring: Total burn vs Target (Orange) */}
        {renderRing(r2, eeeProgress, '#5B8CFF')} {/* Middle ring: Exercise EEE (Blue) */}
        {renderRing(r3, neatProgress, '#A8E040')} {/* Inner ring: NEAT (Lime Green) */}
      </Svg>
      <View style={styles.centerText}>
        <Text style={styles.value}>{totalBurned}</Text>
        <Text style={styles.label}>kcal</Text>
        <Text style={styles.subtext}>Goal: {target}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerText: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#888888',
    textTransform: 'uppercase',
  },
  subtext: {
    fontSize: 10,
    color: '#AAAAAA',
    marginTop: 2,
  },
});
