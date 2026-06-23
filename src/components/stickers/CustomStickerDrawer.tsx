import React, { useState, useEffect } from 'react';
import {
  View,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
  Text,
  Alert,
  NativeModules,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import ImagePicker from 'react-native-image-crop-picker';
import StickerCamera from './StickerCamera';
import CustomModal from '../CustomModal';
import { COLORS } from '../../constants/colors';
import { useCustomStickers } from '../../hooks/stickers/useCustomStickers';

interface CustomStickerDrawerProps {
  userXid: string;
  onStickerSelect: (stickerUrl: string, caption?: string) => void;
}

export default function CustomStickerDrawer({
  userXid,
  onStickerSelect,
}: CustomStickerDrawerProps) {
  const { customStickers, addSticker } = useCustomStickers(userXid);
  const [processingSticker, setProcessingSticker] = useState(false);
  const [previewStickerUrl, setPreviewStickerUrl] = useState<string | null>(
    null,
  );
  const [isCameraVisible, setIsCameraVisible] = useState(false);
  const [caption, setCaption] = useState('');

  const handleCreateSticker = () => {
    Alert.alert('Create Sticker', 'Choose an image source', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Camera', onPress: () => setIsCameraVisible(true) },
      { text: 'Gallery', onPress: () => captureImage('gallery') },
    ]);
  };

  const captureImage = async (type: 'gallery') => {
    try {
      const options = {
        width: 512,
        height: 512,
        cropping: false,
        compressImageMaxWidth: 512,
        compressImageMaxHeight: 512,
        compressImageQuality: 0.8,
        mediaType: 'photo' as const,
      };

      const image = await ImagePicker.openPicker(options);

      if (image && image.path) {
        await processSticker(image.path);
      }
    } catch (error: any) {
      console.log('Image picker error:', error);
      if (error?.message !== 'User cancelled image selection') {
        Alert.alert(
          'Selection Error',
          error?.message || 'Failed to pick image.',
        );
      }
    }
  };

  const processSticker = async (imagePath: string) => {
    setProcessingSticker(true);

    try {
      const { StickerProcessor } = NativeModules;
      if (!StickerProcessor) {
        throw new Error(
          'Native StickerProcessor module is not linked properly.',
        );
      }

      await new Promise(resolve => setTimeout(resolve, 50));

      const outPath = await StickerProcessor.processSticker(imagePath);

      // Show preview
      setPreviewStickerUrl(outPath);
    } catch (error: any) {
      console.error('Error processing sticker natively:', error);
      Alert.alert(
        'Processing Error',
        error?.message || 'Failed to create sticker from image.',
      );
    } finally {
      setProcessingSticker(false);
    }
  };

  const handleSendPreview = () => {
    if (previewStickerUrl) {
      onStickerSelect(previewStickerUrl, caption);
      setPreviewStickerUrl(null);
      setCaption('');
    }
  };

  const handleSaveToFavorites = async () => {
    if (previewStickerUrl) {
      await addSticker(previewStickerUrl);
      setPreviewStickerUrl(null);
    }
  };

  const handleCancelPreview = () => {
    setPreviewStickerUrl(null);
    setCaption('');
  };

  const data = ['CREATE_BTN', ...customStickers];

  return (
    <View style={styles.container}>
      <FlatList
        data={data}
        keyExtractor={(item, index) => `${item}-${index}`}
        numColumns={4}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          if (item === 'CREATE_BTN') {
            return (
              <TouchableOpacity
                style={styles.createButtonWrapper}
                onPress={handleCreateSticker}
              >
                <Icon
                  name="add-circle-outline"
                  size={32}
                  color={COLORS.accent}
                />
                <Text style={styles.createButtonText}>Create</Text>
              </TouchableOpacity>
            );
          }

          return (
            <TouchableOpacity
              style={styles.stickerWrapper}
              onPress={() => onStickerSelect(item)}
            >
              <Image
                source={{ uri: item }}
                style={styles.stickerImage}
                resizeMode="contain"
              />
            </TouchableOpacity>
          );
        }}
      />

      <Modal
        visible={!!previewStickerUrl}
        animationType="slide"
        transparent={false}
        onRequestClose={handleCancelPreview}
      >
        <SafeAreaView style={styles.fullScreenPreviewContainer}>
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            {/* Header */}
            <View style={styles.previewHeader}>
              <TouchableOpacity
                onPress={handleCancelPreview}
                style={styles.closePreviewBtn}
              >
                <Icon name="close" size={28} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>

            {/* Center Image */}
            <View style={styles.previewCenter}>
              {previewStickerUrl && (
                <Image
                  source={{ uri: previewStickerUrl }}
                  style={styles.fullScreenImage}
                  resizeMode="contain"
                />
              )}
            </View>

            {/* Bottom Bar */}
            <View style={styles.previewBottomBar}>
              <TouchableOpacity
                style={styles.favoriteIconBtn}
                onPress={handleSaveToFavorites}
              >
                <Icon name="heart-outline" size={28} color={COLORS.accent} />
              </TouchableOpacity>

              <TextInput
                style={styles.captionInput}
                placeholder="Add a caption..."
                placeholderTextColor={COLORS.textSecondary}
                value={caption}
                onChangeText={setCaption}
                multiline
              />

              <TouchableOpacity
                style={styles.sendIconBtn}
                onPress={handleSendPreview}
              >
                <Icon name="send" size={20} color="#FFF" />
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>

      {/* Processing Overlay */}
      {processingSticker && (
        <View style={styles.overlayContainer}>
          <View style={styles.overlayBox}>
            <ActivityIndicator size="large" color={COLORS.accent} />
            <Text style={styles.overlayText}>Creating Sticker...</Text>
            <Text style={styles.overlaySubText}></Text>
          </View>
        </View>
      )}

      {/* In-App Camera Modal */}
      <StickerCamera
        visible={isCameraVisible}
        onClose={() => setIsCameraVisible(false)}
        onPhotoCaptured={async path => {
          setIsCameraVisible(false);
          await processSticker(path);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 250,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    position: 'relative',
  },
  fullScreenPreviewContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  previewHeader: {
    height: 60,
    justifyContent: 'center',
    paddingHorizontal: 15,
  },
  closePreviewBtn: {
    alignSelf: 'flex-start',
    padding: 5,
  },
  previewCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullScreenImage: {
    width: '80%',
    height: '60%',
  },
  previewBottomBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  captionInput: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingTop: 10,
    paddingBottom: 10,
    minHeight: 40,
    maxHeight: 100,
    color: COLORS.textPrimary,
    marginHorizontal: 10,
  },
  favoriteIconBtn: {
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendIconBtn: {
    backgroundColor: COLORS.accent,
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    padding: 10,
    paddingBottom: 20,
  },
  stickerWrapper: {
    width: '22%',
    aspectRatio: 1,
    margin: '1.5%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 8,
    overflow: 'hidden',
  },
  stickerImage: {
    width: '100%',
    height: '100%',
  },
  createButtonWrapper: {
    width: '22%',
    aspectRatio: 1,
    margin: '1.5%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.accent,
    borderStyle: 'dashed',
  },
  createButtonText: {
    color: COLORS.accent,
    fontSize: 12,
    marginTop: 4,
    fontWeight: '600',
  },
  overlayContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  overlayBox: {
    backgroundColor: COLORS.surface,
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  overlayText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  overlaySubText: {
    marginTop: 4,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
});
