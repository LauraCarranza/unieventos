import React, { useState } from 'react';
import { View, TextInput, Text, TouchableOpacity, StyleSheet, useColorScheme, TextInputProps } from 'react-native';
import { Colors } from '@/constants/Colors';

interface Props extends TextInputProps {
  label?: string;
  error?: string;
  rightIcon?: React.ReactNode;
  leftIcon?: React.ReactNode;
}

export const Input: React.FC<Props> = ({ label, error, rightIcon, leftIcon, style, ...props }) => {
  const [focused, setFocused] = useState(false);
  const isDark = useColorScheme() === 'dark';

  return (
    <View style={styles.container}>
      {label && <Text style={[styles.label, { color: isDark ? '#E5E7EB' : Colors.text }]}>{label}</Text>}
      <View style={[
        styles.inputWrapper,
        { borderColor: error ? Colors.error : focused ? Colors.primary : isDark ? Colors.borderDark : Colors.border,
          backgroundColor: isDark ? Colors.surfaceDark : Colors.surface },
      ]}>
        {leftIcon && <View style={styles.iconLeft}>{leftIcon}</View>}
        <TextInput
          style={[styles.input, { color: isDark ? '#F1F1F1' : Colors.text, paddingLeft: leftIcon ? 0 : 14 }, style]}
          placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...props}
        />
        {rightIcon && <View style={styles.iconRight}>{rightIcon}</View>}
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderRadius: 12, minHeight: 50 },
  input: { flex: 1, fontSize: 15, paddingHorizontal: 14, paddingVertical: 12 },
  iconLeft: { paddingLeft: 14 },
  iconRight: { paddingRight: 14 },
  error: { fontSize: 12, color: Colors.error, marginTop: 4 },
});