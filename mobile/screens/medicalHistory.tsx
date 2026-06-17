import Header from '@/components/Header';
import { useAiScanStore } from '@/store/aiScanStore';
import type { AIResult } from '@/types/models';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const formatScanDateTime = (iso: string): { date: string; time: string } => {
  const d = new Date(iso);
  const date = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const time = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  return { date, time };
};

const SCAN_PLACEHOLDER = require('../assets/images/teeth1.png');

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.background,
    },
    centered: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: spacing.sectionGap,
      gap: 12,
    },
    loadingText: {
      ...typography.body,
      color: c.textSecondary,
      marginTop: spacing.xs,
    },
    errorText: {
      ...typography.body,
      color: c.error,
      textAlign: 'center',
    },
    retryButton: {
      paddingHorizontal: spacing.sectionGap,
      paddingVertical: 10,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: c.brand,
    },
    retryText: {
      ...typography.body,
      color: c.brand,
      fontWeight: '600',
    },
    emptyText: {
      ...typography.h4,
      color: c.textPrimary,
      textAlign: 'center',
    },
    emptySubText: {
      ...typography.body,
      color: c.textSecondary,
      textAlign: 'center',
      lineHeight: 20,
    },
    content: {
      padding: spacing.md,
      paddingBottom: 40,
      gap: 4,
    },
    scanCard: {
      flexDirection: 'row',
      backgroundColor: c.surface,
      borderRadius: spacing.inputRadius,
      padding: 12,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: c.border,
    },
    scanImage: {
      width: 140,
      height: 90,
      borderRadius: 18,
      marginEnd: 12,
    },
    scanInfo: {
      flex: 1,
      justifyContent: 'space-between',
    },
    dateTime: {
      ...typography.caption,
      color: c.textSecondary,
      marginBottom: 2,
    },
    scanType: {
      ...typography.caption,
      fontFamily: fontFamily.bold,
      color: c.textPrimary,
      marginBottom: 4,
    },
    conditionContainer: {
      flexDirection: 'row',
      marginBottom: spacing.xs,
    },
    detectedLabel: {
      ...typography.caption,
      color: c.textPrimary,
    },
    conditionText: {
      ...typography.caption,
      fontFamily: fontFamily.semiBold,
      color: '#06B6D4',
    },
    buttonsContainer: {
      flexDirection: 'row',
      gap: 8,
      alignItems: 'center',
    },
    viewDetailsButton: {
      borderRadius: 6,
      overflow: 'hidden',
    },
    viewDetailsGradient: {
      paddingVertical: 8,
      paddingHorizontal: spacing.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    viewDetailsText: {
      ...typography.caption,
      fontFamily: fontFamily.semiBold,
      color: c.textOnBrand,
    },
    deleteButton: {
      borderRadius: 6,
      overflow: 'hidden',
    },
    deleteGradient: {
      paddingVertical: 8,
      paddingHorizontal: spacing.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    deleteText: {
      ...typography.caption,
      fontFamily: fontFamily.semiBold,
      color: c.textOnBrand,
    },
  });

const MedicalHistory = () => {
  const navigation = useNavigation();
  const { scanHistory, isLoadingHistory, error, fetchScanHistory, setSelectedScan, deleteScan } =
    useAiScanStore();
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  useEffect(() => {
    fetchScanHistory().catch(() => {});
  }, [fetchScanHistory]);

  const handleViewDetails = (scan: AIResult) => {
    setSelectedScan(scan);
    (navigation as any).navigate('ScanDetails');
  };

  const handleDelete = (scan: AIResult) => {
    Alert.alert(t('aiScan.result'), t('aiScan.noHistory'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: () => {
          deleteScan(scan.id).catch(() => {
            Alert.alert(t('common.error'), t('common.unexpectedError'));
          });
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <Header title={t('medicalHistory.title')} />

      {isLoadingHistory ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.brand} />
          <Text style={styles.loadingText}>{t('common.loading')}</Text>
        </View>
      ) : error && scanHistory.length === 0 ? (
        <View style={styles.centered}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => fetchScanHistory().catch(() => {})}
          >
            <Text style={styles.retryText}>{t('common.retry')}</Text>
          </TouchableOpacity>
        </View>
      ) : scanHistory.length === 0 ? (
        <View style={styles.centered}>
          <Text style={styles.emptyText}>{t('aiScan.noHistory')}</Text>
          <Text style={styles.emptySubText}>{t('aiScan.instructions')}</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {scanHistory.map((scan) => {
            const { date, time } = formatScanDateTime(scan.created_at);
            const conditionLabel = scan.predicted_class
              ? scan.predicted_class.charAt(0).toUpperCase() + scan.predicted_class.slice(1)
              : t('common.noResults');
            return (
              <View key={scan.id} style={styles.scanCard}>
                <Image source={SCAN_PLACEHOLDER} style={styles.scanImage} resizeMode="cover" />
                <View style={styles.scanInfo}>
                  <Text style={styles.dateTime}>
                    {date} | {time}
                  </Text>
                  <Text style={styles.scanType}>{t('aiScan.title')}</Text>
                  <View style={styles.conditionContainer}>
                    <Text style={styles.detectedLabel}>{t('aiScan.issues')}: </Text>
                    <Text style={styles.conditionText}>{conditionLabel}</Text>
                  </View>
                  <View style={styles.buttonsContainer}>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      style={styles.viewDetailsButton}
                      onPress={() => handleViewDetails(scan)}
                    >
                      <LinearGradient
                        colors={['#0EA5E9', '#10B981']}
                        start={{ x: 0.5, y: 0 }}
                        end={{ x: 0.5, y: 1 }}
                        style={styles.viewDetailsGradient}
                      >
                        <Text style={styles.viewDetailsText}>{t('aiScan.viewDetails')}</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      style={styles.deleteButton}
                      onPress={() => handleDelete(scan)}
                    >
                      <LinearGradient
                        colors={['#DC2626', '#EF4444']}
                        start={{ x: 0.5, y: 0 }}
                        end={{ x: 0.5, y: 1 }}
                        style={styles.deleteGradient}
                      >
                        <Text style={styles.deleteText}>{t('common.delete')}</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
};

export default MedicalHistory;
