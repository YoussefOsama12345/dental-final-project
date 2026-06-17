import Button from '@/components/Button';
import Header from '@/components/Header';
import { useUserStore } from '@/store/userStore';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemedStyles } from '@/theme/useTheme';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.background,
    },
    content: {
      flex: 1,
    },
    contentContainer: {
      paddingHorizontal: spacing.screenPadding,
      paddingTop: spacing.xs,
      paddingBottom: 120,
    },
    singleFieldContainer: {
      marginTop: spacing.md,
    },
    firstFieldContainer: {
      marginTop: spacing.sectionGap,
    },
    label: {
      ...typography.body,
      fontFamily: fontFamily.medium,
      color: c.textSecondary,
      marginBottom: spacing.xs,
    },
    nameInput: {
      backgroundColor: c.background,
      borderRadius: spacing.inputRadius,
      paddingHorizontal: spacing.md,
      paddingVertical: 14,
      ...typography.bodyLarge,
      color: c.textPrimary,
      borderWidth: 1,
      borderColor: c.border,
      fontFamily: fontFamily.bold,
    },
    saveButtonContainer: {
      marginTop: 60,
      alignItems: 'center',
      paddingHorizontal: spacing.md,
      paddingBottom: 32,
      paddingTop: spacing.md,
      backgroundColor: c.background,
      borderTopWidth: 1,
      borderTopColor: c.borderLight,
    },
  });

const Security = () => {
  const { changePassword, isLoading } = useUserStore();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [reEnterPassword, setReEnterPassword] = useState('');
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  const handleUpdate = async () => {
    if (!oldPassword || !newPassword || !reEnterPassword) {
      Alert.alert(t('security.changePassword'), t('auth.enterEmailAndPassword'));
      return;
    }
    if (newPassword !== reEnterPassword) {
      Alert.alert(t('security.passwordMismatch'), t('auth.passwordMismatch'));
      return;
    }
    if (newPassword.length < 8) {
      Alert.alert(t('common.error'), t('auth.passwordTooShort'));
      return;
    }
    try {
      await changePassword({ old_password: oldPassword, new_password: newPassword });
      Alert.alert(t('common.success'), t('security.passwordUpdated'));
      setOldPassword('');
      setNewPassword('');
      setReEnterPassword('');
    } catch (e: any) {
      Alert.alert(t('common.error'), e?.message ?? t('common.unexpectedError'));
    }
  };

  return (
    <View style={styles.container}>
      <Header title={t('security.title')} />

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.singleFieldContainer, styles.firstFieldContainer]}>
          <Text style={styles.label}>{t('security.currentPassword')}</Text>
          <TextInput
            value={oldPassword}
            onChangeText={setOldPassword}
            style={styles.nameInput}
            placeholder={t('security.currentPasswordPlaceholder')}
            placeholderTextColor="#9CA3AF"
            secureTextEntry
          />
        </View>

        <View style={styles.singleFieldContainer}>
          <Text style={styles.label}>{t('security.newPassword')}</Text>
          <TextInput
            value={newPassword}
            onChangeText={setNewPassword}
            style={styles.nameInput}
            placeholder={t('security.newPasswordPlaceholder')}
            placeholderTextColor="#9CA3AF"
            secureTextEntry
          />
        </View>

        <View style={styles.singleFieldContainer}>
          <Text style={styles.label}>{t('security.confirmPassword')}</Text>
          <TextInput
            value={reEnterPassword}
            onChangeText={setReEnterPassword}
            style={styles.nameInput}
            placeholder={t('security.confirmPasswordPlaceholder')}
            placeholderTextColor="#9CA3AF"
            secureTextEntry
          />
        </View>

        <View style={styles.saveButtonContainer}>
          <Button text={t('security.updatePassword')} onPress={handleUpdate} loading={isLoading} />
        </View>
      </ScrollView>
    </View>
  );
};

export default Security;
