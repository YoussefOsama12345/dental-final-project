import Appointment from '@/components/Appointment';
import Header from '@/components/Header';
import Reservation from '@/components/Reservation';
import { useAppointmentStore } from '@/store/appointmentStore';
import { useDoctorStore } from '@/store/doctorStore';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import type { Appointment as AppointmentModel } from '@/types/models';
import MaskedView from '@react-native-masked-view/masked-view';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  Alert,
  Image,
  ImageSourcePropType,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

type TabType = 'Upcoming' | 'Completed' | 'Canceled';

const PLACEHOLDER_IMG: ImageSourcePropType = require('../assets/images/girldoctor.png');

const fmtDate = (d: string) =>
  new Date(d + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

const fmtTime = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${period}`;
};

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.background },
    loader: { marginTop: 40 },
    content: {
      paddingTop: spacing.lg,
      paddingBottom: spacing.bottomBarHeight,
    },
    emptyContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'flex-start',
      paddingHorizontal: 50,
    },
    emptyImage: { width: 300, height: 300 },
    emptyText: {
      ...typography.h4,
      fontFamily: fontFamily.semiBold,
      color: c.textSecondary,
      textAlign: 'center',
      marginTop: spacing.md,
    },
    cardWrapper: {
      marginBottom: spacing.lg,
    },
    buttonsRow: {
      flexDirection: 'row',
      marginHorizontal: spacing.xl,
      marginTop: spacing.md,
      gap: spacing.md,
    },
    outlineButtonWrap: { flex: 1, borderRadius: 30, overflow: 'hidden' },
    outlineButtonGradientBorder: { padding: 1, borderRadius: 30 },
    outlineButtonInner: {
      backgroundColor: c.background,
      borderRadius: 30,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    outlineButtonText: {
      ...typography.buttonSmall,
      textAlign: 'center',
    },
    solidButtonWrap: { flex: 1, borderRadius: 30, overflow: 'hidden' },
    solidButtonGradient: {
      paddingVertical: 13,
      paddingHorizontal: spacing.md,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 30,
    },
    solidButtonText: {
      ...typography.buttonSmall,
      color: c.textOnBrand,
      textAlign: 'center',
    },
  });

const MyAppointments = () => {
  const navigation = useNavigation<any>();
  const [activeTab, setActiveTab] = useState<TabType>('Upcoming');
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  const {
    upcoming,
    completed,
    cancelled,
    isLoading,
    fetchAppointments,
    cancelAppointment,
    setSelectedAppointment,
  } = useAppointmentStore();

  const { doctors, fetchDoctors, setSelectedDoctor } = useDoctorStore();

  useEffect(() => {
    fetchAppointments().catch(() => {});
  }, [fetchAppointments]);

  useEffect(() => {
    fetchDoctors().catch(() => {});
  }, [fetchDoctors]);

  const getDoctorName = useCallback(
    (dentistId: number) => {
      const doc = doctors.find((d) => d.id === dentistId);
      return doc
        ? `Dr. ${doc.dentist_first_name} ${doc.dentist_last_name}`
        : `Doctor #${dentistId}`;
    },
    [doctors]
  );

  const getDoctorImage = useCallback(
    (dentistId: number): ImageSourcePropType => {
      const doc = doctors.find((d) => d.id === dentistId);
      const url = doc?.profile_image_url ?? doc?.profile_image;
      return url ? { uri: url } : PLACEHOLDER_IMG;
    },
    [doctors]
  );

  const handleViewDetail = useCallback(
    (appt: AppointmentModel) => {
      setSelectedAppointment(appt);
      navigation.navigate('PatientInformationOn');
    },
    [navigation, setSelectedAppointment]
  );

  const handleCancel = useCallback(
    (appt: AppointmentModel) => {
      Alert.alert(t('appointments.cancelTitle'), t('appointments.cancelMessage'), [
        { text: t('common.no'), style: 'cancel' },
        {
          text: t('appointments.cancelAppointment'),
          style: 'destructive',
          onPress: () =>
            cancelAppointment(appt.id).catch((e: any) => Alert.alert(t('common.error'), e.message)),
        },
      ]);
    },
    [cancelAppointment, t]
  );

  const handleLeaveReview = useCallback(
    (appt: AppointmentModel) => {
      const doc = doctors.find((d) => d.id === appt.dentist_id);
      if (doc) setSelectedDoctor(doc);
      navigation.navigate('Comments');
    },
    [navigation, doctors, setSelectedDoctor]
  );

  const currentList =
    activeTab === 'Upcoming' ? upcoming : activeTab === 'Completed' ? completed : cancelled;

  const emptyLabels: Record<TabType, string> = {
    Upcoming: t('appointments.noAppointments'),
    Completed: t('appointments.noAppointments'),
    Canceled: t('appointments.noAppointments'),
  };

  const renderButtons = (appt: AppointmentModel) => {
    if (activeTab === 'Upcoming') {
      return (
        <View style={styles.buttonsRow}>
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.outlineButtonWrap}
            onPress={() => handleCancel(appt)}
          >
            <LinearGradient
              colors={['#06B6D4', '#10B981']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.outlineButtonGradientBorder}
            >
              <View style={styles.outlineButtonInner}>
                <MaskedView
                  maskElement={
                    <Text style={styles.outlineButtonText}>
                      {t('appointments.cancelAppointment')}
                    </Text>
                  }
                >
                  <LinearGradient
                    colors={['#06B6D4', '#10B981']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Text style={[styles.outlineButtonText, { opacity: 0 }]}>
                      {t('appointments.cancelAppointment')}
                    </Text>
                  </LinearGradient>
                </MaskedView>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.solidButtonWrap}
            onPress={() => handleViewDetail(appt)}
          >
            <LinearGradient
              colors={['#0EA5E9', '#10B981']}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={styles.solidButtonGradient}
            >
              <Text style={styles.solidButtonText}>{t('appointments.viewDetails')}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      );
    }

    if (activeTab === 'Completed') {
      return (
        <View style={styles.buttonsRow}>
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.outlineButtonWrap}
            onPress={() => handleViewDetail(appt)}
          >
            <LinearGradient
              colors={['#06B6D4', '#10B981']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.outlineButtonGradientBorder}
            >
              <View style={styles.outlineButtonInner}>
                <MaskedView
                  maskElement={
                    <Text style={styles.outlineButtonText}>{t('appointments.viewDetails')}</Text>
                  }
                >
                  <LinearGradient
                    colors={['#06B6D4', '#10B981']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Text style={[styles.outlineButtonText, { opacity: 0 }]}>
                      {t('appointments.viewDetails')}
                    </Text>
                  </LinearGradient>
                </MaskedView>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.solidButtonWrap}
            onPress={() => handleLeaveReview(appt)}
          >
            <LinearGradient
              colors={['#0EA5E9', '#10B981']}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={styles.solidButtonGradient}
            >
              <Text style={styles.solidButtonText}>{t('doctors.writeReview')}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={styles.buttonsRow}>
        <TouchableOpacity
          activeOpacity={0.8}
          style={[styles.solidButtonWrap, { flex: 1 }]}
          onPress={() => handleViewDetail(appt)}
        >
          <LinearGradient
            colors={['#0EA5E9', '#10B981']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.solidButtonGradient}
          >
            <Text style={styles.solidButtonText}>{t('appointments.viewDetails')}</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    );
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

      <Reservation activeTab={activeTab} onTabChange={setActiveTab} />

      {isLoading ? (
        <ActivityIndicator size="large" color={colors.brand} style={styles.loader} />
      ) : currentList.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Image
            source={require('../assets/images/board.png')}
            style={styles.emptyImage}
            resizeMode="contain"
          />
          <Text style={styles.emptyText}>{emptyLabels[activeTab]}</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {currentList.map((appt, index) => (
            <Animated.View
              key={appt.id}
              entering={FadeInDown.delay(Math.min(index * 80, 400)).duration(400)}
              style={styles.cardWrapper}
            >
              <Appointment
                doctorName={getDoctorName(appt.dentist_id)}
                doctorImage={getDoctorImage(appt.dentist_id)}
                appointmentType={appt.way_of_communication ?? 'Messaging'}
                status={activeTab === 'Canceled' ? 'Canceled' : activeTab}
                date={fmtDate(appt.date)}
                time={fmtTime(appt.time)}
                onPress={() => handleViewDetail(appt)}
              />
              {renderButtons(appt)}
            </Animated.View>
          ))}
        </ScrollView>
      )}
    </View>
  );
};

export default MyAppointments;
