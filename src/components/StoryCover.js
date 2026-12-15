// StoryCover — the demo's book cover: gradient c1 -> c2 (two stacked
// bands, since RN has no linear gradient), a motif SVG, spine + inner
// frame, genre label + serif title + author, and a FREE badge (green)
// or a lock badge with the coin cost. `small` renders the bare cover
// (trending / continue-reading rows).
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Svg, { Circle, Path, Rect, Ellipse, G } from 'react-native-svg';
import { useApp } from '../context/AppContext';
import { SERIF } from '../utils/fonts';
import { LockIcon } from './Icon';

function Motif({ kind }) {
  if (kind === 'moon') {
    return (
      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 100 137" preserveAspectRatio="xMidYMid slice">
        <Circle cx="70" cy="36" r="16" fill="#f4e6b8" />
        <Circle cx="61" cy="30" r="13" fill="rgba(0,0,0,0.24)" />
        <G fill="#fff" opacity="0.75">
          <Circle cx="22" cy="28" r="1.5" />
          <Circle cx="40" cy="50" r="1.1" />
          <Circle cx="84" cy="68" r="1.2" />
        </G>
        <Path d="M0 118 Q30 100 55 112 T100 108 V137 H0Z" fill="rgba(0,0,0,0.3)" />
      </Svg>
    );
  }
  if (kind === 'sun') {
    return (
      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 100 137" preserveAspectRatio="xMidYMid slice">
        <Circle cx="50" cy="50" r="19" fill="#ffd98a" />
        <Circle cx="50" cy="50" r="27" fill="rgba(255,217,138,0.22)" />
        <Path d="M0 104 Q28 86 52 98 T100 94 V137 H0Z" fill="rgba(0,0,0,0.28)" />
        <Path d="M0 120 Q34 106 62 116 T100 114 V137 H0Z" fill="rgba(0,0,0,0.38)" />
      </Svg>
    );
  }
  if (kind === 'rain') {
    return (
      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 100 137" preserveAspectRatio="xMidYMid slice">
        <G stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeLinecap="round">
          <Path d="M18 14l-6 16" />
          <Path d="M42 8l-6 16" />
          <Path d="M66 16l-6 16" />
          <Path d="M88 8l-6 16" />
          <Path d="M30 44l-6 16" />
          <Path d="M56 40l-6 16" />
          <Path d="M80 46l-6 16" />
        </G>
        <Ellipse cx="50" cy="118" rx="32" ry="6" fill="rgba(255,255,255,0.22)" />
      </Svg>
    );
  }
  // lamp
  return (
    <Svg style={StyleSheet.absoluteFill} viewBox="0 0 100 137" preserveAspectRatio="xMidYMid slice">
      <Circle cx="50" cy="44" r="25" fill="rgba(255,217,138,0.24)" />
      <Rect x="44" y="26" width="12" height="18" rx="3" fill="#ffd98a" />
      <Rect x="48.5" y="44" width="3" height="62" fill="rgba(0,0,0,0.5)" />
      <Path d="M0 122h100v15H0z" fill="rgba(0,0,0,0.36)" />
    </Svg>
  );
}

export default function StoryCover({ story, small = false, onPress, style }) {
  const { t } = useApp();
  const Inner = (
    <View style={styles.cover}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: story.c1 }]} />
      <View style={[styles.band, { backgroundColor: story.c2 }]} />
      <Motif kind={story.m} />
      {/* spine + inner frame */}
      <View style={styles.spine} />
      <View style={styles.frame} />
      {!small ? (
        <>
          {story.free ? (
            <View style={styles.badgeFree}>
              <Text style={styles.badgeFreeText}>{t('freeBadge')}</Text>
            </View>
          ) : (
            <View style={styles.badgeLock}>
              <LockIcon size={10} color="#B9D2B6" />
              <Text style={styles.badgeLockText}>{story.c}</Text>
            </View>
          )}
          <View style={styles.text}>
            <Text style={styles.genre}>{t('g_' + story.g)}</Text>
            <Text style={styles.title} numberOfLines={3}>{story.t}</Text>
            <Text style={styles.author} numberOfLines={1}>{story.a}</Text>
          </View>
        </>
      ) : null}
    </View>
  );
  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={style}>
        {Inner}
      </TouchableOpacity>
    );
  }
  return <View style={style}>{Inner}</View>;
}

const styles = StyleSheet.create({
  cover: {
    borderRadius: 16,
    overflow: 'hidden',
    aspectRatio: 3 / 4.15,
    flexDirection: 'column',
    justifyContent: 'flex-end',
    padding: 13,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  band: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '55%' },
  spine: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 7,
    backgroundColor: 'rgba(0,0,0,0.32)',
  },
  frame: {
    position: 'absolute',
    left: 7,
    right: 7,
    top: 7,
    bottom: 7,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.26)',
    borderRadius: 11,
  },
  text: { position: 'relative', zIndex: 2 },
  genre: {
    fontSize: 8.5,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.82)',
    marginBottom: 4,
  },
  title: {
    fontFamily: SERIF,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 18,
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  author: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '500',
    marginTop: 5,
    paddingTop: 5,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.28)',
  },
  badgeFree: {
    position: 'absolute',
    top: 9,
    left: 9,
    zIndex: 3,
    backgroundColor: 'rgba(87,201,138,0.92)',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeFreeText: { fontSize: 9, fontWeight: '700', letterSpacing: 0.5, color: '#06281a' },
  badgeLock: {
    position: 'absolute',
    top: 9,
    left: 9,
    zIndex: 3,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(8,30,19,0.62)',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeLockText: { fontSize: 9, fontWeight: '700', color: '#B9D2B6' },
});
