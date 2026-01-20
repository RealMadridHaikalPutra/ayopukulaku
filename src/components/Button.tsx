// Reusable Button component with red and white theme
import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { Theme } from '../constants/theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  style,
  textStyle,
}) => {
  const buttonStyle = [
    styles.base,
    styles[variant],
    styles[size],
    disabled && styles.disabled,
    style,
  ];

  const buttonTextStyle = [
    styles.text,
    styles[`${variant}Text`],
    styles[`${size}Text`],
    disabled && styles.disabledText,
    textStyle,
  ];

  return (
    <TouchableOpacity
      style={buttonStyle}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading }}
      accessibilityLabel={title}
    >
      {loading ? (
        <ActivityIndicator 
          color={variant === 'outline' ? Theme.colors.primary : Theme.colors.white} 
          size="small" 
        />
      ) : (
        <Text style={buttonTextStyle}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: Theme.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    ...Theme.shadows.small,
  },
  
  // Variants
  primary: {
    backgroundColor: Theme.colors.primary,
  },
  secondary: {
    backgroundColor: Theme.colors.lightGray,
    borderWidth: 1,
    borderColor: Theme.colors.border,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: Theme.colors.primary,
  },
  danger: {
    backgroundColor: Theme.colors.error,
  },

  // Sizes
  small: {
    paddingVertical: Theme.spacing.xs,
    paddingHorizontal: Theme.spacing.md,
    minHeight: 36,
  },
  medium: {
    paddingVertical: Theme.spacing.sm,
    paddingHorizontal: Theme.spacing.lg,
    minHeight: 44,
  },
  large: {
    paddingVertical: Theme.spacing.md,
    paddingHorizontal: Theme.spacing.xl,
    minHeight: 52,
  },

  // Disabled
  disabled: {
    backgroundColor: Theme.colors.gray,
    borderColor: Theme.colors.gray,
  },

  // Text styles
  text: {
    fontWeight: Theme.fontWeights.semibold,
    textAlign: 'center',
  },
  primaryText: {
    color: Theme.colors.white,
    fontSize: Theme.fontSizes.md,
  },
  secondaryText: {
    color: Theme.colors.dark,
    fontSize: Theme.fontSizes.md,
  },
  outlineText: {
    color: Theme.colors.primary,
    fontSize: Theme.fontSizes.md,
  },
  dangerText: {
    color: Theme.colors.white,
    fontSize: Theme.fontSizes.md,
  },

  // Size text
  smallText: {
    fontSize: Theme.fontSizes.sm,
  },
  mediumText: {
    fontSize: Theme.fontSizes.md,
  },
  largeText: {
    fontSize: Theme.fontSizes.lg,
  },

  disabledText: {
    color: Theme.colors.mediumGray,
  },
});