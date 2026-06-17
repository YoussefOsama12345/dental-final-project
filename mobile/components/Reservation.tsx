import { ThemeColors } from '@/theme/colors';
import { useThemedStyles } from '@/theme/useTheme';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type TabType = 'Upcoming' | 'Completed' | 'Canceled';

type ReservationProps = {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
};

const Reservation = ({ activeTab, onTabChange }: ReservationProps) => {
  const tabs: TabType[] = ['Upcoming', 'Completed', 'Canceled'];
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.header}>
      <Text style={styles.title}>My Appointments</Text>

      <View style={styles.tabsContainer}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab}
            activeOpacity={0.7}
            style={styles.tab}
            onPress={() => onTabChange(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.indicatorContainer}>
        <View style={styles.indicatorLine} />
        <View
          style={[
            styles.indicatorActive,
            {
              left:
                activeTab === 'Upcoming' ? '0%' : activeTab === 'Completed' ? '33.33%' : '66.66%',
            },
          ]}
        />
      </View>
    </View>
  );
};

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    header: {
      paddingTop: 60,
      paddingBottom: 20,
      paddingHorizontal: 20,
      backgroundColor: c.surface,
    },
    title: {
      fontSize: 24,
      fontWeight: '700',
      color: c.textPrimary,
      textAlign: 'center',
      marginBottom: 24,
    },
    tabsContainer: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      marginBottom: 8,
    },
    tab: {
      flex: 1,
      alignItems: 'center',
    },
    tabText: {
      fontSize: 16,
      fontWeight: '400',
      color: c.textTertiary,
    },
    tabTextActive: {
      color: '#02b2b6',
      fontWeight: '600',
    },
    indicatorContainer: {
      position: 'relative',
      height: 2,
      width: '100%',
    },
    indicatorLine: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: 1,
      backgroundColor: c.border,
    },
    indicatorActive: {
      position: 'absolute',
      top: 0,
      width: '33.33%',
      height: 2,
      backgroundColor: '#02abbc',
    },
  });

export default Reservation;
