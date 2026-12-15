// NightScene — the demo's full-screen background, drawn as an inline SVG
// (react-native-svg). Gradient #26523c -> #173d2b -> #0f2c1e, crescent
// moon (pale disc #efe9c9 cut by #24513a), 6 stars, 2 hills. NO pines,
// NO path — exactly the fixed UI demo's scene.
// Rendered once, fixed behind the whole navigator — screens are
// transparent so the scene shows through everywhere (login included).
import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, Stop, Rect, Circle, Path } from 'react-native-svg';

const STARS = [
  [56, 86, 1.6], [150, 60, 1.3], [238, 120, 1.2], [92, 210, 1.1], [356, 230, 1.3], [40, 330, 1.1],
];

export default function NightScene() {
  return (
    <View style={styles.scene} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#26523c" />
            <Stop offset="0.46" stopColor="#173d2b" />
            <Stop offset="1" stopColor="#0f2c1e" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="400" height="800" fill="url(#sky)" />
        {/* Crescent moon: pale disc cut by a dark disc */}
        <Circle cx="346" cy="66" r="19" fill="#efe9c9" opacity="0.4" />
        <Circle cx="337" cy="59" r="16" fill="#24513a" />
        {/* Stars */}
        {STARS.map(([cx, cy, r], i) => (
          <Circle key={i} cx={cx} cy={cy} r={r} fill="#f4efcf" opacity="0.75" />
        ))}
        {/* Hills */}
        <Path d="M0 660 Q110 605 220 645 T400 632 V800 H0Z" fill="#1d4630" opacity="0.5" />
        <Path d="M0 718 Q130 668 260 706 T400 698 V800 H0Z" fill="#123620" opacity="0.65" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  scene: { ...StyleSheet.absoluteFillObject },
});
