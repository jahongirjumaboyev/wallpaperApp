import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PEXELS_KEY = process.env.EXPO_PUBLIC_PEXELS_KEY ?? '';

interface PexelsPhoto {
  id: number;
  src: { large: string; medium: string; portrait: string };
  photographer: string;
}

async function searchPhotos(query: string): Promise<PexelsPhoto[]> {
  const res = await fetch(
    `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=30`,
    { headers: { Authorization: PEXELS_KEY } }
  );
  const json = await res.json();
  return json.photos ?? [];
}

function openDetail(photo: PexelsPhoto) {
  router.push(
    `/wallpaper/${photo.id}?uri=${encodeURIComponent(photo.src.portrait || photo.src.large)}&photographer=${encodeURIComponent(photo.photographer)}`
  );
}

type ScreenState = 'idle' | 'loading' | 'results' | 'empty';

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const inputRef = useRef<TextInput>(null);
  const [query, setQuery] = useState('');
  const [photos, setPhotos] = useState<PexelsPhoto[]>([]);
  const [state, setState] = useState<ScreenState>('idle');

  useFocusEffect(
    useCallback(() => {
      const t = setTimeout(() => inputRef.current?.focus(), 100);
      return () => clearTimeout(t);
    }, [])
  );

  useEffect(() => {
    if (!query.trim()) {
      setPhotos([]);
      setState('idle');
      return;
    }

    setState('loading');
    const t = setTimeout(async () => {
      try {
        const results = await searchPhotos(query.trim());
        setPhotos(results);
        setState(results.length > 0 ? 'results' : 'empty');
      } catch {
        setState('empty');
      }
    }, 500);

    return () => clearTimeout(t);
  }, [query]);

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      {/* Search bar */}
      <View style={styles.searchRow}>
        <View style={styles.searchBar}>
          <SymbolView name={{ android: 'search' }} tintColor="#666666" size={18} />
          <TextInput
            ref={inputRef}
            style={styles.input}
            placeholder="Search wallpapers…"
            placeholderTextColor="#555555"
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <SymbolView name={{ android: 'close' }} tintColor="#666666" size={16} />
            </Pressable>
          )}
        </View>
      </View>

      {/* Content */}
      {state === 'idle' && (
        <View style={styles.centeredState}>
          <View style={styles.stateIconWrap}>
            <SymbolView name={{ android: 'search' }} tintColor="#333333" size={40} />
          </View>
          <Text style={styles.stateTitle}>Search wallpapers</Text>
          <Text style={styles.stateSubtitle}>Type a keyword to get started</Text>
        </View>
      )}

      {state === 'loading' && (
        <View style={styles.centeredState}>
          <ActivityIndicator size="large" color="#ffffff" />
        </View>
      )}

      {state === 'empty' && (
        <View style={styles.centeredState}>
          <View style={styles.stateIconWrap}>
            <SymbolView name={{ android: 'image_not_supported' }} tintColor="#333333" size={40} />
          </View>
          <Text style={styles.stateTitle}>No results found</Text>
          <Text style={styles.stateSubtitle}>Try a different keyword</Text>
        </View>
      )}

      {state === 'results' && (
        <FlatList
          data={photos}
          numColumns={2}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <Pressable style={styles.gridItem} onPress={() => openDetail(item)}>
              <Image
                source={{ uri: item.src.medium }}
                style={styles.gridImage}
                contentFit="cover"
              />
            </Pressable>
          )}
          columnWrapperStyle={styles.row}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  searchRow: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  input: {
    flex: 1,
    color: '#ffffff',
    fontSize: 15,
    padding: 0,
  },
  centeredState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 40,
    paddingBottom: 60,
  },
  stateIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#141414',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  stateTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
  },
  stateSubtitle: {
    color: '#555555',
    fontSize: 14,
    textAlign: 'center',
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
});
