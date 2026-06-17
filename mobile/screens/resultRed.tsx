import GradientText from '@/components/GradientText';
import Header from '@/components/Header';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import { useAiScanStore } from '@/store/aiScanStore';
import { getScanImageUri, preloadScanImage } from '@/utils/scanImage';
import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Button from '../components/Button';

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.background,
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.xl,
    },
    textContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      width: '100%',
    },
    mainText: {
      ...typography.h2,
      color: c.textPrimary,
      textAlign: 'center',
      marginBottom: spacing.lg,
    },
    subText: {
      ...typography.bodyLarge,
      color: c.textSecondary,
      textAlign: 'center',
      paddingHorizontal: spacing.xl,
      fontFamily: fontFamily.semiBold,
    },
    buttonContainerAbsolute: {
      position: 'absolute',
      bottom: spacing.ctaBottom,
      alignItems: 'center',
      justifyContent: 'center',
      width: '100%',
      gap: spacing.md,
    },
    outlineButton: {
      width: '90%',
      backgroundColor: c.background,
      borderWidth: 1.5,
      borderColor: c.brand,
      borderRadius: spacing.buttonRadius,
      padding: 14,
      alignItems: 'center',
      justifyContent: 'center',
    },
    outlineButtonText: {
      ...typography.button,
      textAlign: 'center',
    },
  });

const ResultRed = () => {
  const navigation = useNavigation();
  const { currentResult, selectedImageUri } = useAiScanStore();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();
  const [isOpeningDetails, setIsOpeningDetails] = useState(false);

  const openScanDetails = async () => {
    setIsOpeningDetails(true);
    const imageUri = getScanImageUri(currentResult?.image_path, selectedImageUri);
    await preloadScanImage(imageUri);
    setIsOpeningDetails(false);
    (navigation as any).navigate('ScanDetails');
  };

  return (
    <View style={styles.container}>
      <Header
        title=""
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          backgroundColor: 'transparent',
          zIndex: 10,
        }}
      />

      <View style={styles.textContainer}>
        <Text style={styles.mainText}>{t('aiScan.redTitle')}</Text>
        <Text style={styles.subText}>{t('aiScan.redMessage')}</Text>
      </View>

      <View style={styles.buttonContainerAbsolute}>
        <Button
          text={t('aiScan.scanDetails')}
          onPress={openScanDetails}
          loading={isOpeningDetails}
          disabled={isOpeningDetails}
        />
        <TouchableOpacity
          style={styles.outlineButton}
          onPress={() => (navigation as any).navigate('MainTabs', { screen: 'explore' })}
          activeOpacity={0.8}
        >
          <GradientText style={styles.outlineButtonText}>{t('aiScan.bookDentist')}</GradientText>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default ResultRed;
