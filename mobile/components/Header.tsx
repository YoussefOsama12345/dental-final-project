import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { useThemedStyles } from '@/theme/useTheme';
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import {
  I18nManager,
  Image,
  ImageStyle,
  StyleSheet,
  Text,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface HeaderProps {
  title: string | React.ReactNode;
  onBackPress?: () => void;
  style?: ViewStyle;
  titleStyle?: TextStyle;
  iconStyle?: ImageStyle;
  rightComponent?: React.ReactNode;
}

const Header: React.FC<HeaderProps> = ({
  title,
  onBackPress,
  style,
  titleStyle,
  iconStyle,
  rightComponent,
}) => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const styles = useThemedStyles(createStyles);

  const handleBack = () => {
    if (onBackPress) {
      onBackPress();
    } else {
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    }
  };

  return (
    <View style={[styles.header, { paddingTop: insets.top + spacing.md }, style]}>
      <TouchableOpacity activeOpacity={0.7} style={styles.backButton} onPress={handleBack}>
        <Image
          source={require('../assets/images/backarrow.png')}
          style={[styles.arrow, I18nManager.isRTL && styles.arrowRTL, iconStyle]}
          resizeMode="contain"
        />
      </TouchableOpacity>
      {typeof title === 'string' ? (
        <Text style={[styles.title, titleStyle]}>{title}</Text>
      ) : (
        <View style={{ flex: 1, alignItems: 'center' }}>{title}</View>
      )}
      {rightComponent ? (
        <View style={styles.rightContainer}>{rightComponent}</View>
      ) : (
        <View style={styles.placeholder} />
      )}
    </View>
  );
};

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.lg,
      backgroundColor: c.background,
    },
    backButton: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    arrow: {
      width: 24,
      height: 24,
    },
    arrowRTL: {
      transform: [{ scaleX: -1 }],
    },
    title: {
      ...typography.h3,
      color: c.textPrimary,
      flex: 1,
      textAlign: 'center',
    },
    placeholder: {
      width: 40,
    },
    rightContainer: {
      minWidth: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });

export default Header;
