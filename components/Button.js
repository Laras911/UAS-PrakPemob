import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { colors } from '../styles/neomorphicStyles';

const Button = ({ 
  title, 
  onPress, 
  type = 'primary', 
  loading = false,
  disabled = false,
  style,
  textStyle 
}) => {
  const getButtonStyle = () => {
    switch(type) {
      case 'primary':
        return styles.primary;
      case 'success':
        return styles.success;
      case 'danger':
        return styles.danger;
      case 'warning':
        return styles.warning;
      default:
        return styles.primary;
    }
  };

  const getTextStyle = () => {
    switch(type) {
      case 'primary':
        return styles.primaryText;
      case 'success':
        return styles.successText;
      case 'danger':
        return styles.dangerText;
      case 'warning':
        return styles.warningText;
      default:
        return styles.primaryText;
    }
  };

  return (
    <TouchableOpacity
      style={[styles.button, getButtonStyle(), disabled && styles.disabled, style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={colors.white} size="small" />
      ) : (
        <Text style={[styles.text, getTextStyle(), textStyle]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    minHeight: 50,
  },
  primary: {
    backgroundColor: colors.accent,
  },
  success: {
    backgroundColor: colors.success,
  },
  danger: {
    backgroundColor: colors.danger,
  },
  warning: {
    backgroundColor: colors.warning,
  },
  disabled: {
    opacity: 0.5,
    elevation: 0,
  },
  text: {
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  primaryText: {
    color: colors.white,
  },
  successText: {
    color: colors.white,
  },
  dangerText: {
    color: colors.white,
  },
  warningText: {
    color: colors.white,
  },
});

export default Button;