import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';

type ButtonProps = {
  text: string;
  onPress?: () => void;
  style?: ViewStyle;
  loading?: boolean;
  disabled?: boolean;
};

const Button = ({ text, onPress, style, loading, disabled }: ButtonProps) => {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const isDisabled = disabled || loading;
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[styles.root, style, isDisabled && { opacity: 0.6 }]}
      disabled={isDisabled}
    >
      <LinearGradient
        colors={[...colors.gradientPrimary]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.gradient}
      >
        <View style={styles.inner}>
          {loading && (
            <ActivityIndicator size="small" color={colors.textOnBrand} style={styles.spinner} />
          )}
          <Text style={styles.text}>{loading ? 'Please wait...' : text}</Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    root: {
      width: '90%',
      borderRadius: spacing.buttonRadius,
      overflow: 'hidden',
      backgroundColor: c.transparent,
    },
    gradient: {
      paddingVertical: spacing.lg,
      paddingHorizontal: spacing.xxxl,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: spacing.buttonRadius,
    },
    inner: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    spinner: {
      marginRight: spacing.sm,
    },
    text: {
      ...typography.button,
      color: c.textOnBrand,
      textAlign: 'center',
    },
  });

export default Button;
