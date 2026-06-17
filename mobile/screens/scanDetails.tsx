import Header from '@/components/Header';
import { useAiScanStore } from '@/store/aiScanStore';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import { getScanImageUri } from '@/utils/scanImage';
import MaskedView from '@react-native-masked-view/masked-view';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const parseSuggestions = (text: string | null): string[] => {
  if (!text) return ['Consult your dentist for more information and appropriate treatment.'];
  return text
    .split(/\.\s+/)
    .map((s) => s.trim().replace(/\.$/, ''))
    .filter((s) => s.length > 0);
};

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.background,
    },
    content: {
      padding: spacing.screenPadding,
      paddingBottom: 200,
    },
    imageContainer: {
      top: -20,
      width: '100%',
      marginBottom: -5,
      borderRadius: spacing.cardRadius,
      overflow: 'hidden',
    },
    scanImage: {
      width: '100%',
      height: 200,
      borderRadius: 36,
    },
    diagnosisSection: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 4,
    },
    diagnosisLabel: {
      ...typography.h3,
      color: c.textPrimary,
      marginRight: 10,
      marginLeft: 4,
    },
    diagnosisValue: {
      ...typography.h2,
      fontFamily: fontFamily.semiBold,
      color: '#0EA5E9',
    },
    confidenceText: {
      ...typography.caption,
      color: c.textSecondary,
      marginLeft: 4,
      marginBottom: 10,
    },
    infoCard: {
      backgroundColor: '#E0F2FE',
      borderRadius: spacing.inputRadius,
      padding: 14,
      marginBottom: spacing.md,
      borderWidth: 2,
      borderColor: '#B3E5FC',
    },
    section: {
      marginBottom: 20,
    },
    lastSection: {
      marginBottom: 0,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    iconContainer: {
      width: 28,
      height: 28,
      marginRight: 10,
      justifyContent: 'center',
      alignItems: 'center',
    },
    iconImage: {
      width: 20,
      height: 20,
    },
    cardTitle: {
      ...typography.h4,
      color: c.textPrimary,
    },
    cardText: {
      ...typography.caption,
      color: c.textSecondary,
      lineHeight: 18,
      paddingLeft: 38,
    },
    recommendationList: {
      gap: 0,
      paddingLeft: 38,
    },
    bulletPoint: {
      ...typography.caption,
      color: c.textSecondary,
      lineHeight: 18,
    },
    buttonsContainer: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      padding: spacing.screenPadding,
      paddingBottom: spacing.ctaBottom,
      backgroundColor: c.background,
      borderTopWidth: 1,
      borderTopColor: c.borderLight,
    },
    scheduleButton: {
      borderRadius: spacing.buttonRadius,
      overflow: 'hidden',
      marginBottom: 12,
    },
    scheduleGradient: {
      paddingVertical: 16,
      paddingHorizontal: 32,
      alignItems: 'center',
      justifyContent: 'center',
    },
    scheduleText: {
      ...typography.button,
      fontFamily: fontFamily.bold,
      color: c.textOnBrand,
    },
    shareButton: {
      borderRadius: spacing.buttonRadius,
      borderWidth: 1,
      borderColor: '#0EA5E9',
      backgroundColor: c.background,
      paddingVertical: 14,
      paddingHorizontal: 32,
      alignItems: 'center',
      justifyContent: 'center',
    },
    shareText: {
      ...typography.button,
      fontFamily: fontFamily.bold,
      color: '#0EA5E9',
    },
  });

const ScanDetails = () => {
  const navigation = useNavigation();
  const { currentResult, selectedImageUri, selectedScan } = useAiScanStore();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  const isHistoryView = selectedScan !== null;
  const activeScan = isHistoryView ? selectedScan : (currentResult?.ai_result ?? null);

  const predictedClass = activeScan?.predicted_class ?? t('aiScan.noIssues');
  const conditionLabel = predictedClass.charAt(0).toUpperCase() + predictedClass.slice(1);

  const description = activeScan?.description ?? t('common.noResults');

  const suggestions = parseSuggestions(activeScan?.suggestion ?? null);

  const imageUri = !isHistoryView
    ? getScanImageUri(currentResult?.image_path, selectedImageUri)
    : null;

  const imageSource: any = imageUri ? { uri: imageUri } : require('../assets/images/teeth1.png');

  return (
    <View style={styles.container}>
      <Header title={t('aiScan.scanDetails')} />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.imageContainer}>
          <Image source={imageSource} style={styles.scanImage} resizeMode="cover" />
        </View>

        <View style={styles.diagnosisSection}>
          <Text style={styles.diagnosisLabel}>{t('medicalHistory.diagnosis')}:</Text>
          <MaskedView maskElement={<Text style={styles.diagnosisValue}>{conditionLabel}</Text>}>
            <LinearGradient
              colors={['#0EA5E9', '#10B981']}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
            >
              <Text style={[styles.diagnosisValue, { opacity: 0 }]}>{conditionLabel}</Text>
            </LinearGradient>
          </MaskedView>
        </View>

        {activeScan?.confidence_score != null && (
          <Text style={styles.confidenceText}>
            {t('aiScan.confidence')}: {Math.round(activeScan.confidence_score * 100)}%
          </Text>
        )}

        <View style={styles.infoCard}>
          <View style={styles.section}>
            <View style={styles.cardHeader}>
              <View style={styles.iconContainer}>
                <Image
                  source={require('../assets/images/description.png')}
                  style={styles.iconImage}
                  resizeMode="contain"
                />
              </View>
              <Text style={styles.cardTitle}>{t('aiScan.result')}</Text>
            </View>
            <Text style={styles.cardText}>{description}</Text>
          </View>

          <View style={[styles.section, styles.lastSection]}>
            <View style={styles.cardHeader}>
              <View style={styles.iconContainer}>
                <Image
                  source={require('../assets/images/recommendation.png')}
                  style={styles.iconImage}
                  resizeMode="contain"
                />
              </View>
              <Text style={styles.cardTitle}>{t('aiScan.recommendation')}</Text>
            </View>
            <View style={styles.recommendationList}>
              {suggestions.map((tip, idx) => (
                <Text key={idx} style={styles.bulletPoint}>
                  • {tip}
                </Text>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.buttonsContainer}>
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.scheduleButton}
          onPress={() => (navigation as any).navigate('MainTabs', { screen: 'explore' })}
        >
          <LinearGradient
            colors={['#0EA5E9', '#10B981']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.scheduleGradient}
          >
            <Text style={styles.scheduleText}>{t('aiScan.bookDentist')}</Text>
          </LinearGradient>
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.shareButton}
          onPress={() => Alert.alert(t('article.share'), t('common.comingSoon'))}
        >
          <MaskedView maskElement={<Text style={styles.shareText}>{t('article.share')}</Text>}>
            <LinearGradient
              colors={['#06B6D4', '#10B981']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={[styles.shareText, { opacity: 0 }]}>{t('article.share')}</Text>
            </LinearGradient>
          </MaskedView>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default ScanDetails;
