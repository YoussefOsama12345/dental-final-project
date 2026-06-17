import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { useThemedStyles } from '@/theme/useTheme';
import MaskedView from '@react-native-masked-view/masked-view';
import { LinearGradient } from 'expo-linear-gradient';
import { Image, ImageSourcePropType, StyleSheet, Text, View } from 'react-native';

type ReviewProps = {
  userName: string;
  profileImage: ImageSourcePropType;
  comment: string;
  likeCount: number;
  timeAgo: string;
};

const Review = ({ userName, profileImage, comment, likeCount, timeAgo }: ReviewProps) => {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <Image source={profileImage} style={styles.profileImage} resizeMode="cover" />
          <Text style={styles.userName}>{userName}</Text>
        </View>
        <View style={styles.actions}>
          <Image
            source={require('../assets/images/rating.png')}
            style={styles.ratingIcon}
            resizeMode="contain"
          />
          <Image
            source={require('../assets/images/3dots.png')}
            style={styles.menuIcon}
            resizeMode="contain"
          />
        </View>
      </View>
      <Text style={styles.comment}>{comment}</Text>
      <View style={styles.engagement}>
        <View style={styles.likeContainer}>
          <MaskedView maskElement={<Text style={styles.likeIcon}>❤️</Text>}>
            <LinearGradient
              colors={['#06B6D4', '#10B981']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={[styles.likeIcon, { opacity: 0 }]}>❤️</Text>
            </LinearGradient>
          </MaskedView>
          <Text style={styles.likeCount}>{likeCount}</Text>
        </View>
        <Text style={styles.timeAgo}>{timeAgo}</Text>
      </View>
    </View>
  );
};

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      backgroundColor: c.surface,
      borderRadius: 16,
      padding: spacing.cardPadding,
      marginBottom: spacing.md,
      borderWidth: 1,
      borderColor: c.border,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    userInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    profileImage: {
      width: 50,
      height: 50,
      borderRadius: 25,
      marginRight: 12,
      backgroundColor: c.borderLight,
    },
    userName: {
      fontSize: 16,
      fontWeight: '700',
      color: c.textPrimary,
    },
    actions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    ratingIcon: {
      width: 55,
      height: 35,
    },
    menuIcon: {
      width: 24,
      height: 24,
    },
    comment: {
      fontSize: 14,
      color: c.textSecondary,
      lineHeight: 20,
      marginBottom: 12,
    },
    engagement: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    likeContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginRight: 12,
    },
    likeIcon: {
      fontSize: 16,
      marginRight: 6,
    },
    likeCount: {
      fontSize: 14,
      fontWeight: '600',
      color: c.textPrimary,
    },
    timeAgo: {
      fontSize: 12,
      color: c.textTertiary,
    },
  });

export default Review;
