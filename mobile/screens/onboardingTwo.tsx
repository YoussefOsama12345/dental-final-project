import { typography } from '@/theme/typography';
import { useThemeColors } from '@/theme/useTheme';
import { useNavigation } from '@react-navigation/native';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

const OnboardTwo = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const colors = useThemeColors();

  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'flex-start',
        paddingBottom: 48,
        position: 'relative',
        gap: 16,
        backgroundColor: colors.background,
      }}
    >
      <Svg
        width={87}
        height={127}
        viewBox="0 0 87 127"
        fill="none"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          zIndex: 10,
        }}
      >
        <Path
          opacity={0.2}
          d="M87 0H-1V126.787C12.5 114.017 33 93.0382 68.6089 76.4682C79.3642 52.3996 85.6041 26.4548 87 0Z"
          fill="white"
        />
      </Svg>

      <Svg width={428} height={157} viewBox="0 0 428 157" fill="none">
        <Defs>
          <LinearGradient
            id="paint0_linear_223_4844"
            x1="213.625"
            y1="0"
            x2="213.625"
            y2="157"
            gradientUnits="userSpaceOnUse"
          >
            <Stop offset="0" stopColor="#0095CF" />
            <Stop offset="1" stopColor="#04CF9E" />
          </LinearGradient>
        </Defs>

        <Path
          d="M428.374 0H-1.12408V126.564C21.6007 104.535 81.5713 45.0525 209.898 52.658C326.908 59.5796 374.812 108.238 428.374 157V0Z"
          fill="url(#paint0_linear_223_4844)"
        />
      </Svg>

      <Image
        source={require('../assets/onboarding2.png')}
        resizeMode="contain"
        style={{ width: 400, height: 300 }}
      />

      <Text
        style={{
          ...typography.h2,
          fontSize: 26,
          color: colors.textPrimary,
        }}
      >
        {t('onboarding.slide2Title')}
      </Text>

      <Text
        style={{
          ...typography.bodyLarge,
          color: colors.textSecondary,
          textAlign: 'center',
          paddingHorizontal: 40,
        }}
      >
        {t('onboarding.slide2Subtitle')}
      </Text>

      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {[0, 1, 2].map((step, i) => (
          <View
            key={i}
            style={{
              width: step === 1 ? 14 : 10,
              height: step === 1 ? 14 : 10,
              borderRadius: 999,
              backgroundColor: step === 1 ? '#0095CF' : '#CDECF5',
              marginRight: i !== 2 ? 12 : 0,
            }}
          />
        ))}
      </View>

      <View style={{ alignItems: 'center', gap: 16 }}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => (navigation as any).navigate('OnboardThree')}
        >
          <View
            style={{
              width: 90,
              height: 90,
              borderRadius: 90,
              justifyContent: 'center',
              alignItems: 'center',
              borderWidth: 3,
              borderColor: 'rgba(0,160,198,0.15)',
            }}
          >
            <Svg width={70} height={70}>
              <Defs>
                <LinearGradient id="btnGrad" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor="#0095CF" />
                  <Stop offset="1" stopColor="#04CF9E" />
                </LinearGradient>
              </Defs>

              <Path
                d="M35 0
                C54.33 0 70 15.67 70 35
                C70 54.33 54.33 70 35 70
                C15.67 70 0 54.33 0 35
                C0 15.67 15.67 0 35 0Z"
                fill="url(#btnGrad)"
              />
            </Svg>

            <Svg
              width={45}
              height={45}
              viewBox="0 0 45 45"
              fill="none"
              style={{ position: 'absolute' }}
            >
              <Path
                d="M18.75 31.875L28.125 22.5L18.75 13.125"
                stroke="#EDF1F3"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </View>
        </TouchableOpacity>

        <TouchableOpacity activeOpacity={0.7} onPress={() => (navigation as any).navigate('Login')}>
          <Text
            style={{
              ...typography.bodyLarge,
              color: colors.textSecondary,
            }}
          >
            {t('common.skip')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default OnboardTwo;
