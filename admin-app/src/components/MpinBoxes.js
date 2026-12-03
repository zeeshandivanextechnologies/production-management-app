import React, { useRef } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { COLORS } from '../constants/appTheme';

/**
 * 4-digit MPIN input rendered as 4 separate digit boxes (1 digit per box).
 */
export default function MpinBoxes({ value = '', onChange, secure = true }) {
  const refs = [useRef(null), useRef(null), useRef(null), useRef(null)];
  const digits = [0, 1, 2, 3].map((i) => value[i] || '');

  const handleChange = (text, idx) => {
    const clean = text.replace(/[^0-9]/g, '');
    if (!clean) {
      const next = digits.map((d, i) => (i === idx ? '' : d)).join('');
      onChange(next);
      return;
    }

    // Handle paste of multiple digits or single digit
    const arr = [...digits];
    if (clean.length > 1) {
      for (let i = 0; i < 4; i++) arr[i] = clean[i] || '';
      onChange(arr.join('').slice(0, 4));
      const focusIdx = Math.min(clean.length - 1, 3);
      refs[focusIdx]?.current?.focus();
      return;
    }

    arr[idx] = clean[0];
    onChange(arr.join(''));
    if (idx < 3) {
      refs[idx + 1]?.current?.focus();
    }
  };

  const handleKeyPress = (e, idx) => {
    if (e.nativeEvent.key === 'Backspace' && !digits[idx] && idx > 0) {
      const arr = [...digits];
      arr[idx - 1] = '';
      onChange(arr.join(''));
      refs[idx - 1]?.current?.focus();
    }
  };

  return (
    <View style={styles.row}>
      {[0, 1, 2, 3].map((idx) => (
        <TextInput
          key={idx}
          ref={refs[idx]}
          value={digits[idx]}
          onChangeText={(t) => handleChange(t, idx)}
          onKeyPress={(e) => handleKeyPress(e, idx)}
          keyboardType="number-pad"
          maxLength={1}
          secureTextEntry={secure}
          selectTextOnFocus
          style={[styles.box, digits[idx] ? styles.boxFilled : null]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  box: {
    flex: 1,
    height: 52,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.text,
  },
  boxFilled: {
    borderColor: COLORS.primary,
    backgroundColor: '#F8FAFC',
  },
});
