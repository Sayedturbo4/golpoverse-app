import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useApp } from '../context/AppContext';
import { COVER_PRESETS } from '../data/covers';
import { UploadIcon, CheckIcon } from './Icon';

// Profile cover picker: 4 preset two-band swatches + upload from gallery.
// Presets are colour pairs (the demo's photos can't be snapshot-pushed).
export default function CoverPicker({ visible, onClose }) {
  const { user, setCover, showToast, t, theme } = useApp();

  const pick = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });
    if (!res.canceled && res.assets?.[0]?.uri) {
      setCover(res.assets[0].uri);
      showToast(t('coverUpdated'));
      onClose();
    }
  };

  const choose = (id) => {
    setCover(id);
    showToast(t('coverUpdated'));
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.scrim} activeOpacity={1} onPress={onClose}>
        <View style={[styles.sheet, { backgroundColor: theme.bgDeep, borderColor: theme.rim }]}>
          <Text style={[styles.title, { color: theme.text }]}>{t('coverTitle')}</Text>
          <Text style={[styles.sub, { color: theme.textMuted }]}>{t('coverSub')}</Text>
          <Text style={[styles.label, { color: theme.textMuted }]}>{t('choosePreset')}</Text>
          <View style={styles.grid}>
            {COVER_PRESETS.map((c) => (
              <TouchableOpacity
                key={c.id}
                activeOpacity={0.85}
                onPress={() => choose(c.id)}
                style={[styles.swatch, user?.cover === c.id && { borderColor: theme.gold, borderWidth: 2 }]}
              >
                <View style={[styles.swatchTop, { backgroundColor: c.colors[0] }]} />
                <View style={[styles.swatchBottom, { backgroundColor: c.colors[1] }]} />
                {user?.cover === c.id ? (
                  <View style={styles.check}>
                    <CheckIcon size={14} color="#FFFFFF" />
                  </View>
                ) : null}
                <Text style={styles.swatchName}>{t(c.nameKey)}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={pick}
            style={[styles.upload, { backgroundColor: theme.glass, borderColor: theme.rim }]}
          >
            <UploadIcon size={20} color={theme.text} />
            <Text style={[styles.uploadText, { color: theme.text }]}>{t('uploadGallery')}</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, borderTopWidth: 1, padding: 20, paddingBottom: 34 },
  title: { fontSize: 19, fontWeight: '800' },
  sub: { marginTop: 4, lineHeight: 20 },
  label: { fontSize: 13, fontWeight: '700', marginTop: 16, marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  swatch: {
    width: '47%',
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  swatchTop: { height: 44 },
  swatchBottom: { height: 26 },
  check: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchName: {
    position: 'absolute',
    left: 10,
    bottom: 8,
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  upload: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 13,
    marginTop: 16,
  },
  uploadText: { fontWeight: '700', fontSize: 15 },
});
