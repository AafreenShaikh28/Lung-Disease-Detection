import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';

interface ButtonProps {
  onPress: () => void;
  title: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export function Button({
  onPress,
  title,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  icon,
  style,
  textStyle,
}: ButtonProps) {
  const colors = useTheme();

  // Derived states built from the app's theme palette (Colors.light / Colors.dark)
  const palette = {
    primary: colors.primary,
    primaryText: colors.background,
    secondary: colors.card,
    secondaryText: colors.text,
    outlineBorder: colors.primary,
    outlineText: colors.primary,
    disabledBg: colors.card,
    disabledText: colors.textSecondary,
  };

  const getButtonStyles = (): StyleProp<ViewStyle> => {
    const base: any[] = [styles.button];

    // Variant styles
    if (disabled) {
      base.push({ backgroundColor: palette.disabledBg, borderColor: 'transparent' });
    } else {
      switch (variant) {
        case 'primary':
          base.push({ backgroundColor: palette.primary, borderColor: 'transparent' });
          break;
        case 'secondary':
          base.push({ backgroundColor: palette.secondary, borderColor: 'transparent' });
          break;
        case 'outline':
          base.push({
            backgroundColor: 'transparent',
            borderWidth: 1.5,
            borderColor: palette.outlineBorder,
          });
          break;
        case 'ghost':
          base.push({ backgroundColor: 'transparent', borderColor: 'transparent' });
          break;
      }
    }

    // Size styles
    switch (size) {
      case 'small':
        base.push(styles.smallButton);
        break;
      case 'medium':
        base.push(styles.mediumButton);
        break;
      case 'large':
        base.push(styles.largeButton);
        break;
    }

    return base;
  };

  const getTextStyles = (): StyleProp<TextStyle> => {
    const base: any[] = [styles.text];

    if (disabled) {
      base.push({ color: palette.disabledText });
    } else {
      switch (variant) {
        case 'primary':
          base.push({ color: palette.primaryText });
          break;
        case 'secondary':
          base.push({ color: palette.secondaryText });
          break;
        case 'outline':
          base.push({ color: palette.outlineText });
          break;
        case 'ghost':
          base.push({ color: colors.text });
          break;
      }
    }

    // Size styles
    switch (size) {
      case 'small':
        base.push(styles.smallText);
        break;
      case 'medium':
        base.push(styles.mediumText);
        break;
      case 'large':
        base.push(styles.largeText);
        break;
    }

    return base;
  };

  return (
    <Pressable
      onPress={disabled || loading ? undefined : onPress}
      style={({ pressed }) => [
        getButtonStyles(),
        pressed && !disabled && !loading && styles.pressed,
        style,
      ]}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
    >
      <View style={styles.contentContainer}>
        {loading ? (
          <ActivityIndicator
            size="small"
            color={variant === 'primary' && !disabled ? palette.primaryText : palette.primary}
            style={styles.loader}
          />
        ) : (
          <>
            {icon && <View style={styles.iconContainer}>{icon}</View>}
            <Text style={[getTextStyles(), textStyle]}>{title}</Text>
          </>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent',
    overflow: 'hidden',
  },
  contentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  smallButton: {
    paddingVertical: Spacing.one * 1.5,
    paddingHorizontal: Spacing.three,
  },
  mediumButton: {
    paddingVertical: Spacing.two * 1.5,
    paddingHorizontal: Spacing.four,
  },
  largeButton: {
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.five,
    width: '100%',
  },
  text: {
    fontWeight: '600',
    textAlign: 'center',
  },
  smallText: {
    fontSize: 14,
  },
  mediumText: {
    fontSize: 16,
  },
  largeText: {
    fontSize: 18,
  },
  loader: {
    marginVertical: 2,
  },
  iconContainer: {
    marginRight: Spacing.two,
  },
});