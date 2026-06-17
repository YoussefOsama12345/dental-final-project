import GradientText from '@/components/GradientText';
import { useAuthStore } from '@/store/authStore';
import { typography } from '@/theme/typography';
import { useNavigation } from '@react-navigation/native';
import { useEffect } from 'react';
import { Image, ImageBackground, StyleSheet, View } from 'react-native';

const Splash = () => {
  const navigation = useNavigation<any>();
  const { isAuthenticated, isInitialized, isDoctor, initialize } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (!isInitialized) return;

    const timer = setTimeout(() => {
      if (isAuthenticated) {
        navigation.reset({
          index: 0,
          routes: [{ name: isDoctor ? 'DoctorMainTabs' : 'MainTabs' }],
        });
      } else {
        navigation.reset({
          index: 0,
          routes: [{ name: 'OnboardOne' }],
        });
      }
    }, 2500);

    return () => clearTimeout(timer);
  }, [isInitialized, isAuthenticated, isDoctor, navigation]);

  return (
    <ImageBackground
      source={require('../assets/bgSplash.jpg')}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <Image source={require('../assets/logo.png')} style={styles.logo} resizeMode="contain" />
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlay: {
    alignItems: 'center',
  },
  logo: {
    width: 230,
    height: 208,
    marginBottom: 15,
  },
  title: {
    ...typography.display,
    fontSize: 48,
    textAlign: 'center',
    marginLeft: 15,
  },
});

export default Splash;
