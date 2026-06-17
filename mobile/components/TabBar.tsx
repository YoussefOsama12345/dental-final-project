import { ThemeColors } from '@/theme/colors';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import { Feather } from '@expo/vector-icons';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { PlatformPressable } from '@react-navigation/elements';
import { useLinkBuilder } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState, type JSX } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

const CIRCLE_SIZE = 50;

export function TabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);

  const icons: Record<string, (props: { color: string }) => JSX.Element> = {
    index: (props) => <Feather name="home" size={22} color={props.color} />,
    appointments: (props) => <Feather name="calendar" size={22} color={props.color} />,
    explore: (props) => <Feather name="search" size={22} color={props.color} />,
    modelAi: (props) => <Feather name="cpu" size={22} color={props.color} />,
    profile: (props) => <Feather name="user" size={22} color={props.color} />,
  };

  const { buildHref } = useLinkBuilder();

  const circlePosition = useSharedValue(0);
  const [iconPositions, setIconPositions] = useState<{ [key: number]: number }>({});

  const handleIconLayout = (index: number, x: number, width: number) => {
    const centerX = x + width / 2 - CIRCLE_SIZE / 2;
    setIconPositions((prev) => ({
      ...prev,
      [index]: centerX,
    }));
  };

  useEffect(() => {
    if (iconPositions[state.index] !== undefined) {
      circlePosition.value = withSpring(iconPositions[state.index], {
        damping: 20,
        stiffness: 150,
      });
    }
  }, [state.index, iconPositions, circlePosition]);

  const animatedCircleStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: circlePosition.value }],
    };
  });

  return (
    <View style={styles.tabbar}>
      <Animated.View style={[styles.slidingCircle, animatedCircleStyle]}>
        <View style={styles.slidingCircleClip}>
          <LinearGradient colors={[...colors.gradientBrand]} style={styles.gradientFill} />
        </View>
      </Animated.View>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];

        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: 'tabLongPress',
            target: route.key,
          });
        };

        return (
          <TabBarButton
            key={route.name}
            route={route}
            index={index}
            isFocused={isFocused}
            options={options}
            onPress={onPress}
            onLongPress={onLongPress}
            buildHref={buildHref}
            icon={icons[route.name]}
            onLayout={handleIconLayout}
            focusedColor={colors.textOnBrand}
          />
        );
      })}
    </View>
  );
}

interface TabBarButtonProps {
  route: any;
  index: number;
  isFocused: boolean;
  options: any;
  onPress: () => void;
  onLongPress: () => void;
  buildHref: any;
  icon: (props: { color: string }) => JSX.Element;
  onLayout: (index: number, x: number, width: number) => void;
  focusedColor: string;
}

function TabBarButton({
  route,
  index,
  isFocused,
  options,
  onPress,
  onLongPress,
  buildHref,
  icon,
  onLayout,
  focusedColor,
}: TabBarButtonProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <View
      style={styles.tabbarItem}
      onLayout={(e) => {
        const { x, width } = e.nativeEvent.layout;
        onLayout(index, x, width);
      }}
    >
      <PlatformPressable
        href={buildHref(route.name, route.params)}
        accessibilityState={isFocused ? { selected: true } : {}}
        accessibilityLabel={options.tabBarAccessibilityLabel}
        testID={options.tabBarButtonTestID}
        onPress={onPress}
        onLongPress={onLongPress}
      >
        <View style={styles.iconContainer}>
          {icon({ color: isFocused ? focusedColor : '#8696BB' })}
        </View>
      </PlatformPressable>
    </View>
  );
}

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    tabbar: {
      position: 'absolute',
      bottom: 20,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: c.surface,
      marginHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 30,
      shadowOffset: { width: 0, height: 10 },
      shadowColor: '#000',
      shadowOpacity: 0.1,
      shadowRadius: 10,
      elevation: 5,
      overflow: 'hidden',
    },
    slidingCircle: {
      position: 'absolute',
      width: CIRCLE_SIZE,
      height: CIRCLE_SIZE,
      borderRadius: CIRCLE_SIZE / 2,
      top: 5,
      zIndex: 0,
      overflow: 'hidden',
    },
    tabbarItem: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1,
      paddingVertical: 10,
    },
    iconContainer: {
      justifyContent: 'center',
      alignItems: 'center',
    },
    slidingCircleClip: {
      width: '100%',
      height: '100%',
      borderRadius: CIRCLE_SIZE / 2,
      overflow: 'hidden',
    },
    gradientFill: {
      width: '100%',
      height: '100%',
    },
  });
