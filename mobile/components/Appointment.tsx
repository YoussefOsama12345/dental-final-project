import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { useThemedStyles } from '@/theme/useTheme';
import MaskedView from '@react-native-masked-view/masked-view';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Image, ImageSourcePropType, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type AppointmentType = 'Voice Call' | 'Video Call' | 'Message' | 'Messaging';
type AppointmentStatus = 'Canceled' | 'Completed' | 'Upcoming';

type AppointmentProps = {
  doctorName: string;
  doctorImage: ImageSourcePropType;
  appointmentType: AppointmentType;
  status: AppointmentStatus;
  date: string;
  time: string;
  navigateTo?: string;
  onPress?: () => void;
};

const Appointment = ({
  doctorName,
  doctorImage,
  appointmentType,
  status,
  date,
  time,
  navigateTo = 'PatientInformationOn',
  onPress,
}: AppointmentProps) => {
  const navigation = useNavigation();
  const styles = useThemedStyles(createStyles);

  const getIconSource = () => {
    switch (appointmentType) {
      case 'Voice Call':
        return require('../assets/images/phone.png');
      case 'Video Call':
        return require('../assets/images/video.png');
      case 'Message':
      case 'Messaging':
        return require('../assets/images/smallicon4.png');
      default:
        return require('../assets/images/phone.png');
    }
  };

  const getStatusTagStyle = () => {
    switch (status) {
      case 'Upcoming':
        return styles.statusTagGreen;
      case 'Completed':
        return styles.statusTagBlue;
      case 'Canceled':
        return styles.statusTagRed;
      default:
        return styles.statusTagRed;
    }
  };

  const getStatusTextStyle = () => {
    switch (status) {
      case 'Upcoming':
        return styles.statusTextGreen;
      case 'Completed':
        return styles.statusTextBlue;
      case 'Canceled':
        return styles.statusTextRed;
      default:
        return styles.statusTextRed;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.profileContainer}>
        <TouchableOpacity
          activeOpacity={0.7}
          style={styles.profileBackground}
          onPress={onPress ?? (() => (navigation as any).navigate(navigateTo))}
        >
          <Image source={doctorImage} style={styles.profileImage} resizeMode="cover" />
        </TouchableOpacity>
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.doctorName}>{doctorName}</Text>
        <View style={styles.appointmentRow}>
          <Text style={styles.appointmentType}>{appointmentType} -</Text>
          {status === 'Upcoming' ? (
            <View style={styles.statusTagGradientContainer}>
              <LinearGradient
                colors={['#06B6D4', '#10B981']}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={styles.statusTagGradientBorder}
              >
                <View style={styles.statusTagGradientInner}>
                  <MaskedView maskElement={<Text style={styles.statusTextGradient}>{status}</Text>}>
                    <LinearGradient
                      colors={['#06B6D4', '#10B981']}
                      start={{ x: 0.5, y: 0 }}
                      end={{ x: 0.5, y: 1 }}
                    >
                      <Text style={[styles.statusTextGradient, { opacity: 0 }]}>{status}</Text>
                    </LinearGradient>
                  </MaskedView>
                </View>
              </LinearGradient>
            </View>
          ) : (
            <View style={[styles.statusTag, getStatusTagStyle()]}>
              <Text style={[styles.statusText, getStatusTextStyle()]}>{status}</Text>
            </View>
          )}
        </View>
        <Text style={styles.dateTime}>
          {date} | {time}
        </Text>
      </View>

      <View style={styles.iconContainer}>
        <LinearGradient
          colors={['#E0F2FE', '#D1FAE5']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.iconBackground}
        >
          <View style={styles.iconWrapper}>
            <MaskedView
              maskElement={
                <Image source={getIconSource()} style={styles.icon} resizeMode="contain" />
              }
              style={styles.iconMask}
            >
              <LinearGradient
                colors={['#06B6D4', '#10B981']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.iconGradient}
              >
                <Image
                  source={getIconSource()}
                  style={[styles.icon, { opacity: 0 }]}
                  resizeMode="contain"
                />
              </LinearGradient>
            </MaskedView>
          </View>
        </LinearGradient>
      </View>
    </View>
  );
};

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      padding: spacing.cardPadding,
      marginVertical: spacing.xs,
      alignItems: 'center',
    },
    profileContainer: {
      marginRight: spacing.md,
    },
    profileBackground: {
      width: 80,
      height: 80,
      borderRadius: spacing.cardRadius,
      overflow: 'hidden',
      justifyContent: 'center',
      alignItems: 'center',
    },
    profileImage: {
      width: '100%',
      height: '100%',
    },
    infoContainer: {
      flex: 1,
    },
    doctorName: {
      ...typography.h4,
      fontWeight: '700',
      color: c.textPrimary,
      marginBottom: spacing.xs,
    },
    appointmentRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 6,
    },
    appointmentType: {
      ...typography.body,
      color: c.textSecondary,
      marginRight: spacing.xs,
    },
    statusTag: {
      borderWidth: 1,
      borderRadius: 4,
      paddingHorizontal: 6,
      paddingVertical: 2,
      backgroundColor: c.surface,
    },
    statusTagGreen: {
      borderColor: c.success,
    },
    statusTagBlue: {
      borderColor: c.brand,
    },
    statusTagRed: {
      borderColor: c.error,
    },
    statusText: {
      ...typography.caption,
    },
    statusTextGreen: {
      color: c.success,
    },
    statusTextBlue: {
      color: c.brand,
    },
    statusTextRed: {
      color: c.error,
    },
    statusTagGradientContainer: {
      borderRadius: 4,
      overflow: 'hidden',
    },
    statusTagGradientBorder: {
      padding: 1,
      borderRadius: 4,
    },
    statusTagGradientInner: {
      backgroundColor: c.surface,
      borderRadius: 3,
      paddingHorizontal: 6,
      paddingVertical: 2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    statusTextGradient: {
      ...typography.caption,
      textAlign: 'center',
    },
    dateTime: {
      ...typography.body,
      color: c.textSecondary,
    },
    iconContainer: {
      marginLeft: 12,
    },
    iconBackground: {
      width: 42,
      height: 42,
      borderRadius: 21,
      justifyContent: 'center',
      alignItems: 'center',
    },
    iconWrapper: {
      width: 28,
      height: 28,
      justifyContent: 'center',
      alignItems: 'center',
    },
    iconMask: {
      width: 22,
      height: 22,
    },
    iconGradient: {
      width: 32,
      height: 32,
    },
    icon: {
      width: 18,
      height: 22,
    },
  });

export default Appointment;
