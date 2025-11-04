import React, { useMemo, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ImageBackground,
  Image,
  Dimensions,
  FlatList,
  StatusBar,
  ViewToken,
  Animated,
  Easing,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

const { width, height } = Dimensions.get('window');

const BG = require('../assets/background.png');
const MAN1 = require('../assets/onb_man_1.png');
const MAN2 = require('../assets/onb_man_2.png');
const MAN3 = require('../assets/onb_man_3.png');

type Slide = { key: string; title: string; text: string; cta: string; image: any };

const OVERLAP = 64;
const PHOTO_HEIGHT = Math.min(460, height * 0.54);
const SHIFT_EXTRA = 72;

const SlideItem = ({
  item,
  active,
  insets,
  onNext,
  cardHeight,
}: {
  item: Slide;
  active: boolean;
  insets: { top: number; bottom: number };
  onNext: () => void;
  cardHeight: number;
}) => {
  const photoFade = useRef(new Animated.Value(0)).current;
  const photoUp = useRef(new Animated.Value(14)).current;
  const titleFade = useRef(new Animated.Value(0)).current;
  const titleUp = useRef(new Animated.Value(8)).current;
  const textFade = useRef(new Animated.Value(0)).current;
  const textUp = useRef(new Animated.Value(8)).current;
  const btnFade = useRef(new Animated.Value(0)).current;
  const btnUp = useRef(new Animated.Value(8)).current;

  const animateIn = useCallback(() => {
    photoFade.setValue(0);
    photoUp.setValue(14);
    titleFade.setValue(0);
    titleUp.setValue(8);
    textFade.setValue(0);
    textUp.setValue(8);
    btnFade.setValue(0);
    btnUp.setValue(8);
    Animated.stagger(80, [
      Animated.parallel([
        Animated.timing(photoFade, { toValue: 1, duration: 360, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(photoUp, { toValue: 0, duration: 360, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(titleFade, { toValue: 1, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(titleUp, { toValue: 0, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(textFade, { toValue: 1, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(textUp, { toValue: 0, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(btnFade, { toValue: 1, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(btnUp, { toValue: 0, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]),
    ]).start();
  }, [photoFade, photoUp, titleFade, titleUp, textFade, textUp, btnFade, btnUp]);

  React.useEffect(() => {
    if (active) animateIn();
    else {
      photoFade.setValue(0);
      titleFade.setValue(0);
      textFade.setValue(0);
      btnFade.setValue(0);
      photoUp.setValue(14);
      titleUp.setValue(8);
      textUp.setValue(8);
      btnUp.setValue(8);
    }
  }, [active, animateIn, photoFade, titleFade, textFade, btnFade, photoUp, titleUp, textUp, btnUp]);

  return (
    <View style={{ width }}>
      <View style={{ transform: [{ translateY: insets.top + SHIFT_EXTRA }] }}>
        <Animated.View style={[styles.photoWrap, { height: PHOTO_HEIGHT, opacity: photoFade, transform: [{ translateY: photoUp }] }]}>
          <Image source={item.image} resizeMode="contain" style={styles.photoContain} />
        </Animated.View>
        <View
          style={[
            styles.card,
            {
              height: cardHeight,
              transform: [{ translateY: -OVERLAP }],
              paddingBottom: 24 + insets.bottom,
            },
          ]}
        >
          <Animated.Text style={[styles.title, { opacity: titleFade, transform: [{ translateY: titleUp }] }]}>
            {item.title}
          </Animated.Text>
          <Animated.Text style={[styles.desc, { opacity: textFade, transform: [{ translateY: textUp }] }]}>
            {item.text}
          </Animated.Text>
          <Animated.View style={{ opacity: btnFade, transform: [{ translateY: btnUp }] }}>
            <Pressable style={({ pressed }) => [styles.btn, pressed && { opacity: 0.9 }]} onPress={onNext}>
              <Text style={styles.btnText}>{item.cta}</Text>
            </Pressable>
          </Animated.View>
        </View>
      </View>
    </View>
  );
};

const OnboardingScreen: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const SHIFT = insets.top + SHIFT_EXTRA;

  const slides: Slide[] = useMemo(
    () => [
      {
        key: 's1',
        title: 'Hello! I am your personal guide to Brisbane.',
        text: 'I will show you the heart of the city — from riverfronts to majestic skyscrapers and peaceful green parks.',
        cta: 'Next',
        image: MAN1,
      },
      {
        key: 's2',
        title: 'I have prepared for you a selection of the most interesting locations',
        text: 'Explore Brisbane by category, create your own routes and discover the city at your own pace.',
        cta: 'Okay',
        image: MAN2,
      },
      {
        key: 's3',
        title: 'Save your favorite places, read the blog with local tips and be in the center of events.',
        text: 'Brisbane is already waiting for you — I will show you where to look first.',
        cta: 'Start',
        image: MAN3,
      },
    ],
    []
  );

  const listRef = useRef<FlatList<Slide>>(null);
  const [index, setIndex] = useState(0);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: Array<ViewToken> }) => {
      if (viewableItems?.[0]?.index != null) setIndex(viewableItems[0].index!);
    }
  ).current;

  const viewConfigRef = useRef({ viewAreaCoveragePercentThreshold: 60 });

  const goNext = () => {
    if (index < slides.length - 1) {
      listRef.current?.scrollToIndex({ index: index + 1, animated: true });
    } else {
      navigation.reset({ index: 0, routes: [{ name: 'Menu' }] });
    }
  };

  const cardHeight = height - SHIFT - (PHOTO_HEIGHT - OVERLAP);

  return (
    <ImageBackground source={BG} style={styles.bg} resizeMode="cover">
      <StatusBar barStyle="light-content" />
      <FlatList
        ref={listRef}
        data={slides}
        keyExtractor={(it) => it.key}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewConfigRef.current}
        renderItem={({ item, index: i }) => (
          <SlideItem
            item={item}
            active={i === index}
            insets={{ top: insets.top, bottom: insets.bottom }}
            onNext={goNext}
            cardHeight={cardHeight}
          />
        )}
      />
      <View style={[styles.dotsWrap, { bottom: 14 + insets.bottom }]}>
        {slides.map((_, i) => (
          <View key={i} style={[styles.dot, i === index && styles.dotActive]} />
        ))}
      </View>
    </ImageBackground>
  );
};

export default OnboardingScreen;

const styles = StyleSheet.create({
  bg: { flex: 1 },
  photoWrap: { width: '100%', alignItems: 'center', justifyContent: 'flex-end' },
  photoContain: { width, height: '100%' },
  card: {
    width: '100%',
    backgroundColor: '#2C323B',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  title: { color: '#FFFFFF', fontSize: 18, fontWeight: '800', marginBottom: 8 },
  desc: { color: 'rgba(255,255,255,0.9)', fontSize: 14, lineHeight: 20, marginBottom: 18 },
  btn: {
    alignSelf: 'flex-start',
    backgroundColor: '#E8BA62',
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 12,
  },
  btnText: { color: '#1B1E23', fontSize: 16, fontWeight: '800' },
  dotsWrap: { position: 'absolute', alignSelf: 'center', flexDirection: 'row', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.35)' },
  dotActive: { backgroundColor: '#FFFFFF', width: 20, borderRadius: 6 },
});
