import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Pressable,
  ScrollView,
  Animated,
  Easing,
  FlatList,
  ImageBackground,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { getFavoriteIds, removeFavorite } from '../storage/favorites';
import { PLACE_DB, Place } from './PlaceDetailScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'SavedPlacesMenu'>;
type CategoryKey = 'CITY' | 'NATURE' | 'WILD';

const LOGO = require('../assets/logo.png');
const BACKGROUND_IMAGE = require('../assets/background.png');

const CATEGORY_BY_ID: Record<string, CategoryKey> = {
  'queen-street-mall': 'CITY',
  'gallery-of-modern-art': 'CITY',
  'queensland-museum': 'CITY',
  'city-botanic-gardens': 'NATURE',
  'mount-coot-tha-lookout': 'NATURE',
  'kangaroo-point-cliffs': 'NATURE',
  'lone-pine-koala-sanctuary': 'WILD',
  'moreton-island': 'WILD',
  'walkabout-creek': 'WILD',
};

const CATS = [
  { key: 'CITY' as CategoryKey, label: '🗿 City & Culture' },
  { key: 'NATURE' as CategoryKey, label: '🌿 Nature & Parks' },
  { key: 'WILD' as CategoryKey, label: '🦘 Wildlife & Adventures' },
];

const SavedPlacesMenuScreen: React.FC<Props> = ({ navigation }) => {
  const [ids, setIds] = useState<string[]>([]);
  const [cat, setCat] = useState<CategoryKey>('CITY');

  const allowLeaveRef = useRef(false);

  const fadeHeader = useRef(new Animated.Value(0)).current;
  const slideHeader = useRef(new Animated.Value(-8)).current;
  const fadeList = useRef(new Animated.Value(0)).current;
  const slideList = useRef(new Animated.Value(8)).current;

  const runAppear = () => {
    fadeHeader.setValue(0);
    slideHeader.setValue(-8);
    fadeList.setValue(0);
    slideList.setValue(8);
    Animated.stagger(80, [
      Animated.parallel([
        Animated.timing(fadeHeader, { toValue: 1, duration: 240, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(slideHeader, { toValue: 0, duration: 240, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(fadeList, { toValue: 1, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(slideList, { toValue: 0, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]),
    ]).start();
  };

  const load = async () => {
    const all = await getFavoriteIds();
    setIds(all);
    requestAnimationFrame(runAppear);
  };

  useEffect(() => {
    const unsubFocus = navigation.addListener('focus', load);
    const unsubLock = navigation.addListener('beforeRemove', (e) => {
      if (allowLeaveRef.current) return;
      e.preventDefault();
    });
    load();
    return () => {
      unsubFocus();
      unsubLock();
    };
  }, [navigation]);

  const places: Place[] = useMemo(() => {
    const filtered = ids.filter((id) => CATEGORY_BY_ID[id] === cat);
    return filtered.map((id) => PLACE_DB[id]).filter(Boolean) as Place[];
  }, [ids, cat]);

  const onRemove = async (id: string) => {
    await removeFavorite(id);
    await load();
  };

  const Header = () => (
    <Animated.View style={[styles.header, { opacity: fadeHeader, transform: [{ translateY: slideHeader }] }]}>
      <Pressable
        onPress={() => {
          allowLeaveRef.current = true;
          navigation.goBack();
        }}
        style={styles.back}
      >
        <Text style={styles.backTxt}>≡</Text>
      </Pressable>
      <View style={styles.titlePill}>
        <Text style={styles.titlePillTxt}>Saved places</Text>
      </View>
      <Image source={LOGO} style={styles.logoImg} resizeMode="contain" />
    </Animated.View>
  );

  const ChipsRow = () => (
    <Animated.View style={{ opacity: fadeHeader }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
        {CATS.map((c) => {
          const active = c.key === cat;
          return (
            <Pressable
              key={c.key}
              onPress={() => {
                setCat(c.key);
                requestAnimationFrame(runAppear);
              }}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipTxt, active && styles.chipTxtActive]} numberOfLines={1}>
                {c.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </Animated.View>
  );

  const Card = ({ item }: { item: Place }) => (
    <View style={styles.card}>
      <Pressable style={{ flex: 1 }} onPress={() => navigation.navigate('PlaceDetail', { id: item.id })}>
        <Image source={item.img} style={styles.cardImg} resizeMode="cover" />
        <View style={styles.overlay}>
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={styles.cardTitle}>{item.title}</Text>
            <Text numberOfLines={1} style={styles.cardCoord}>{item.coordsLabel}</Text>
          </View>
          <View style={styles.goBtn}>
            <Text style={styles.goTxt}>›</Text>
          </View>
        </View>
      </Pressable>
      <Pressable style={styles.trashBtn} onPress={() => onRemove(item.id)}>
        <Text style={styles.trashTxt}>🗑️</Text>
      </Pressable>
    </View>
  );

  return (
    <ImageBackground source={BACKGROUND_IMAGE} style={styles.background} resizeMode="cover">
      <View style={styles.overlayScreen}>
        <Header />
        <ChipsRow />
        <Animated.View style={{ flex: 1, opacity: fadeList, transform: [{ translateY: slideList }] }}>
          <FlatList
            key={`cat-${cat}-${ids.length}`}
            data={places}
            extraData={cat + String(ids.length)}
            keyExtractor={(p) => p.id}
            renderItem={({ item }) => <Card item={item} />}
            ListEmptyComponent={
              <View style={styles.emptyWrap}>
                <Text style={styles.emptyTxt}>You have no saves in this category.</Text>
              </View>
            }
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        </Animated.View>
      </View>
    </ImageBackground>
  );
};

export default SavedPlacesMenuScreen;

const RADIUS = 16;

const styles = StyleSheet.create({
  background: { flex: 1, width: '100%', height: '100%' },
  overlayScreen: { flex: 1, backgroundColor: 'rgba(11, 16, 32, 0.7)' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 54,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  back: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#2C323B',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#3A4457',
    marginRight: 8,
  },
  backTxt: { color: '#fff', fontSize: 22, fontWeight: '800', marginTop: -2 },
  titlePill: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#2C323B',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#3A4457',
    marginRight: 8,
  },
  titlePillTxt: { color: '#fff', fontWeight: '800', fontSize: 16 },
  logoImg: { width: 56, height: 36 },
  chipsRow: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 2 },
  chip: {
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#435065',
    backgroundColor: 'rgba(11, 16, 32, 0.7)',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    marginRight: 8,
  },
  chipActive: { backgroundColor: '#2C323B', borderColor: '#E8BA62' },
  chipTxt: { color: '#EAEFFB', fontSize: 14 },
  chipTxtActive: { color: '#fff', fontWeight: '800' },
  listContent: { paddingHorizontal: 16, paddingBottom: 20, paddingTop: 4, flexGrow: 1 },
  emptyWrap: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, paddingTop: 8 },
  emptyTxt: { color: 'rgba(255,255,255,0.95)', fontSize: 18, textAlign: 'center' },
  card: {
    backgroundColor: 'rgba(44, 50, 59, 0.8)',
    borderRadius: RADIUS,
    overflow: 'hidden',
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#435065',
  },
  cardImg: { width: '100%', height: 190 },
  overlay: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardTitle: { color: '#fff', fontWeight: '800', fontSize: 15 },
  cardCoord: { color: '#EAEFFB', opacity: 0.9, marginTop: 2, fontSize: 12 },
  goBtn: { width: 36, height: 36, borderRadius: 12, backgroundColor: '#E8BA62', alignItems: 'center', justifyContent: 'center', marginLeft: 10 },
  goTxt: { color: '#1B1E23', fontSize: 20, fontWeight: '900', marginTop: -2 },
  trashBtn: { position: 'absolute', right: 10, top: 10, width: 36, height: 36, borderRadius: 12, backgroundColor: '#3A2B2B', alignItems: 'center', justifyContent: 'center' },
  trashTxt: { fontSize: 16, color: '#FFD6D6' },
});
