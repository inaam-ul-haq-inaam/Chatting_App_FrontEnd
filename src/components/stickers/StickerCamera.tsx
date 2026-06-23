import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Modal,
  ActivityIndicator,
  Alert,
} from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  usePhotoOutput,
} from 'react-native-vision-camera';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../../constants/colors';

interface StickerCameraProps {
  visible: boolean;
  onClose: () => void;
  onPhotoCaptured: (path: string) => void;
}

export default function StickerCamera({
  visible,
  onClose,
  onPhotoCaptured,
}: StickerCameraProps) {
  const device = useCameraDevice('back');
  const { hasPermission, requestPermission } = useCameraPermission();
  const photoOutput = usePhotoOutput();
  const camera = useRef<Camera>(null);
  const [isTakingPhoto, setIsTakingPhoto] = useState(false);

  useEffect(() => {
    if (visible && !hasPermission) {
      requestPermission();
    }
  }, [visible, hasPermission]);

  if (!visible) return null;

  if (!hasPermission) {
    return (
      <Modal visible={visible} animationType="slide" transparent={false}>
        <View style={styles.center}>
          <Text style={{ color: '#fff', marginBottom: 20 }}>
            Camera permission required.
          </Text>
          <TouchableOpacity onPress={requestPermission} style={styles.iconBtn}>
            <Text style={{ color: '#fff' }}>Request Permission</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    );
  }

  if (device == null) {
    return (
      <Modal visible={visible} animationType="slide" transparent={false}>
        <View style={styles.center}>
          <Text style={{ color: '#fff', marginBottom: 20 }}>
            No Camera Device Found.
          </Text>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn}>
            <Text style={{ color: '#fff' }}>Close</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    );
  }

  const handleCapture = async () => {
    if (!isTakingPhoto) {
      setIsTakingPhoto(true);
      try {
        const photo = await photoOutput.capturePhoto({ flashMode: 'off' }, {});

        const photoPath = await photo.saveToTemporaryFileAsync();

        let imagePath = photoPath;
        if (!imagePath.startsWith('file://')) {
          imagePath = `file://${imagePath}`;
        }

        await onPhotoCaptured(imagePath);

        if (photo.dispose) photo.dispose();
      } catch (e: any) {
        console.error('Failed to take photo', e);
        Alert.alert('Camera Error', e.message || 'Failed to capture photo.');
      } finally {
        setIsTakingPhoto(false);
      }
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <View style={styles.container}>
        <Camera
          ref={camera}
          style={StyleSheet.absoluteFill}
          device={device}
          isActive={visible}
          photo={true}
          outputs={[photoOutput]}
        />

        <View style={styles.overlay}>
          {/* Top Controls */}
          <View style={styles.topControls}>
            <TouchableOpacity onPress={onClose} style={styles.iconBtn}>
              <Icon name="close" size={30} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Bottom Controls */}
          <View style={styles.bottomControls}>
            <TouchableOpacity
              style={[
                styles.captureBtnInner,
                isTakingPhoto && { opacity: 0.5 },
              ]}
              onPress={handleCapture}
              disabled={isTakingPhoto}
            >
              {isTakingPhoto ? (
                <ActivityIndicator size="large" color="#000" />
              ) : (
                <View style={styles.captureBtnCenter} />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  center: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlay: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 20,
    zIndex: 10,
  },
  topControls: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginTop: 40,
  },
  iconBtn: {
    padding: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 25,
  },
  bottomControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  captureBtnInner: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#fff',
    padding: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureBtnCenter: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: '#000',
  },
});
