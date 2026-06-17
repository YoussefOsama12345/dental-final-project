import { useThemeColors } from '@/theme/useTheme';
import { fontFamily } from '@/theme/typography';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { KeyboardTypeOptions, Text, TextInput, TouchableOpacity, View } from 'react-native';

const Input = ({
  label,
  placeholder,
  value,
  onChange,
  isPassword = false,
  keyboardType = 'default',
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (text: string) => void;
  isPassword?: boolean;
  keyboardType?: KeyboardTypeOptions;
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const colors = useThemeColors();

  return (
    <View style={{ width: '100%', marginBottom: 16 }}>
      <Text
        style={{
          color: colors.textSecondary,
          fontSize: 13,
          fontFamily: fontFamily.medium,
          marginBottom: 8,
          marginLeft: 5,
        }}
      >
        {label}
      </Text>

      <View
        style={{
          width: '100%',
          borderRadius: 12,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.surface,
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 12,
        }}
      >
        <TextInput
          style={{
            flex: 1,
            paddingVertical: 12,
            fontSize: 14,
            color: colors.textPrimary,
            fontFamily: fontFamily.medium,
          }}
          placeholder={placeholder}
          placeholderTextColor={colors.textTertiary}
          value={value}
          secureTextEntry={isPassword && !showPassword}
          onChangeText={onChange}
          keyboardType={keyboardType}
        />

        {isPassword && (
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={22}
              color={colors.textTertiary}
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

export default Input;
