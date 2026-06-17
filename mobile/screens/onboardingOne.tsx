import { typography } from '@/theme/typography';
import { useThemeColors } from '@/theme/useTheme';
import { useNavigation } from '@react-navigation/native';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

const OnboardOne = () => {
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
      <Svg width={428} height={307} viewBox="0 0 428 307" fill="none">
        <Defs>
          <LinearGradient
            id="paint0_linear_223_4677"
            x1="214.5"
            y1="0"
            x2="214.5"
            y2="307"
            gradientUnits="userSpaceOnUse"
          >
            <Stop offset="0" stopColor="#0095CF" />
            <Stop offset="1" stopColor="#04CF9E" />
          </LinearGradient>
        </Defs>

        <Path
          d="M429 0H0V294.789C19.2483 303.479 43.7852 308.772 74.7005 306.455C166.97 299.383 346.287 173.593 429 140.533V0Z"
          fill="url(#paint0_linear_223_4677)"
        />
      </Svg>

      <Svg
        width={240}
        height={197}
        viewBox="0 0 240 197"
        fill="none"
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
        }}
      >
        <Path
          opacity={0.2}
          d="M241.178 0H0C1.19652 48.2727 19.514 94.549 51.6825 130.568C83.8509 166.587 127.776 190.003 175.617 196.637C200.773 181.029 223.339 167.897 241.178 159.741V0Z"
          fill="white"
        />
      </Svg>

      <Image
        source={require('../assets/onboarding1.png')}
        resizeMode="contain"
        style={{ width: 300 }}
      />

      <Text
        style={{
          ...typography.h2,
          fontSize: 26,
          color: colors.textPrimary,
        }}
      >
        {t('onboarding.slide1Title')}
      </Text>

      <Text
        style={{
          ...typography.bodyLarge,
          color: colors.textSecondary,
          textAlign: 'center',
          alignSelf: 'center',
          paddingHorizontal: 40,
        }}
      >
        {t('onboarding.slide1Subtitle')}
      </Text>

      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {[0, 1, 2].map((step, index) => (
          <View
            key={index}
            style={{
              width: step === 0 ? 14 : 10,
              height: step === 0 ? 14 : 10,
              borderRadius: 999,
              backgroundColor: step === 0 ? '#00A0C6' : '#CDECF5',
              marginRight: index !== 2 ? 12 : 0,
            }}
          />
        ))}
      </View>

      <View style={{ alignItems: 'center', gap: 16 }}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => (navigation as any).navigate('OnboardTwo')}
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

export default OnboardOne;
