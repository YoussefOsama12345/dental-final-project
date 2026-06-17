import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { useThemedStyles } from '@/theme/useTheme';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { I18nManager, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Button from '../components/Button';

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.background,
      alignItems: 'center',
      justifyContent: 'center',
      margin: spacing.xl,
    },
    backButton: {
      position: 'absolute',
      top: 40,
      left: I18nManager.isRTL ? undefined : 0,
      right: I18nManager.isRTL ? 0 : undefined,
      zIndex: 10,
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    backArrow: {
      width: 24,
      height: 24,
      transform: I18nManager.isRTL ? [{ scaleX: -1 }] : [],
    },
    iconContainer: {
      position: 'absolute',
      top: 60,
      alignItems: 'center',
      justifyContent: 'center',
      width: '100%',
    },
    iconImage: {
      width: 220,
      height: 220,
      top: 20,
    },
    textContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      width: '100%',
    },
    mainText: {
      ...typography.h1,
      color: c.textPrimary,
      textAlign: 'center',
      marginBottom: spacing.lg,
    },
    subText: {
      ...typography.body,
      color: c.textPrimary,
      textAlign: 'center',
      paddingHorizontal: spacing.xl,
    },
    buttonContainer: {
      position: 'absolute',
      bottom: spacing.ctaBottom,
      alignItems: 'center',
      justifyContent: 'center',
      width: '100%',
    },
  });

const ResultGreen = () => {
  const navigation = useNavigation();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Image
          source={require('../assets/images/backarrow.png')}
          style={styles.backArrow}
          resizeMode="contain"
        />
      </TouchableOpacity>
      <View style={styles.iconContainer}>
        <Image
          source={require('../assets/images/green.png')}
          style={styles.iconImage}
          resizeMode="contain"
        />
      </View>

      <View style={styles.textContainer}>
        <Text style={styles.mainText}>{t('aiScan.greenTitle')}</Text>
        <Text style={styles.subText}>{t('aiScan.greenMessage')}</Text>
      </View>

      <View style={styles.buttonContainer}>
        <Button
          text={t('aiScan.backToHome')}
          onPress={() => (navigation as any).navigate('HealthySmileGuide')}
        />
      </View>
    </View>
  );
};

export default ResultGreen;
