import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Pressable,
  Animated,
  Easing,
  Share,
  FlatList,
  ImageBackground,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Blog'>;
type BlogId = 'best' | 'green' | 'nights' | 'wild' | 'local';

type Article = {
  id: BlogId;
  title: string;
  image: any;
  text: string;
};

const LOGO = require('../assets/logo.png');
const ICON_SHARE = require('../assets/ic_share.png');
const BACKGROUND_IMAGE = require('../assets/background.png');
const IMG_BEST = require('../assets/blog_best_of_brisbane.png');
const IMG_GREEN = require('../assets/blog_green_escape.png');
const IMG_NIGHTS = require('../assets/blog_nights_lights.png');
const IMG_WILD = require('../assets/blog_wild_encounters.png');
const IMG_LOCAL = require('../assets/blog_local_secrets.png');

const ARTICLES: Article[] = [
  {
    id: 'best',
    title: 'Best of Brisbane',
    image: IMG_BEST,
    text:
      `Brisbane is a city where modernity meets nature, and every corner has its own rhythm. Start your day with a panoramic view from the Story Bridge, then head to South Bank Parklands for a stroll along the river and feel the atmosphere of tranquility.\n\nDon’t forget to visit Queen’s Wharf, the new heart of the city with restaurants, casinos and observation decks. Next is Roma Street Parkland, where among the flowers and fountains it’s easy to forget that you’re in the center of the metropolis.\n\nAnd in the evening - a walk along the Brisbane Riverwalk and dinner at the Eagle Street Pier, where the lights are reflected in the water, creating real magic.`,
  },
  {
    id: 'green',
    title: 'Green Escape',
    image: IMG_GREEN,
    text:
      `Brisbane is one of the few cities in the world where nature literally intertwines with the city streets. Start your morning with coffee at the City Botanic Gardens, where palm trees and exotic birds create tropical harmony.\n\nClimb Mount Coot-tha Lookout - from there you can see the whole city, and next to it there is a botanical garden with hundreds of species of plants. If you want peace - choose New Farm Park, popular with locals for picnics and sunsets.\n\nHere, nature is not an escape from the city, but part of its soul.`,
  },
  {
    id: 'nights',
    title: 'Nights & Lights',
    image: IMG_NIGHTS,
    text:
      `When the sun goes down, Brisbane comes to life in a different rhythm. The soft illumination of the bridges, the reflections of neon on the water - and all this is best seen from rooftop bars, such as The Terrace Rooftop or Cielo Sky Bar.\n\nWant a more romantic atmosphere? Take a ticket for the Brisbane River Cruise - an evening cruise with music, lights and views of the city center. And if you prefer energy - the Fortitude Valley district offers dozens of clubs, stages and atmospheric pubs.\n\nNightlife Brisbane is a combination of elegance and free Australian soul.`,
  },
  {
    id: 'wild',
    title: 'Wild Encounters',
    image: IMG_WILD,
    text:
      `If you want to see the real Australia, start with Lone Pine Koala Sanctuary. This is the oldest koala sanctuary in the world, where you can not only see, but also hold the animal in your arms.\n\nThen head to Brisbane Koala Bushlands, where wild kangaroos and birds live among the eucalyptus trees. Do you like marine nature? An hour from the city is Moreton Island, where you can feed dolphins and dive near shipwrecks.\n\nThis is a trip that gives peace and real contact with nature.`,
  },
  {
    id: 'local',
    title: 'Local Secrets',
    image: IMG_LOCAL,
    text:
      `The real Brisbane is not only in the tourist areas, but also in its quiet neighborhoods. Start your day in the West End - a creative district with street art and cafes like The Gunshop Café.\n\nThen visit New Farm - a stylish area by the river, ideal for walks and brunches. And if you want to find a place where time stands still, visit Teneriffe, a former industrial area that has been transformed into a center of modern design and gastronomy.\n\nBrisbane is best discovered without a map - simply by following the aroma of coffee.`,
  },
];

const BlogScreen: React.FC<Props> = ({ navigation }) => {
  const [active, setActive] = useState<Article | null>(null);

  const fadeHeader = useRef(new Animated.Value(0)).current;
  const slideHeader = useRef(new Animated.Value(-8)).current;
  const fadeContent = useRef(new Animated.Value(0)).current;
  const slideContent = useRef(new Animated.Value(8)).current;

  const runIn = () => {
    fadeHeader.setValue(0);
    slideHeader.setValue(-8);
    fadeContent.setValue(0);
    slideContent.setValue(8);
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeHeader, { toValue: 1, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(slideHeader, { toValue: 0, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(fadeContent, { toValue: 1, duration: 280, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(slideContent, { toValue: 0, duration: 280, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]),
    ]).start();
  };

  useEffect(() => {
    runIn();
  }, []);

  useEffect(() => {
    runIn();
  }, [active]);

  const Header = () => (
    <Animated.View style={[styles.header, { opacity: fadeHeader, transform: [{ translateY: slideHeader }] }]}>
      <Pressable onPress={() => (active ? setActive(null) : navigation.goBack())} style={styles.back}>
        <Text style={styles.backTxt}>{active ? '‹' : '≡'}</Text>
      </Pressable>
      <View style={styles.titlePill}>
        <Text style={styles.titlePillTxt}>{active ? active.title : 'Blog'}</Text>
      </View>
      <Image source={LOGO} style={styles.logoImg} resizeMode="contain" />
    </Animated.View>
  );

  const Card = ({ item }: { item: Article }) => (
    <Animated.View style={{ opacity: fadeContent, transform: [{ translateY: slideContent }] }}>
      <Pressable style={styles.card} onPress={() => setActive(item)}>
        <Image source={item.image} style={styles.cardImg} resizeMode="cover" />
        <View style={styles.cardOverlay}>
          <Text numberOfLines={1} style={styles.cardTitle}>{item.title}</Text>
          <View style={styles.arrowBtn}>
            <Text style={styles.arrowTxt}>›</Text>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );

  const List = () => (
    <Animated.FlatList
      data={ARTICLES}
      keyExtractor={(a) => a.id}
      renderItem={({ item }) => <Card item={item} />}
      contentContainerStyle={styles.list}
      showsVerticalScrollIndicator={false}
      style={{ opacity: fadeContent, transform: [{ translateY: slideContent }] }}
    />
  );

  const Detail = () => {
    const article = useMemo(() => active, [active]);
    return (
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        style={{ opacity: fadeContent, transform: [{ translateY: slideContent }] }}
      >
        <Image source={article!.image} style={styles.hero} resizeMode="cover" />
        <View style={styles.sheet}>
          <Text style={styles.title}>{article!.title}</Text>
          <Text style={styles.text}>{article!.text}</Text>
          <Pressable
            style={styles.shareBtn}
            onPress={() => Share.share({ title: article!.title, message: `${article!.title}\n\n${article!.text}` })}
          >
            <Image source={ICON_SHARE} style={styles.shareIconImg} resizeMode="contain" />
          </Pressable>
        </View>
      </Animated.ScrollView>
    );
  };

  return (
    <ImageBackground source={BACKGROUND_IMAGE} style={styles.background} resizeMode="cover">
      <View style={styles.overlay}>
        <Header />
        {active ? <Detail /> : <List />}
      </View>
    </ImageBackground>
  );
};

export default BlogScreen;

const RADIUS = 16;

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
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  card: {
    borderRadius: RADIUS,
    overflow: 'hidden',
    marginTop: 14,
    backgroundColor: 'rgba(44, 50, 59, 0.7)',
    borderWidth: 1,
    borderColor: '#3F4A5E',
  },
  cardImg: { width: '100%', height: 200 },
  cardOverlay: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardTitle: { color: '#fff', fontWeight: '800', fontSize: 15, flex: 1 },
  arrowBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#E8BA62',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  arrowTxt: { color: '#1B1E23', fontSize: 20, fontWeight: '900', marginTop: -2 },
  hero: { width: '100%', height: 220, borderBottomLeftRadius: 16, borderBottomRightRadius: 16 },
  sheet: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 40, backgroundColor: 'rgba(11, 16, 32, 0.9)' },
  title: { color: '#fff', fontSize: 22, fontWeight: '800', marginBottom: 10 },
  text: { color: 'rgba(255,255,255,0.96)', lineHeight: 22, fontSize: 15 },
  shareBtn: {
    alignSelf: 'center',
    marginTop: 18,
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: '#2C323B',
    borderWidth: 1,
    borderColor: '#3A4457',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareIconImg: { width: 22, height: 22 },
});