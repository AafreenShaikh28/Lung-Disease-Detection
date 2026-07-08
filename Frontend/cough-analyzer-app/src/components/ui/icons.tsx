import React from 'react';
import { View, StyleSheet } from 'react-native';

interface IconProps {
  color: string;
  size?: number;
}

export function HeartPulseIcon({ color }: IconProps) {
  return (
    <View style={styles.pulseContainer}>
      <View style={[styles.pulseLineFlat, { backgroundColor: color }]} />
      <View style={[styles.pulseLineUp, { backgroundColor: color }]} />
      <View style={[styles.pulseLineDown, { backgroundColor: color }]} />
      <View style={[styles.pulseLineUpShort, { backgroundColor: color }]} />
      <View style={[styles.pulseLineFlat, { backgroundColor: color }]} />
    </View>
  );
}

export function MicIcon({ color, size = 20 }: IconProps) {
  const scale = size / 20;
  return (
    <View style={[styles.micContainer, { transform: [{ scale }] }]}>
      {/* Mic Body */}
      <View style={[styles.micBody, { backgroundColor: color }]} />
      {/* Cradle */}
      <View style={[styles.micCradle, { borderColor: color }]} />
      {/* Stem */}
      <View style={[styles.micStem, { backgroundColor: color }]} />
      {/* Base */}
      <View style={[styles.micBase, { backgroundColor: color }]} />
    </View>
  );
}

export function DocIcon({ color }: IconProps) {
  return (
    <View style={[styles.docContainer, { borderColor: color }]}>
      <View style={[styles.docLine, { backgroundColor: color, width: '80%' }]} />
      <View style={[styles.docLine, { backgroundColor: color, width: '60%' }]} />
      <View style={[styles.docLine, { backgroundColor: color, width: '70%' }]} />
    </View>
  );
}

export function HistoryIcon({ color }: IconProps) {
  return (
    <View style={[styles.clockContainer, { borderColor: color }]}>
      <View style={[styles.clockCenter, { backgroundColor: color }]} />
      <View style={[styles.clockHourHand, { backgroundColor: color }]} />
      <View style={[styles.clockMinHand, { backgroundColor: color }]} />
    </View>
  );
}

export function ShieldCheckIcon({ color }: IconProps) {
  return (
    <View style={[styles.shieldContainer, { borderColor: color }]}>
      {/* Mini Checkmark inside Shield */}
      <View style={[styles.checkShort, { backgroundColor: color }]} />
      <View style={[styles.checkLong, { backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  pulseContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 14,
    justifyContent: 'center',
  },
  pulseLineFlat: {
    width: 4,
    height: 2,
    borderRadius: 1,
  },
  pulseLineUp: {
    width: 2,
    height: 10,
    borderRadius: 1,
    marginHorizontal: 0.5,
  },
  pulseLineDown: {
    width: 2,
    height: 14,
    borderRadius: 1,
    marginHorizontal: 0.5,
    transform: [{ translateY: 1 }],
  },
  pulseLineUpShort: {
    width: 2,
    height: 6,
    borderRadius: 1,
    marginHorizontal: 0.5,
  },

  micContainer: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micBody: {
    width: 6,
    height: 11,
    borderRadius: 3,
    position: 'absolute',
    top: 1,
  },
  micCradle: {
    width: 12,
    height: 8,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    borderLeftWidth: 1.5,
    borderRightWidth: 1.5,
    borderBottomWidth: 1.5,
    position: 'absolute',
    top: 5,
  },
  micStem: {
    width: 1.5,
    height: 4,
    position: 'absolute',
    bottom: 2,
  },
  micBase: {
    width: 8,
    height: 1.5,
    position: 'absolute',
    bottom: 1,
  },

  docContainer: {
    width: 16,
    height: 20,
    borderWidth: 1.5,
    borderRadius: 3,
    padding: 2,
    justifyContent: 'center',
    gap: 2,
  },
  docLine: {
    height: 1.5,
    borderRadius: 0.5,
  },

  clockContainer: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  clockCenter: {
    width: 2.5,
    height: 2.5,
    borderRadius: 1.25,
  },
  clockHourHand: {
    width: 1.5,
    height: 5,
    position: 'absolute',
    top: 4,
    borderRadius: 0.5,
  },
  clockMinHand: {
    width: 4,
    height: 1.5,
    position: 'absolute',
    left: 8.5,
    top: 8.25,
    borderRadius: 0.5,
  },

  shieldContainer: {
    width: 20,
    height: 22,
    borderWidth: 1.5,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  checkShort: {
    width: 4,
    height: 1.5,
    borderRadius: 0.5,
    position: 'absolute',
    left: 4.5,
    bottom: 8,
    transform: [{ rotate: '45deg' }],
  },
  checkLong: {
    width: 8,
    height: 1.5,
    borderRadius: 0.5,
    position: 'absolute',
    left: 6.5,
    bottom: 9,
    transform: [{ rotate: '-45deg' }],
  },
});
