import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export function AuthInput({
  label,
  headerRight,
  leftIcon,
  rightIcon,
  onRightIconPress,
  isPassword = false,
  containerStyle,
  style,
  placeholderTextColor = '#4B5565',
  ...props
}) {
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(!isPassword);

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  const actualRightIcon = isPassword
    ? showPassword
      ? 'eye-off-outline'
      : 'eye-outline'
    : rightIcon;

  const actualOnRightIconPress = isPassword ? togglePasswordVisibility : onRightIconPress;

  return (
    <View style={[styles.fieldContainer, containerStyle]}>
      {(label || headerRight) && (
        <View style={styles.headerRow}>
          {label ? <Text style={styles.label}>{label}</Text> : <View />}
          {headerRight}
        </View>
      )}

      <View style={[styles.inputWrapper, isFocused && styles.inputWrapperFocused]}>
        {leftIcon && (
          <Ionicons
            name={leftIcon}
            size={18}
            color={isFocused ? '#E2E8F0' : '#64748B'}
            style={styles.leftIconStyle}
          />
        )}

        <TextInput
          style={[styles.input, style]}
          placeholderTextColor={placeholderTextColor}
          secureTextEntry={isPassword && !showPassword}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          selectionColor="#FF3B56"
          {...props}
        />

        {actualRightIcon && (
          <TouchableOpacity
            onPress={actualOnRightIconPress}
            disabled={!actualOnRightIconPress}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={styles.rightIconContainer}
          >
            <Ionicons
              name={actualRightIcon}
              size={18}
              color={isFocused ? '#E2E8F0' : '#64748B'}
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fieldContainer: {
    marginBottom: 16,
    width: '100%',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    color: '#8E9AAB',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F1217',
    borderWidth: 1,
    borderColor: '#222834',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 48,
  },
  inputWrapperFocused: {
    borderColor: '#4A5568',
    backgroundColor: '#13171F',
  },
  leftIconStyle: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 14,
    height: '100%',
    paddingVertical: 0,
  },
  rightIconContainer: {
    marginLeft: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
