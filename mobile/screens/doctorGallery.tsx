import Header from '@/components/Header';
import { useDoctorStore } from '@/store/doctorStore';
import { useTranslation } from 'react-i18next';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import type { GalleryItem } from '@/types/models';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Image,
  Modal,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_GAP = spacing.md;
const CARD_SIZE = (SCREEN_WIDTH - spacing.screenPadding * 2 - CARD_GAP) / 2;

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.backgroundSecondary,
    },
    addButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      overflow: 'hidden',
    },
    addButtonGradient: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
    },
    listContent: {
      paddingHorizontal: spacing.screenPadding,
      paddingTop: spacing.lg,
      paddingBottom: 120,
    },
    columnWrapper: {
      gap: CARD_GAP,
      marginBottom: CARD_GAP,
    },
    galleryCard: {
      width: CARD_SIZE,
      height: CARD_SIZE,
      borderRadius: 12,
      overflow: 'hidden',
      backgroundColor: c.surface,
      borderWidth: 1,
      borderColor: c.borderCard,
    },
    galleryImage: {
      width: '100%',
      height: '100%',
    },
    deleteOverlay: {
      position: 'absolute',
      top: spacing.sm,
      right: spacing.sm,
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: 'rgba(0,0,0,0.5)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    descriptionBar: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: 'rgba(0,0,0,0.55)',
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
    },
    descriptionText: {
      ...typography.caption,
      color: c.textOnBrand,
    },
    emptyContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: 100,
      paddingHorizontal: spacing.xxxl,
    },
    emptyIconCircle: {
      width: 96,
      height: 96,
      borderRadius: 48,
      backgroundColor: c.borderLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.xl,
    },
    emptyTitle: {
      ...typography.h4,
      color: c.textPrimary,
      marginBottom: spacing.sm,
      textAlign: 'center',
    },
    emptySubtitle: {
      ...typography.body,
      color: c.textTertiary,
      textAlign: 'center',
      lineHeight: 22,
      marginBottom: spacing.sectionGap,
    },
    emptyAddWrapper: {
      borderRadius: spacing.buttonRadius,
      overflow: 'hidden',
    },
    emptyAddButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 14,
      paddingHorizontal: spacing.xxl,
      borderRadius: spacing.buttonRadius,
      gap: spacing.sm,
    },
    emptyAddText: {
      ...typography.button,
      color: c.textOnBrand,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: spacing.screenPadding,
    },
    modalContent: {
      width: '100%',
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      padding: spacing.cardPadding,
    },
    modalTitle: {
      ...typography.h4,
      color: c.textPrimary,
      fontFamily: fontFamily.semiBold,
      marginBottom: spacing.xs,
    },
    modalSubtitle: {
      ...typography.body,
      color: c.textSecondary,
      marginBottom: spacing.lg,
    },
    modalInput: {
      backgroundColor: c.backgroundSecondary,
      borderRadius: spacing.inputRadius,
      borderWidth: 1,
      borderColor: c.borderCard,
      paddingHorizontal: spacing.cardPadding,
      paddingVertical: 12,
      ...typography.body,
      color: c.textPrimary,
      minHeight: 80,
      textAlignVertical: 'top',
      marginBottom: spacing.lg,
    },
    modalActions: {
      flexDirection: 'row',
      gap: spacing.md,
    },
    modalCancelButton: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: spacing.buttonRadius,
      borderWidth: 1.5,
      borderColor: c.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    modalCancelText: {
      ...typography.button,
      color: c.textPrimary,
    },
    modalUploadWrapper: {
      flex: 1,
      borderRadius: spacing.buttonRadius,
      overflow: 'hidden',
    },
    modalUploadButton: {
      paddingVertical: 12,
      borderRadius: spacing.buttonRadius,
      alignItems: 'center',
      justifyContent: 'center',
    },
    modalUploadText: {
      ...typography.button,
      color: c.textOnBrand,
    },
  });

const DoctorGallery = () => {
  const { t } = useTranslation();
  const { myGallery, isLoadingGallery, fetchMyGallery, addGalleryItem, deleteGalleryItem } =
    useDoctorStore();
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);

  const [refreshing, setRefreshing] = useState(false);
  const [showDescriptionModal, setShowDescriptionModal] = useState(false);
  const [newImageUri, setNewImageUri] = useState<string | null>(null);
  const [newDescription, setNewDescription] = useState('');

  useEffect(() => {
    fetchMyGallery();
  }, [fetchMyGallery]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchMyGallery();
    setRefreshing(false);
  }, [fetchMyGallery]);

  const handleAddPhoto = useCallback(async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });

    if (result.canceled || !result.assets[0]) return;

    setNewImageUri(result.assets[0].uri);
    setNewDescription('');
    setShowDescriptionModal(true);
  }, []);

  const handleUpload = useCallback(() => {
    if (!newImageUri) return;

    const formData = new FormData();
    const filename = newImageUri.split('/').pop() || 'gallery.jpg';
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : 'image/jpeg';

    formData.append('image', {
      uri: newImageUri,
      name: filename,
      type,
    } as any);

    if (newDescription.trim()) {
      formData.append('description', newDescription.trim());
    }

    addGalleryItem(formData).catch((e: any) => {
      Alert.alert('Error', e?.message || 'Failed to upload photo.');
    });

    setShowDescriptionModal(false);
    setNewImageUri(null);
    setNewDescription('');
  }, [newImageUri, newDescription, addGalleryItem]);

  const handleCancelModal = useCallback(() => {
    setShowDescriptionModal(false);
    setNewImageUri(null);
    setNewDescription('');
  }, []);

  const handleDelete = useCallback(
    (item: GalleryItem) => {
      Alert.alert(t('doctorFlow.deletePhoto'), 'Are you sure you want to delete this photo?', [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: () => {
            deleteGalleryItem(item.id).catch((e: any) => {
              Alert.alert(t('common.error'), e?.message || 'Failed to delete photo.');
            });
          },
        },
      ]);
    },
    [deleteGalleryItem, t]
  );

  const renderItem = ({ item }: { item: GalleryItem }) => (
    <Pressable style={styles.galleryCard} onLongPress={() => handleDelete(item)}>
      <Image
        source={{ uri: item.image_url || item.image || '' }}
        style={styles.galleryImage}
        resizeMode="cover"
      />
      <Pressable style={styles.deleteOverlay} onPress={() => handleDelete(item)}>
        <Feather name="trash-2" size={16} color={colors.white} />
      </Pressable>
      {item.description ? (
        <View style={styles.descriptionBar}>
          <Text style={styles.descriptionText} numberOfLines={1}>
            {item.description}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );

  const renderEmpty = () => {
    if (isLoadingGallery && !refreshing) {
      return (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color={colors.brand} />
        </View>
      );
    }
    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIconCircle}>
          <Feather name="camera" size={48} color={colors.textTertiary} />
        </View>
        <Text style={styles.emptyTitle}>{t('doctorFlow.noPhotos')}</Text>
        <Text style={styles.emptySubtitle}>
          Showcase your work by adding before & after photos, clinic images, and more.
        </Text>
        <Pressable style={styles.emptyAddWrapper} onPress={handleAddPhoto}>
          <LinearGradient
            colors={[...colors.gradientBrand]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.emptyAddButton}
          >
            <Feather name="plus" size={18} color={colors.white} />
            <Text style={styles.emptyAddText}>{t('doctorFlow.addPhoto')}</Text>
          </LinearGradient>
        </Pressable>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Header
        title={t('doctorFlow.gallery')}
        rightComponent={
          <Pressable style={styles.addButton} onPress={handleAddPhoto}>
            <LinearGradient
              colors={[...colors.gradientBrand]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.addButtonGradient}
            >
              <Feather name="plus" size={20} color={colors.white} />
            </LinearGradient>
          </Pressable>
        }
      />

      <FlatList
        data={myGallery}
        renderItem={renderItem}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.brand}
            colors={[colors.brand]}
          />
        }
      />

      <Modal
        visible={showDescriptionModal}
        transparent
        animationType="fade"
        onRequestClose={handleCancelModal}
      >
        <Pressable style={styles.modalOverlay} onPress={handleCancelModal}>
          <Pressable style={styles.modalContent} onPress={() => {}}>
            <Text style={styles.modalTitle}>{t('doctorFlow.addPhoto')}</Text>
            <Text style={styles.modalSubtitle}>Enter a description for this photo (optional):</Text>
            <TextInput
              style={styles.modalInput}
              value={newDescription}
              onChangeText={setNewDescription}
              placeholder="Photo description..."
              placeholderTextColor={colors.textTertiary}
              multiline
              autoFocus
            />
            <View style={styles.modalActions}>
              <Pressable style={styles.modalCancelButton} onPress={handleCancelModal}>
                <Text style={styles.modalCancelText}>{t('common.cancel')}</Text>
              </Pressable>
              <Pressable style={styles.modalUploadWrapper} onPress={handleUpload}>
                <LinearGradient
                  colors={[...colors.gradientBrand]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.modalUploadButton}
                >
                  <Text style={styles.modalUploadText}>{t('common.upload')}</Text>
                </LinearGradient>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

export default DoctorGallery;
