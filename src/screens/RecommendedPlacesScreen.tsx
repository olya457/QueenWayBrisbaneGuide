import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Pressable,
  Animated,
  Easing,
  FlatList,
  ImageBackground,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'RecommendedPlaces'>;

type Place = {
  id: string;
  title: string;
  coordsLabel: string;
  lat: number;
  lon: number;
  image: any;
  desc: string;
};

type CategoryKey = 'CITY' | 'NATURE' | 'WILD';

const BG = require('../assets/background.png');
const GUIDE = require('../assets/onb_man_3.png');
const LOGO = require('../assets/logo.png');

const IMG_QUEEN_ST_MALL = require('../assets/queen_street_mall.png');
const IMG_GOMA = require('../assets/goma.png');
const IMG_QLD_MUSEUM = require('../assets/queensland_museum.png');

const IMG_BOTANIC_GARDENS = require('../assets/city_botanic_gardens.png');
const IMG_MT_COOT_THA = require('../assets/mount_coot_tha_lookout.png');
const IMG_KANGAROO_CLIFFS = require('../assets/kangaroo_point_cliffs.png');

const IMG_LONE_PINE = require('../assets/lone_pine_koala.png');
const IMG_MORETON = require('../assets/moreton_island.png');
const IMG_WALKABOUT = require('../assets/walkabout_creek.png');

const dataByCategory: Record<CategoryKey, Place[]> = {
  CITY: [
    {
      id: 'queen-street-mall',
      title: 'Queen Street Mall',
      coordsLabel: '(-27.4696, 153.0254)',
      lat: -27.4696,
      lon: 153.0254,
      image: IMG_QUEEN_ST_MALL,
      desc:
        'This pedestrian mall is located in the heart of Brisbane. It stretches ~500 m and has 500+ stores from local boutiques to international brands. You can stroll, stop for coffee, window-shop and enjoy the lights at night.',
    },
    {
      id: 'gallery-of-modern-art',
      title: 'Gallery of Modern Art (GOMA)',
      coordsLabel: '(-27.4706, 153.0172)',
      lat: -27.4706,
      lon: 153.0172,
      image: IMG_GOMA,
      desc:
        'Modern art, installations and cultural events. A great way to discover the intellectual side of Brisbane beyond the classic tourist plan.',
    },
    {
      id: 'queensland-museum',
      title: 'Queensland Museum',
      coordsLabel: '(-27.4729, 153.01799)',
      lat: -27.4729,
      lon: 153.01799,
      image: IMG_QLD_MUSEUM,
      desc:
        'Science, nature and history for adults and families. Learn about the region, First Nations, flora and fauna, and explore interactive exhibits.',
    },
  ],
  NATURE: [
    {
      id: 'city-botanic-gardens',
      title: 'City Botanic Gardens',
      coordsLabel: '(-27.4747, 153.0301)',
      lat: -27.4747,
      lon: 153.0301,
      image: IMG_BOTANIC_GARDENS,
      desc:
        'The green pearl in the city: palms, ponds and quiet alleys. Perfect for an evening walk, reading under a tree and a calm, meditative vibe.',
    },
    {
      id: 'mount-coot-tha-lookout',
      title: 'Mount Coot-tha Lookout',
      coordsLabel: '(-27.4850, 152.9589)',
      lat: -27.485,
      lon: 152.9589,
      image: IMG_MT_COOT_THA,
      desc:
        'Panoramic views of the skyline, Moreton Bay and even the Gold Coast on clear days. Popular for picnics and the glass-wall café.',
    },
    {
      id: 'kangaroo-point-cliffs',
      title: 'Kangaroo Point Cliffs Park',
      coordsLabel: '(-27.48198, 153.03170)',
      lat: -27.48198,
      lon: 153.0317,
      image: IMG_KANGAROO_CLIFFS,
      desc:
        'Cliffs above the river for walking, climbing and sunset watching. Water reflects the last light — nature in the city centre.',
    },
  ],
  WILD: [
    {
      id: 'lone-pine-koala-sanctuary',
      title: 'Lone Pine Koala Sanctuary',
      coordsLabel: '(-27.4980, 152.9640)',
      lat: -27.498,
      lon: 152.964,
      image: IMG_LONE_PINE,
      desc:
        'One of the world’s most famous koala sanctuaries. Hold a koala, feed kangaroos and wander among eucalyptus groves.',
    },
    {
      id: 'moreton-island',
      title: 'Moreton Island',
      coordsLabel: '(-27.4050, 153.4480)',
      lat: -27.405,
      lon: 153.448,
      image: IMG_MORETON,
      desc:
        'Snow-white sand, clear water, reefs, snorkelling and diving. An hour from Brisbane — pure adventure, nature and freedom.',
    },
    {
      id: 'walkabout-creek',
      title: 'Walkabout Creek Discovery Centre',
      coordsLabel: '(-27.3380, 152.9680)',
      lat: -27.338,
      lon: 152.968,
      image: IMG_WALKABOUT,
      desc:
        'Trails, wildlife and native vegetation. A reset spot to breathe deeper and reconnect with nature.',
    },
  ],
};

const categories = [
  { key: 'CITY' as CategoryKey, label: '🗿 City & Culture' },
  { key: 'NATURE' as CategoryKey, label: '🌿 Nature & Parks' },
  { key: 'WILD' as CategoryKey, label: '🦘 Wildlife & Adventures' },
];

const RecommendedPlacesScreen: React.FC<Props> = ({ navigation }) => {
  const [selected, setSelected] = useState<CategoryKey | null>(null);

  const fadeHeader = useRef(new Animated.Value(0)).current;
  const slideHeader = useRef(new Animated.Value(-8)).current;
  const fadeContent = useRef(new Animated.Value(0)).current;
  const slideContent = useRef(new Animated.Value(8)).current;

  const runHeaderIn = () => {
    fadeHeader.setValue(0);
    slideHeader.setValue(-8);
    Animated.parallel([
      Animated.timing(fadeHeader, {
        toValue: 1,
        duration: 260,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(slideHeader, {
        toValue: 0,
        duration: 260,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();
  };

  const runContentIn = () => {
    fadeContent.setValue(0);
    slideContent.setValue(8);
    Animated.parallel([
      Animated.timing(fadeContent, {
        toValue: 1,
        duration: 260,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(slideContent, {
        toValue: 0,
        duration: 260,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();
  };

  useEffect(() => {
    runHeaderIn();
    runContentIn();
  }, []);

  useEffect(() => {
    runHeaderIn();
    runContentIn();
  }, [selected]);

  const HeaderBar = () => (
    <Animated.View
      style={[
        styles.header,
        { opacity: fadeHeader, transform: [{ translateY: slideHeader }] },
      ]}
    >
      <Pressable
        onPress={() => (selected ? setSelected(null) : navigation.goBack())}
        style={styles.back}
      >
        <Text style={styles.backTxt}>{selected ? '‹' : '≡'}</Text>
      </Pressable>

      <View style={styles.titlePill}>
        <Text style={styles.titlePillTxt}>
          {selected
            ? categories.find((c) => c.key === selected)?.label
            : 'Recommended places'}
        </Text>
      </View>

      <Image source={LOGO} style={styles.logoImg} resizeMode="contain" />
    </Animated.View>
  );

  const CategoryPicker = () => (
    <Animated.View
      style={{ opacity: fadeContent, transform: [{ translateY: slideContent }] }}
    >
      <View style={styles.pickWrap}>
        <View style={styles.guideCard}>
          <Image source={GUIDE} style={styles.guideImg} resizeMode="contain" />
          <Text style={styles.guideText}>Choose a category</Text>
        </View>

        {categories.map((c) => (
          <Pressable
            key={c.key}
            onPress={() => setSelected(c.key)}
            style={({ pressed }) => [styles.catBtn, pressed && { opacity: 0.9 }]}
          >
            <Text style={styles.catBtnTxt}>{c.label}</Text>
          </Pressable>
        ))}
      </View>
    </Animated.View>
  );

  const PlaceCard = ({ item }: { item: Place }) => (
    <Animated.View
      style={{ opacity: fadeContent, transform: [{ translateY: slideContent }] }}
    >
      <Pressable
        onPress={() => navigation.navigate('PlaceDetail', { id: item.id })}
        style={({ pressed }) => [styles.card, pressed && { opacity: 0.96 }]}
      >
        <Image source={item.image} style={styles.cardImg} resizeMode="cover" />
        <View style={styles.cardOverlay}>
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={styles.cardTitle}>
              {item.title}
            </Text>
            <Text numberOfLines={1} style={styles.cardCoord}>
              {item.coordsLabel}
            </Text>
          </View>

          <View style={styles.goBtn}>
            <Text style={styles.goTxt}>›</Text>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );

  return (
    <View style={styles.root}>
      <ImageBackground source={BG} style={styles.bg} imageStyle={styles.bgImg}>
        <View style={styles.scrim} />

        <View style={styles.container}>
          <HeaderBar />
          {!selected ? (
            <CategoryPicker />
          ) : (
            <Animated.View
              style={{ opacity: fadeContent, transform: [{ translateY: slideContent }] }}
            >
              <FlatList
                data={dataByCategory[selected]}
                keyExtractor={(i) => i.id}
                renderItem={({ item }) => <PlaceCard item={item} />}
                contentContainerStyle={{ padding: 16, paddingBottom: 28 }}
                showsVerticalScrollIndicator={false}
              />
            </Animated.View>
          )}
        </View>
      </ImageBackground>
    </View>
  );
};

export default RecommendedPlacesScreen;

const RADIUS = 18;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  bg: { flex: 1 },
  bgImg: {
    opacity: 0.9,
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(8,12,24,0.55)',
  },

  container: { flex: 1 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 54,
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 10,
  },
  back: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(44,50,59,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(67,80,101,0.7)',
  },
  backTxt: { color: '#fff', fontSize: 22, fontWeight: '800', marginTop: -2 },
  titlePill: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(44,50,59,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(67,80,101,0.7)',
  },
  titlePillTxt: { color: '#fff', fontWeight: '800', fontSize: 16 },
  logoImg: { width: 56, height: 36 },

  pickWrap: { paddingHorizontal: 16, paddingBottom: 28 },
  guideCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(44,50,59,0.92)',
    borderRadius: RADIUS,
    paddingHorizontal: 18,
    paddingVertical: 18,
    minHeight: 104,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(67,80,101,0.8)',
  },
  guideImg: { width: 72, height: 72, marginRight: 14 },
  guideText: { color: '#fff', fontWeight: '800', fontSize: 20 },

  catBtn: {
    backgroundColor: 'rgba(44,50,59,0.92)',
    borderRadius: RADIUS,
    paddingVertical: 20,
    paddingHorizontal: 20,
    marginTop: 14,
    borderWidth: 1,
    borderColor: 'rgba(67,80,101,0.8)',
  },
  catBtnTxt: { color: '#fff', fontSize: 18, fontWeight: '700' },

  card: {
    backgroundColor: 'rgba(44,50,59,0.92)',
    borderRadius: RADIUS,
    overflow: 'hidden',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(67,80,101,0.8)',
  },
  cardImg: { width: '100%', height: 180 },
  cardOverlay: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cardTitle: { color: '#fff', fontWeight: '800', fontSize: 15 },
  cardCoord: { color: '#EAEFFB', opacity: 0.9, marginTop: 2, fontSize: 12 },
  goBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#E8BA62',
    alignItems: 'center',
    justifyContent: 'center',
  },
  goTxt: { color: '#1B1E23', fontSize: 20, fontWeight: '900', marginTop: -2 },
});
