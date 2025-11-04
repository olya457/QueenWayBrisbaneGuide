import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ImageBackground,
  Animated,
  Easing,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';

const BG = require('../assets/background.png');

type Props = NativeStackScreenProps<RootStackParamList, 'Menu'>;

const MenuItem = ({
  title,
  emoji,
  onPress,
  fade,
  slide,
}: {
  title: string;
  emoji: string;
  onPress: () => void;
  fade: Animated.Value;
  slide: Animated.Value;
}) => {
  const scale = useRef(new Animated.Value(1)).current;
  const onIn = () => Animated.timing(scale, { toValue: 0.98, duration: 60, useNativeDriver: true });
  const onOut = () =>
    Animated.timing(scale, {
      toValue: 1,
      duration: 120,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    });

  return (
    <Pressable
      onPressIn={() => onIn().start()}
      onPressOut={() => onOut().start()}
      onPress={onPress}
      style={({ pressed }) => [pressed && { opacity: 0.96 }]}
    >
      <Animated.View
        style={[
          styles.rowBtn,
          {
            opacity: fade,
            transform: [{ translateY: slide }, { scale }],
          },
        ]}
      >
        <View style={styles.rowLeft}>
          <View style={styles.emojiBadge}>
            <Text style={styles.emoji}>{emoji}</Text>
          </View>
          <Text style={styles.rowText}>{title}</Text>
        </View>
        <View style={styles.arrowBtn}>
          <Text style={styles.arrowTxt}>›</Text>
        </View>
      </Animated.View>
    </Pressable>
  );
};

const MenuScreen: React.FC<Props> = ({ navigation }) => {
  const fadePanel = useRef(new Animated.Value(0)).current;
  const risePanel = useRef(new Animated.Value(22)).current;

  const rowFades = [0, 1, 2, 3].map(() => useRef(new Animated.Value(0)).current);
  const rowSlides = [0, 1, 2, 3].map(() => useRef(new Animated.Value(10)).current);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadePanel, { toValue: 1, duration: 360, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(risePanel, { toValue: 0, duration: 360, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    ]).start(() => {
      const anims = rowFades.map((f, i) =>
        Animated.parallel([
          Animated.timing(f, { toValue: 1, duration: 280, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.timing(rowSlides[i], { toValue: 0, duration: 280, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        ])
      );
      Animated.stagger(90, anims).start();
    });
  }, []);

  return (
    <ImageBackground source={BG} style={styles.bg} resizeMode="cover">
      <Animated.View style={[styles.panelWrap, { opacity: fadePanel, transform: [{ translateY: risePanel }] }]}>
        <View style={styles.panelHeader}>
          <Text style={styles.title}>Menu</Text>
        </View>

        <MenuItem
          title="Recommended places"
          emoji="⭐️"
          onPress={() => navigation.navigate('RecommendedPlaces')}
          fade={rowFades[0]}
          slide={rowSlides[0]}
        />
        <MenuItem
          title="Saved places"
          emoji="🔖"
          onPress={() => navigation.navigate('SavedPlacesMenu')}
          fade={rowFades[1]}
          slide={rowSlides[1]}
        />
        <MenuItem
          title="Interactive map"
          emoji="🗺️"
          onPress={() => navigation.navigate('InteractiveMapMenu')}
          fade={rowFades[2]}
          slide={rowSlides[2]}
        />
        <MenuItem
          title="Blog"
          emoji="📝"
          onPress={() => navigation.navigate('Blog')}
          fade={rowFades[3]}
          slide={rowSlides[3]}
        />
      </Animated.View>
    </ImageBackground>
  );
};

export default MenuScreen;

const styles = StyleSheet.create({
  bg: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  panelWrap: {
    width: '90%',
    backgroundColor: 'rgba(26,32,46,0.88)',
    borderRadius: 28,
    padding: 18,
    paddingTop: 20,
    gap: 12,
    borderWidth: 1,
    borderColor: '#3E485C',
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
  },
  panelHeader: { paddingHorizontal: 8, paddingBottom: 6 },
  title: { color: '#ffffff', fontSize: 26, fontWeight: '800' },
  rowBtn: {
    backgroundColor: '#2C3444',
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#48546A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLeft: { flexDirection: 'row', alignItems: 'center' },
  emojiBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#232C3A',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#3C475A',
  },
  emoji: { fontSize: 18 },
  rowText: { color: '#ffffff', fontSize: 18, fontWeight: '800' },
  arrowBtn: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#E8BA62',
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowTxt: { color: '#1B1E23', fontSize: 22, fontWeight: '900', marginTop: -2 },
});
