import { ThemeColors } from '@/theme/colors';
import { fontFamily, typography } from '@/theme/typography';
import { useThemedStyles } from '@/theme/useTheme';
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { Image, ImageSourcePropType, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type HomeHeaderProps = {
  userName?: string;
  avatarImage?: ImageSourcePropType;
  profileScreen?: string;
  onAvatarPress?: () => void;
};

const HomeHeader = ({
  userName = 'Yousef Ashraf',
  avatarImage,
  profileScreen = 'MyProfile',
  onAvatarPress,
}: HomeHeaderProps) => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={[styles.container, { marginTop: insets.top + 12 }]}>
      <TouchableOpacity
        style={styles.avatarWrapper}
        activeOpacity={0.7}
        onPress={onAvatarPress || (() => navigation.navigate(profileScreen))}
      >
        <Image
          source={avatarImage || require('@/assets/images/user.png')}
          style={styles.avatar}
          resizeMode="cover"
        />
      </TouchableOpacity>

      <View style={styles.textWrapper}>
        <Text style={styles.greeting}>Good Morning 👋</Text>
        <Text style={styles.name}>{userName}</Text>
      </View>

      <View style={styles.iconsWrapper}>
        <TouchableOpacity
          style={styles.iconButton}
          activeOpacity={0.7}
          onPress={() => navigation.navigate('TechnicalSupport')}
        >
          <Image source={require('@/assets/images/message.png')} style={styles.messageIcon} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default HomeHeader;

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    avatarWrapper: {
      width: 70,
      height: 70,
      borderRadius: 35,
      overflow: 'hidden',
    },
    avatar: {
      width: '100%',
      height: '100%',
    },
    textWrapper: {
      marginLeft: 16,
      flex: 1,
    },
    greeting: {
      ...typography.bodyLarge,
      color: c.textSecondary,
      fontFamily: 'PlusJakartaSans-Regular',
    },
    name: {
      ...typography.h3,
      color: c.textPrimary,
      fontFamily: fontFamily.bold,
    },
    iconsWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
    },
    iconButton: {
      justifyContent: 'center',
      alignItems: 'center',
    },
    messageIcon: {
      width: 28,
      height: 28,
    },
  });
