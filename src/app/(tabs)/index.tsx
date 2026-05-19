import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PEXELS_KEY = process.env.EXPO_PUBLIC_PEXELS_KEY ?? '';
const CATEGORIES = ['All', 'Nature', 'Dark', 'Abstract', 'Minimal', 'City', 'Space'] as const;
type Category = (typeof CATEGORIES)[number];

interface PexelsPhoto {
  id: number;
  src: { large: string; medium: string; portrait: string };
  photographer: string;
}

async function fetchPhotos(category: Category): Promise<PexelsPhoto[]> {
  const url =
    category === 'All'
      ? 'https://api.pexels.com/v1/curated?per_page=30'
      : `https://api.pexels.com/v1/search?query=${encodeURIComponent(category)}&per_page=30`;
  const res = await fetch(url, { headers: { Authorization: PEXELS_KEY } });
  const json = await res.json();
  return json.photos ?? [];
}

function openDetail(photo: PexelsPhoto) {
  router.push(
    `/wallpaper/${photo.id}?uri=${encodeURIComponent(photo.src.portrait || photo.src.large)}&photographer=${encodeURIComponent(photo.photographer)}`
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [featured, setFeatured] = useState<PexelsPhoto | null>(null);
  const [grid, setGrid] = useState<PexelsPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<Category>('All');

  useEffect(() => {
    loadCategory('All');
  }, []);

  async function loadCategory(category: Category) {
    setLoading(true);
    setGrid([]);
    try {
      const photos = await fetchPhotos(category);
      if (category === 'All') {
        setFeatured(photos[0] ?? null);
        setGrid(photos.slice(1));
      } else {
        setGrid(photos);
      }
    } finally {
      setLoading(false);
    }
  }

  function selectCategory(category: Category) {
    if (category === activeCategory) return;
    setActiveCategory(category);
    loadCategory(category);
  }

  const listHeader = (
    <>
      {featured && (
        <Pressable onPress={() => openDetail(featured)} style={styles.featuredCard}>
          <Image
            source={{ uri: featured.src.large }}
            style={styles.featuredImage}
            contentFit="cover"
          />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.85)']}
            style={styles.featuredGradient}>
            <Text style={styles.featuredLabel}>Featured Today</Text>
          </LinearGradient>
        </Pressable>
      )}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryContent}>
        {CATEGORIES.map((cat) => (
          <Pressable
            key={cat}
            style={[styles.pill, activeCategory === cat && styles.pillActive]}
            onPress={() => selectCategory(cat)}>
            <Text style={[styles.pillText, activeCategory === cat && styles.pillTextActive]}>
              {cat}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </>
  );

  if (loading && !featured) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top }, styles.centered]}>
        <ActivityIndicator size="large" color="#ffffff" />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <FlatList
        data={grid}
        numColumns={2}
        keyExtractor={(item) => String(item.id)}
        ListHeaderComponent={listHeader}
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
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator size="large" color="#ffffff" style={styles.gridSpinner} />
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  featuredCard: {
    height: 250,
    marginBottom: 12,
  },
  featuredImage: {
    flex: 1,
    borderRadius: 0,
  },
  featuredGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 16,
  },
  featuredLabel: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  categoryContent: {
    paddingHorizontal: 10,
    paddingBottom: 10,
    gap: 8,
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#1e1e1e',
  },
  pillActive: {
    backgroundColor: '#ffffff',
  },
  pillText: {
    color: '#999999',
    fontSize: 13,
    fontWeight: '600',
  },
  pillTextActive: {
    color: '#0a0a0a',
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
  gridSpinner: {
    marginTop: 60,
  },
});
