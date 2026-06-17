import { ThemeColors } from '@/theme/colors';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import React from 'react';
import { Image, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

type SearchBarProps = {
  placeholder?: string;
  onSearch?: (text: string) => void;
  onPress?: () => void;
};

const SearchBar = ({
  placeholder = 'Search for doctor ....',
  onSearch,
  onPress,
}: SearchBarProps) => {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor={colors.textTertiary}
        onChangeText={onSearch}
      />
      <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={styles.searchIcon}>
        <Image
          source={require('../assets/images/searchglass.png')}
          style={styles.searchIconImage}
          resizeMode="contain"
        />
      </TouchableOpacity>
    </View>
  );
};

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: c.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: c.border,
      paddingHorizontal: 16,
      paddingVertical: 14,
      marginBottom: 16,
      shadowColor: '#000',
      shadowOpacity: 0.05,
      shadowRadius: 4,
      shadowOffset: { width: 0, height: 2 },
      elevation: 2,
    },
    input: {
      flex: 1,
      fontSize: 15,
      color: c.textPrimary,
      padding: 0,
    },
    searchIcon: {
      marginLeft: 12,
    },
    searchIconImage: {
      width: 20,
      height: 20,
    },
  });

export default SearchBar;
