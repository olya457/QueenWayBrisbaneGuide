import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Image,
  ScrollView,
  Animated,
  Easing,
  Dimensions,
  ImageBackground,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, Region } from 'react-native-maps';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { PLACE_DB, Place } from './PlaceDetailScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'InteractiveMapMenu'>;
type CategoryKey = 'CITY' | 'NATURE' | 'WILD';

const LOGO = require('../assets/logo.png');
const BACKGROUND_IMAGE = require('../assets/background.png');

const CATS = [
  { key: 'CITY' as CategoryKey, label: '🗿 City & Culture' },
  { key: 'NATURE' as CategoryKey, label: '🌿 Nature & Parks' },
  { key: 'WILD' as CategoryKey, label: '🦘 Wildlife & Adventures' },
];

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

const DARK_MAP = [
  { elementType: 'geometry', stylers: [{ color: '#1b1f2a' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#8ea2c6' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#101521' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#2a3140' }] },
  { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#a9bad8' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#111726' }] },
  { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#9db2d6' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#16202a' }] },
];

const { width } = Dimensions.get('window');
const RADIUS = 16;
const PREVIEW_IMG_WIDTH = width - 16 * 2 - 2;

const InteractiveMapMenuScreen: React.FC<Props> = ({ navigation }) => {
  const [cat, setCat] = useState<CategoryKey>('CITY');
  const [selected, setSelected] = useState<Place | null>(null);
  const mapRef = useRef<MapView>(null);

  const appear = useRef(new Animated.Value(0)).current;
  const previewY = useRef(new Animated.Value(160)).current;
  const previewOpacity = useRef(new Animated.Value(0)).current;

  const initialRegion: Region = useMemo(
    () => ({ latitude: -27.4696, longitude: 153.0254, latitudeDelta: 0.18, longitudeDelta: 0.18 }),
    []
  );
  const [region, setRegion] = useState<Region>(initialRegion);

  useEffect(() => {
    Animated.timing(appear, { toValue: 1, duration: 360, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, [appear]);

  useEffect(() => {
    if (selected) {
      Animated.parallel([
        Animated.timing(previewY, { toValue: 0, duration: 220, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(previewOpacity, { toValue: 1, duration: 220, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(previewY, { toValue: 160, duration: 200, easing: Easing.in(Easing.quad), useNativeDriver: true }),
        Animated.timing(previewOpacity, { toValue: 0, duration: 180, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      ]).start();
    }
  }, [selected, previewOpacity, previewY]);

  const inferCategory = (p: Place): CategoryKey => {
    if (CATEGORY_BY_ID[p.id]) return CATEGORY_BY_ID[p.id];
    const id = p.id.toLowerCase();
    const t = p.title.toLowerCase();
    if (/(island|koala|wild|sanctuary|creek|reef|dolphin|whale)/.test(id) || /(island|koala|wild|sanctuary|creek|reef|dolphin|whale)/.test(t)) return 'WILD';
    if (/(garden|park|lookout|mount|cliff|forest|botanic)/.test(id) || /(garden|park|lookout|mount|cliff|forest|botanic)/.test(t)) return 'NATURE';
    return 'CITY';
  };

  const places: Place[] = useMemo(() => {
    return Object.values(PLACE_DB).filter((p) => inferCategory(p) === cat);
  }, [cat]);

  const focusOn = (p: Place, d = 0.03) => {
    const r: Region = { latitude: p.coords.lat, longitude: p.coords.lon, latitudeDelta: d, longitudeDelta: d };
    setRegion(r);
    mapRef.current?.animateToRegion(r, 450);
  };

  const zoom = (factor: number) => {
    const dLat = Math.max(0.002, Math.min(2, region.latitudeDelta * factor));
    const dLon = Math.max(0.002, Math.min(2, region.longitudeDelta * factor));
    const r = { ...region, latitudeDelta: dLat, longitudeDelta: dLon };
    setRegion(r);
    mapRef.current?.animateToRegion(r, 250);
  };

  const Header = () => (
    <Animated.View style={[styles.header, { opacity: appear, transform: [{ translateY: appear.interpolate({ inputRange: [0, 1], outputRange: [-10, 0] }) }] }]}>
      <Pressable onPress={() => navigation.goBack()} style={styles.back}>
        <Text style={styles.backTxt}>≡</Text>
      </Pressable>
      <View style={styles.titlePill}>
        <Text style={styles.titlePillTxt}>Interactive map</Text>
      </View>
      <Image source={LOGO} style={styles.logoImg} resizeMode="contain" />
    </Animated.View>
  );

  const Chips = () => (
    <Animated.View style={{ opacity: appear, transform: [{ translateY: appear.interpolate({ inputRange: [0, 1], outputRange: [-6, 0] }) }] }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll} contentContainerStyle={styles.chipsRow}>
        {CATS.map((c) => {
          const active = c.key === cat;
          return (
            <Pressable
              key={c.key}
              onPress={() => {
                setCat(c.key);
                setSelected(null);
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

  return (
    <ImageBackground source={BACKGROUND_IMAGE} style={styles.background} resizeMode="cover">
      <View style={styles.overlay}>
        <Header />
        <Chips />
        <View style={{ height: 10 }} />
        <View style={styles.mapWrap}>
          <MapView
            ref={mapRef}
            provider={PROVIDER_GOOGLE}
            style={StyleSheet.absoluteFill}
            customMapStyle={DARK_MAP}
            initialRegion={initialRegion}
            onRegionChangeComplete={(r) => setRegion(r)}
          >
            {places.map((p) => (
              <Marker
                key={p.id}
                coordinate={{ latitude: p.coords.lat, longitude: p.coords.lon }}
                title={p.title}
                description={p.coordsLabel}
                onPress={() => {
                  setSelected(p);
                  focusOn(p);
                }}
              />
            ))}
          </MapView>

          <Animated.View style={[styles.controls, { opacity: appear }]}>
            <Pressable style={styles.ctrlBtn} onPress={() => zoom(0.65)}>
              <Text style={styles.ctrlTxt}>＋</Text>
            </Pressable>
            <Pressable style={styles.ctrlBtn} onPress={() => zoom(1 / 0.65)}>
              <Text style={styles.ctrlTxt}>－</Text>
            </Pressable>
            <Pressable style={[styles.ctrlBtn, styles.ctrlPrimary]} onPress={() => { setSelected(null); setRegion(initialRegion); mapRef.current?.animateToRegion(initialRegion, 350); }}>
              <Text style={[styles.ctrlTxt, styles.ctrlTxtDark]}>◎</Text>
            </Pressable>
          </Animated.View>

          {selected && (
            <Animated.View
              style={[
                styles.preview,
                {
                  transform: [{ translateY: previewY }],
                  opacity: previewOpacity,
                  left: 16,
                  right: 16,
                  bottom: 12,
                },
              ]}
            >
              <Pressable style={styles.previewCard} onPress={() => navigation.navigate('PlaceDetail', { id: selected.id })}>
                <Image source={selected.img} style={styles.previewImg} resizeMode="cover" />
                <View style={styles.previewOverlay}>
                  <Text numberOfLines={2} style={styles.previewTitle}>{selected.title}</Text>
                </View>
              </Pressable>
              <View style={styles.previewButtons}>
                <Pressable style={styles.previewClose} onPress={() => setSelected(null)}>
                  <Text style={styles.closeTxt}>✕</Text>
                </Pressable>
                <Pressable style={styles.previewGo} onPress={() => navigation.navigate('PlaceDetail', { id: selected.id })}>
                  <Text style={styles.goTxt}>›</Text>
                </Pressable>
              </View>
            </Animated.View>
          )}
        </View>
      </View>
    </ImageBackground>
  );
};

export default InteractiveMapMenuScreen;

const styles = StyleSheet.create({
  background: { flex: 1, width: '100%', height: '100%' },
  overlay: { flex: 1, backgroundColor: 'rgba(11, 16, 32, 0.7)' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 54,
    paddingHorizontal: 16,
    paddingBottom: 12,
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
    marginRight: 10,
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
    marginRight: 10,
  },
  titlePillTxt: { color: '#fff', fontWeight: '800', fontSize: 16 },
  logoImg: { width: 56, height: 36 },
  chipsScroll: { maxHeight: 40 },
  chipsRow: { paddingHorizontal: 16, alignItems: 'center' },
  chip: {
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#435065',
    backgroundColor: 'rgba(11, 16, 32, 0.7)',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    marginRight: 10,
  },
  chipActive: { backgroundColor: '#2C323B', borderColor: '#E8BA62' },
  chipTxt: { color: '#EAEFFB', fontSize: 14 },
  chipTxtActive: { color: '#fff', fontWeight: '800' },
  mapWrap: { flex: 1, position: 'relative', borderRadius: 0, overflow: 'hidden', backgroundColor: 'transparent' },
  controls: { position: 'absolute', right: 16, top: 16, gap: 10 },
  ctrlBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#2C323B',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#3A4457',
  },
  ctrlPrimary: { backgroundColor: '#E8BA62', borderColor: '#E8BA62' },
  ctrlTxt: { color: '#EAEFFB', fontSize: 20, fontWeight: '900', marginTop: -2 },
  ctrlTxtDark: { color: '#1B1E23' },
  preview: { position: 'absolute' },
  previewCard: { borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: '#E8BA62' },
  previewImg: { width: PREVIEW_IMG_WIDTH, height: 140 },
  previewOverlay: {
    position: 'absolute',
    left: 10,
    right: 10,
    bottom: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  previewTitle: { color: '#fff', fontSize: 16, fontWeight: '800' },
  previewButtons: { position: 'absolute', right: 6, bottom: 6, flexDirection: 'row', gap: 8 },
  previewClose: { width: 36, height: 36, borderRadius: 12, backgroundColor: '#3b3434', alignItems: 'center', justifyContent: 'center' },
  closeTxt: { color: '#ffdede', fontSize: 14, fontWeight: '800' },
  previewGo: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#E8BA62', alignItems: 'center', justifyContent: 'center', marginLeft: 6 },
  goTxt: { color: '#1B1E23', fontSize: 22, fontWeight: '900', marginTop: -2 },
});