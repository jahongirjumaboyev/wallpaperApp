import { Image } from 'expo-image';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getFavorites, type FavoritePhoto } from '@/utils/favorites';

function EmptyState() {
  return (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconWrap}>
        <SymbolView name={{ android: 'favorite_border' }} tintColor="#444444" size={48} />
      </View>
      <Text style={styles.emptyTitle}>No favorites yet</Text>
      <Text style={styles.emptySubtitle}>
        Tap the heart on any wallpaper to save it here.
      </Text>
    </View>
  );
}

export default function FavoritesScreen() {
  const insets = useSafeAreaInsets();
  const [favorites, setFavorites] = useState<FavoritePhoto[]>([]);

  useFocusEffect(
    useCallback(() => {
      getFavorites().then(setFavorites);
    }, [])
  );

  function openDetail(photo: FavoritePhoto) {
    router.push(
      `/wallpaper/${photo.id}?uri=${encodeURIComponent(photo.uri)}&photographer=${encodeURIComponent(photo.photographer)}`
    );
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <Text style={styles.header}>Favorites</Text>
      <FlatList
        data={favorites}
        numColumns={2}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + 20 },
          favorites.length === 0 && styles.listContentEmpty,
        ]}
        columnWrapperStyle={styles.row}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={<EmptyState />}
        renderItem={({ item }) => (
          <Pressable style={styles.gridItem} onPress={() => openDetail(item)}>
            <Image source={{ uri: item.uri }} style={styles.gridImage} contentFit="cover" />
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: 0.2,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
  },
  listContent: {
    paddingHorizontal: 0,
  },
  listContentEmpty: {
    flex: 1,
  },
  row: {
    gap: 2,
  },
  separator: {
    height: 2,
  },
  gridItem: {
    flex: 1,
    height: 200,
  },
  gridImage: {
    flex: 1,
    borderRadius: 6,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 40,
  },
  emptyIconWrap: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '700',
  },
  emptySubtitle: {
    color: '#666666',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});
