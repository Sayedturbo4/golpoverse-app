// NightScene — the demo's full-screen background, drawn as an inline SVG
// (react-native-svg). Solid base #0D2B1A behind a night scene: sky gradient
// #1E4A30 -> #123620 -> #081D10, ~14 stars, crescent moon (#E9E5C9 cut by
// #1B4429), three hills, pine silhouettes and a pale winding path.
// Rendered once, fixed behind the whole navigator — screens are transparent
// so the scene shows through everywhere (login included, as in the demo).
import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, Stop, Rect, Circle, Path, Use } from 'react-native-svg';

const STARS = [
  [30, 60, 1.6, 0.5], [80, 140, 1.3, 0.4], [140, 50, 1.8, 0.6], [200, 100, 1.2, 0.35],
  [260, 60, 1.5, 0.55], [310, 160, 1.2, 0.4], [390, 70, 1.7, 0.6], [40, 220, 1.4, 0.45],
  [120, 260, 1.2, 0.34], [180, 180, 1.5, 0.5], [240, 240, 1.3, 0.42], [330, 250, 1.6, 0.55],
  [400, 200, 1.2, 0.38], [60, 330, 1.4, 0.48],
];

// [x, y (base), scale, fill]
const PINES = [
  [36, 700, 1.6, '#173D26'], [90, 730, 2.1, '#0F2F1D'], [150, 705, 1.4, '#081D10'],
  [210, 740, 2.3, '#173D26'], [285, 715, 1.5, '#0F2F1D'], [350, 745, 2.0, '#081D10'],
  [405, 715, 1.4, '#173D26'],
];

export default function NightScene() {
  return (
    <View style={styles.scene} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 430 920" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#1E4A30" />
            <Stop offset="0.55" stopColor="#123620" />
            <Stop offset="1" stopColor="#081D10" />
          </LinearGradient>
          <Path
            id="pine"
            d="M0 -36 L9 -10 L4.5 -10 L12 8 L6.5 8 L15 28 L-15 28 L-6.5 8 L-12 8 L-4.5 -10 L-9 -10 Z"
          />
        </Defs>
        <Rect x="0" y="0" width="430" height="920" fill="url(#sky)" />
        {STARS.map(([cx, cy, r, o], i) => (
          <Circle key={i} cx={cx} cy={cy} r={r} fill="#FFFFFF" opacity={o} />
        ))}
        {/* Crescent moon: pale disc cut by a dark disc */}
        <Circle cx="352" cy="112" r="33" fill="#E9E5C9" opacity="0.92" />
        <Circle cx="337" cy="101" r="29" fill="#1B4429" />
        {/* Hills, far to near, each with a thin pale ridge stroke */}
        <Path d="M0 560 Q 120 500 230 545 T 430 530 V 920 H 0 Z" fill="#2A5A3A" opacity="0.55" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        <Path d="M0 640 Q 140 590 260 630 T 430 620 V 920 H 0 Z" fill="#1D4630" opacity="0.88" stroke="rgba(255,255,255,0.13)" strokeWidth="1" />
        <Path d="M0 740 Q 160 690 300 735 T 430 720 V 920 H 0 Z" fill="#10301E" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
        {/* Pale winding path up the hills */}
        <Path d="M215 920 C 200 830 260 790 225 710 C 195 650 245 600 215 545" fill="none" stroke="rgba(233,229,201,0.16)" strokeWidth="7" strokeLinecap="round" />
        {/* Pine silhouettes */}
        {PINES.map(([x, y, s, fill], i) => (
          <Use key={i} href="#pine" transform={`translate(${x} ${y}) scale(${s})`} fill={fill} />
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  scene: { ...StyleSheet.absoluteFillObject },
});
