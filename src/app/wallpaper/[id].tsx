import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { isFavorited, toggleFavorite } from '@/utils/favorites';

export default function WallpaperDetail() {
  const insets = useSafeAreaInsets();
  const { id, uri, photographer } = useLocalSearchParams<{ id: string; uri: string; photographer: string }>();
  const [favorited, setFavorited] = useState(false);

  useEffect(() => {
    if (id) {
      isFavorited(id)
        .then(setFavorited)
        .catch((e) => console.warn('[favorites] load error', e));
    }
  }, [id]);

  async function handleToggleFavorite() {
    if (!id || !uri || !photographer) return;
    try {
      const next = await toggleFavorite({ id, uri, photographer });
      setFavorited(next);
    } catch (e) {
      console.warn('[favorites] toggle error', e);
    }
  }

  function handleSetWallpaper() {
    Alert.alert('Set as Wallpaper', 'This feature is coming soon.');
  }

  return (
    <View style={styles.container}>
      <Image
        source={{ uri }}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
      />

      {/* Top bar — back button only */}
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <Pressable style={styles.iconBtn} onPress={() => router.back()}>
          <SymbolView name={{ android: 'arrow_back' }} tintColor="#ffffff" size={22} />
        </Pressable>
      </View>

      {/* Bottom gradient + info + actions */}
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.92)']}
        style={[styles.bottomSection, { paddingBottom: insets.bottom + 20 }]}>
        <View style={styles.photoInfo}>
          <Text style={styles.photographerName}>{photographer}</Text>
          <Text style={styles.credit}>Photo from Pexels</Text>
        </View>
        <Pressable
          style={[styles.favoriteBtn, favorited && styles.favoriteBtnActive]}
          onPress={handleToggleFavorite}>
          <SymbolView
            name={{ android: favorited ? 'favorite' : 'favorite_border' }}
            tintColor={favorited ? '#ff0000' : '#ffffff'}
            size={22}
          />
        </Pressable>
        <Pressable style={styles.wallpaperBtn} onPress={handleSetWallpaper}>
          <Text style={styles.wallpaperBtnText}>Set as Wallpaper</Text>
        </Pressable>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomSection: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 60,
    gap: 16,
  },
  photoInfo: {
    gap: 4,
  },
  photographerName: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  credit: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 13,
  },
  favoriteBtn: {
    alignSelf: 'flex-end',
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  favoriteBtnActive: {
    backgroundColor: 'rgba(255,0,0,0.3)',
  },
  wallpaperBtn: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  wallpaperBtnText: {
    color: '#0a0a0a',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
