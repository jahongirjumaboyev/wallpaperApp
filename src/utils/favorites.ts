import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'favorites';

export interface FavoritePhoto {
  id: string;
  uri: string;
  photographer: string;
}

export async function getFavorites(): Promise<FavoritePhoto[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as FavoritePhoto[]) : [];
  } catch {
    return [];
  }
}

export async function isFavorited(id: string): Promise<boolean> {
  const list = await getFavorites();
  return list.some((f) => f.id === id);
}

export async function toggleFavorite(photo: FavoritePhoto): Promise<boolean> {
  const list = await getFavorites();
  const idx = list.findIndex((f) => f.id === photo.id);
  let updated: FavoritePhoto[];
  let nowFavorited: boolean;
  if (idx >= 0) {
    updated = list.filter((_, i) => i !== idx);
    nowFavorited = false;
  } else {
    updated = [photo, ...list];
    nowFavorited = true;
  }
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(updated));
  } catch (e) {
    console.warn('[favorites] write error', e);
    throw e;
  }
  return nowFavorited;
}
