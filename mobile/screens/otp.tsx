import Header from '@/components/Header';
import { useAuthStore } from '@/store/authStore';
import { ThemeColors } from '@/theme/colors';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import { useNavigation, useRoute } from '@react-navigation/native';
import apiClient from '@/services/apiClient';
import { ENDPOINTS } from '@/constants/api';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Alert, Image, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Button from '../components/Button2';
import GradientText from '../components/GradientText';
import TopCircles from '../components/TopCitrcles';

const OTP = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const fromForgetPassword: boolean = route.params?.fromForgetPassword ?? false;
  const email: string = route.params?.email ?? '';

  const { verifyResetOtp, verifyEmailConfirm, isLoading } = useAuthStore();
  const [otp, setOtp] = useState(['', '', '', '']);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isResending, setIsResending] = useState(false);
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const colors = useThemeColors();

  useEffect(() => {
    if (!fromForgetPassword && email) {
      apiClient.post(ENDPOINTS.VERIFY_EMAIL, { email }).catch(() => {});
    }
  }, [fromForgetPassword, email]);

  useEffect(() => {
    if (timeLeft === 0) return;
    const timer = setInterval(() => setTimeLeft((p) => p - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleOtpChange = (value: string, index: number) => {
    if (value.length > 1) {
      const pasted = value.slice(0, 4).split('');
      const newOtp = [...otp];
      pasted.forEach((c, i) => {
        if (index + i < 4) newOtp[index + i] = c;
      });
      setOtp(newOtp);
      const last = Math.min(index + pasted.length - 1, 3);
      inputRefs.current[last]?.focus();
      return;
    }
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 3) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleResend = async () => {
    setIsResending(true);
    try {
      if (fromForgetPassword) {
        await apiClient.post(ENDPOINTS.PASSWORD_RESET, { email });
      } else {
        await apiClient.post(ENDPOINTS.VERIFY_EMAIL, { email });
      }
      setOtp(['', '', '', '']);
      setTimeLeft(30);
      inputRefs.current[0]?.focus();
    } catch {
      Alert.alert(t('common.error'), 'Could not resend. Please try again.');
    } finally {
      setIsResending(false);
    }
  };

  const handleSubmit = async () => {
    const code = otp.join('');
    if (code.length < 4) {
      Alert.alert(t('auth.validationError'), 'Please enter the 4-digit code.');
      return;
    }

    try {
      if (fromForgetPassword) {
        const resetToken = await verifyResetOtp({ email, code });
        navigation.navigate('ResetPassword', { email, reset_token: resetToken });
      } else {
        await verifyEmailConfirm({ email, code });
        const { isDoctor } = useAuthStore.getState();
        navigation.reset({
          index: 0,
          routes: [{ name: isDoctor ? 'DoctorMainTabs' : 'MainTabs' }],
        });
      }
    } catch (err: any) {
      Alert.alert(t('common.error'), err?.message ?? 'Invalid or expired code. Please try again.');
    }
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background,
        paddingHorizontal: 30,
        alignItems: 'center',
        width: '100%',
      }}
    >
      <TopCircles />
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
      <Image
        source={require('../assets/otp.png')}
        style={{ width: 300, height: 300, marginTop: -200 }}
        resizeMode="contain"
      />

      <HeaderSection fromForgetPassword={fromForgetPassword} email={email} />

      <OtpInputs
        otp={otp}
        handleOtpChange={handleOtpChange}
        handleKeyPress={handleKeyPress}
        inputRefs={inputRefs}
        colors={colors}
      />

      <Timer timeLeft={timeLeft} colors={colors} />
      <Resend
        timeLeft={timeLeft}
        handleResend={handleResend}
        isResending={isResending}
        colors={colors}
      />

      <View style={{ width: '100%', marginTop: 20 }}>
        <Button
          title={t('auth.verifyOtp')}
          onPress={handleSubmit}
          loading={isLoading}
          style={{ marginLeft: 20 }}
        />
      </View>
    </View>
  );
};

export default OTP;

const HeaderSection = ({
  fromForgetPassword,
  email,
}: {
  fromForgetPassword: boolean;
  email: string;
}) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  return (
    <View style={{ alignItems: 'center', marginBottom: 30 }}>
      <Text
        style={{
          ...typography.h3,
          color: colors.textPrimary,
          textAlign: 'center',
          marginTop: -20,
          marginBottom: 10,
        }}
      >
        {fromForgetPassword ? 'Check Your Email' : t('auth.otpTitle')}
      </Text>
      <Text style={{ ...typography.body, color: colors.textPrimary, textAlign: 'center' }}>
        {t('auth.otpSubtitle')}
      </Text>
      {email ? (
        <Text
          style={{
            ...typography.body,
            fontFamily: fontFamily.bold,
            color: colors.textPrimary,
            textAlign: 'center',
            marginTop: 6,
          }}
        >
          {email}
        </Text>
      ) : null}
      <Text
        style={{
          ...typography.caption,
          color: colors.textTertiary,
          textAlign: 'center',
          marginTop: 8,
        }}
      >
        Enter the code below to continue.
      </Text>
    </View>
  );
};

const OtpInputs = ({ otp, handleOtpChange, handleKeyPress, inputRefs, colors }: any) => (
  <View style={{ flexDirection: 'row', gap: 16, marginBottom: 25 }}>
    {otp.map((value: string, i: number) => (
      <TouchableOpacity key={i} activeOpacity={1} onPress={() => inputRefs.current[i]?.focus()}>
        <LinearGradient
          colors={['#0095CF', '#04CF9E']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{
            width: 50,
            height: 50,
            borderRadius: 30,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <View
            style={{
              width: 47,
              height: 47,
              backgroundColor: colors.surface,
              borderRadius: 25,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <TextInput
              ref={(ref: any) => (inputRefs.current[i] = ref)}
              value={value}
              onChangeText={(text) => handleOtpChange(text, i)}
              onKeyPress={(e) => handleKeyPress(e, i)}
              keyboardType="number-pad"
              maxLength={1}
              style={{
                ...typography.bodyLarge,
                fontFamily: fontFamily.semiBold,
                color: colors.textPrimary,
                textAlign: 'center',
                width: '100%',
              }}
            />
          </View>
        </LinearGradient>
      </TouchableOpacity>
    ))}
  </View>
);

const Timer = ({ timeLeft, colors }: { timeLeft: number; colors: any }) => {
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const formatted = `${String(mins).padStart(2, '0')}.${String(secs).padStart(2, '0')}`;
  return (
    <Text
      style={{
        ...typography.h4,
        fontFamily: fontFamily.medium,
        color: colors.textPrimary,
        marginBottom: 20,
      }}
    >
      {formatted}
    </Text>
  );
};

const Resend = ({
  timeLeft,
  handleResend,
  isResending,
  colors,
}: {
  timeLeft: number;
  handleResend: () => void;
  isResending: boolean;
  colors: any;
}) => {
  const { t } = useTranslation();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <Text style={{ ...typography.body, color: colors.textTertiary }}>
        Didn&apos;t receive it?
      </Text>
      <TouchableOpacity onPress={handleResend} disabled={timeLeft > 0 || isResending}>
        <GradientText
          style={{ ...typography.body, opacity: timeLeft > 0 || isResending ? 0.5 : 1 }}
        >
          {isResending ? t('common.loading') : t('auth.resendCode')}
        </GradientText>
      </TouchableOpacity>
    </View>
  );
};
