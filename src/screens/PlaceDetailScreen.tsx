import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, Image, Pressable, Share, ScrollView } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, Region } from 'react-native-maps';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { isFavorite, toggleFavorite } from '../storage/favorites';

type Props = NativeStackScreenProps<RootStackParamList, 'PlaceDetail'>;

const IMG_QUEEN_ST_MALL   = require('../assets/queen_street_mall.png');
const IMG_GOMA            = require('../assets/goma.png');
const IMG_QLD_MUSEUM      = require('../assets/queensland_museum.png');
const IMG_BOTANIC_GARDENS = require('../assets/city_botanic_gardens.png');
const IMG_MT_COOT_THA     = require('../assets/mount_coot_tha_lookout.png');
const IMG_KANGAROO_CLIFFS = require('../assets/kangaroo_point_cliffs.png');
const IMG_LONE_PINE       = require('../assets/lone_pine_koala.png');
const IMG_MORETON         = require('../assets/moreton_island.png');
const IMG_WALKABOUT       = require('../assets/walkabout_creek.png');

const ICON_FAV        = require('../assets/ic_favorite.png');
const ICON_FAV_ACTIVE = require('../assets/ic_favorite_fill.png');
const ICON_SHARE      = require('../assets/ic_share.png');

export type Place = {
  id: string;
  title: string;
  coordsLabel: string;
  coords: { lat: number; lon: number };
  img: any;
  desc: string;
};

const DB: Record<string, Place> = {
  'queen-street-mall': {
    id: 'queen-street-mall',
    title: 'Queen Street Mall',
    coordsLabel: '(-27.4696, 153.0254)',
    coords: { lat: -27.4696, lon: 153.0254 },
    img: IMG_QUEEN_ST_MALL,
    desc:
      'This pedestrian mall is located in the heart of Brisbane. It stretches for about 500 meters between George Street and Edward Street and has over 500 stores, from local boutiques to international brands.\n\nYou can spend an hour or two here, just strolling, stopping in at a cafe, window-shopping, looking at the lights at night, or buying something special. It’s the perfect place to combine shopping, urban energy and a sense of city life.',
  },
  'gallery-of-modern-art': {
    id: 'gallery-of-modern-art',
    title: 'Gallery of Modern Art (GOMA)',
    coordsLabel: '(-27.4706, 153.0172)',
    coords: { lat: -27.4706, lon: 153.0172 },
    img: IMG_GOMA,
    desc:
      'A modern art gallery that combines architecture, creativity and cultural events. Here you can see exhibitions of contemporary art, installations and interactive projects — all this creates an atmosphere of inspiration. An ideal option if you want to break away from the purely tourist program and discover a more intellectual side of Brisbane.',
  },
  'queensland-museum': {
    id: 'queensland-museum',
    title: 'Queensland Museum',
    coordsLabel: '(-27.4729, 153.01799)',
    coords: { lat: -27.4729, lon: 153.01799 },
    img: IMG_QLD_MUSEUM,
    desc:
      'A museum of science, nature and history suitable for both adults and families with children. Learn about the region’s past, First Nations, Queensland’s flora and fauna, and explore interactive exhibitions. A place where tourism turns into knowledge and understanding of the region’s culture.',
  },
  'city-botanic-gardens': {
    id: 'city-botanic-gardens',
    title: 'City Botanic Gardens',
    coordsLabel: '(-27.4747, 153.0301)',
    coords: { lat: -27.4747, lon: 153.0301 },
    img: IMG_BOTANIC_GARDENS,
    desc:
      'The green pearl of the city — a botanical garden within the metropolis. Palms, ponds and pedestrian alleys create an urban oasis. Ideal for a walk, reading a book under a tree or simply relaxing from the city noise. Especially beautiful in the evening with soft light and a calm, meditative atmosphere.',
  },
  'mount-coot-tha-lookout': {
    id: 'mount-coot-tha-lookout',
    title: 'Mount Coot-tha Lookout',
    coordsLabel: '(-27.4850, 152.9589)',
    coords: { lat: -27.4850, lon: 152.9589 },
    img: IMG_MT_COOT_THA,
    desc:
      'A panoramic point to take in the city and its surroundings. From the deck you’ll see the Brisbane skyline, Moreton Bay and even the Gold Coast in the distance. Popular for picnics and the café with a glass wall — a complete contrast to the city bustle.',
  },
  'kangaroo-point-cliffs': {
    id: 'kangaroo-point-cliffs',
    title: 'Kangaroo Point Cliffs Park',
    coordsLabel: '(-27.48198, 153.03170)',
    coords: { lat: -27.48198, lon: 153.0317 },
    img: IMG_KANGAROO_CLIFFS,
    desc:
      'Cliffs above the river — perfect for active leisure. Walk along the edge, try rock climbing or simply sit and watch the water. Great for sunsets: the river calmly reflects the last light and you feel close to nature right in the city centre.',
  },
  'lone-pine-koala-sanctuary': {
    id: 'lone-pine-koala-sanctuary',
    title: 'Lone Pine Koala Sanctuary',
    coordsLabel: '(-27.4980, 152.9640)',
    coords: { lat: -27.4980, lon: 152.9640 },
    img: IMG_LONE_PINE,
    desc:
      'One of the most famous koala sanctuaries in the world and a great opportunity to meet Australian wildlife up close. Hold a koala, watch kangaroos in a wide open area, wander through eucalyptus trees and feel like you’re in a wildlife fairy tale.',
  },
  'moreton-island': {
    id: 'moreton-island',
    title: 'Moreton Island',
    coordsLabel: '(-27.4050, 153.4480)',
    coords: { lat: -27.4050, lon: 153.4480 },
    img: IMG_MORETON,
    desc:
      'An adventure island about an hour from Brisbane: white sand, crystal-clear water, coral reefs and opportunities for snorkelling and diving. Not just a beach day — adventure, nature and freedom.',
  },
  'walkabout-creek': {
    id: 'walkabout-creek',
    title: 'Walkabout Creek Discovery Centre',
    coordsLabel: '(-27.3380, 152.9680)',
    coords: { lat: -27.3380, lon: 152.9680 },
    img: IMG_WALKABOUT,
    desc:
      'Nature centre with walking trails, wild birds and native vegetation. If you want to feel more connected to the environment than a city tourist, this is the place to reset, get inspired by nature, and breathe deeper.',
  },
};

export const PLACE_DB = DB;

const PlaceDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const place = useMemo(() => DB[route.params.id], [route.params.id]);
  const [saved, setSaved] = useState(false);
  const mapRef = useRef<MapView>(null);

  useEffect(() => {
    isFavorite(place.id).then(setSaved);
  }, [place.id]);

  const onShare = async () => {
    try {
      await Share.share({ message: `${place.title} ${place.coordsLabel}` });
    } catch {}
  };

  const focusMap = () => {
    const region: Region = {
      latitude: place.coords.lat,
      longitude: place.coords.lon,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    };
    mapRef.current?.animateToRegion(region, 500);
  };

  const onToggleFav = async () => {
    const nowSaved = await toggleFavorite(place.id);
    setSaved(nowSaved);
  };

  return (
    <View style={styles.container}>
      <Image source={place.img} style={styles.hero} resizeMode="cover" />
      <Pressable onPress={() => navigation.goBack()} style={styles.back}>
        <Text style={styles.backTxt}>‹</Text>
      </Pressable>

      <ScrollView contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <Text style={styles.title}>{place.title}</Text>

          <View style={styles.coordRow}>
            <Text style={styles.coordPin}>📍</Text>
            <Text style={styles.coords}>{place.coordsLabel}</Text>
          </View>

          <Text style={styles.desc}>{place.desc}</Text>

          <View style={styles.mapWrap}>
            <MapView
              ref={mapRef}
              provider={PROVIDER_GOOGLE}
              style={StyleSheet.absoluteFill}
              initialRegion={{
                latitude: place.coords.lat,
                longitude: place.coords.lon,
                latitudeDelta: 0.03,
                longitudeDelta: 0.03,
              }}
              onMapReady={focusMap}
            >
              <Marker
                coordinate={{ latitude: place.coords.lat, longitude: place.coords.lon }}
                title={place.title}
                description={place.coordsLabel}
              />
            </MapView>
          </View>

          <View style={styles.actions}>
            <Pressable style={styles.actBtn} onPress={onToggleFav}>
              <Image source={saved ? ICON_FAV_ACTIVE : ICON_FAV} style={styles.icon} />
            </Pressable>
            <Pressable style={styles.actBtn} onPress={onShare}>
              <Image source={ICON_SHARE} style={styles.icon} />
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default PlaceDetailScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B1020' },
  hero: { width: '100%', height: 260, borderBottomLeftRadius: 18, borderBottomRightRadius: 18 },
  back: {
    position: 'absolute',
    top: 54,
    left: 16,
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#2C323B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backTxt: { color: '#fff', fontSize: 20, marginTop: -2 },
  content: { padding: 16, gap: 12 },
  title: { color: '#fff', fontSize: 20, fontWeight: '800' },
  coordRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  coordPin: { fontSize: 16, color: '#E8BA62' },
  coords: { color: 'rgba(255,255,255,0.9)' },
  desc: { color: 'rgba(255,255,255,0.95)', lineHeight: 20 },

  mapWrap: {
    height: 180,
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#435065',
    backgroundColor: '#0B1020',
  },

  actions: { flexDirection: 'row', gap: 14, marginTop: 14 },
  actBtn: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#2C323B',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#435065',
  },
  icon: { width: 26, height: 26, resizeMode: 'contain' },
});
