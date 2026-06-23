import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getCustomStickersKey } from '../../constants/storageKeys';

export function useCustomStickers(userXid: string) {
  const [customStickers, setCustomStickers] = useState<string[]>([]);

  const loadStickers = useCallback(async () => {
    if (!userXid) return;
    try {
      const storedStickers = await AsyncStorage.getItem(getCustomStickersKey(userXid));
      if (storedStickers) {
        setCustomStickers(JSON.parse(storedStickers));
      }
    } catch (error) {
      console.error('Error loading custom stickers:', error);
    }
  }, [userXid]);

  useEffect(() => {
    loadStickers();
  }, [loadStickers]);

  const addSticker = async (stickerUrl: string) => {
    if (!userXid || !stickerUrl) return;
    try {
      const newStickers = [stickerUrl, ...customStickers];
      setCustomStickers(newStickers);
      await AsyncStorage.setItem(getCustomStickersKey(userXid), JSON.stringify(newStickers));
    } catch (error) {
      console.error('Error saving sticker:', error);
    }
  };

  const removeSticker = async (stickerUrl: string) => {
    if (!userXid || !stickerUrl) return;
    try {
      const newStickers = customStickers.filter(url => url !== stickerUrl);
      setCustomStickers(newStickers);
      await AsyncStorage.setItem(getCustomStickersKey(userXid), JSON.stringify(newStickers));
    } catch (error) {
      console.error('Error removing sticker:', error);
    }
  };

  const toggleFavorite = async (stickerUrl: string) => {
    if (customStickers.includes(stickerUrl)) {
      await removeSticker(stickerUrl);
      return false; // Not favorite anymore
    } else {
      await addSticker(stickerUrl);
      return true; // Is favorite now
    }
  };

  const isFavorite = (stickerUrl: string) => {
    return customStickers.includes(stickerUrl);
  };

  return {
    customStickers,
    loadStickers,
    addSticker,
    removeSticker,
    toggleFavorite,
    isFavorite,
  };
}
