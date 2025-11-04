import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';

import LoaderScreen from '../screens/LoaderScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import MenuScreen from '../screens/MenuScreen';
import RecommendedPlacesScreen from '../screens/RecommendedPlacesScreen';
import PlaceDetailScreen from '../screens/PlaceDetailScreen';
import SavedPlacesMenuScreen from '../screens/SavedPlacesMenuScreen';
import InteractiveMapMenuScreen from '../screens/InteractiveMapMenuScreen';
import BlogScreen from '../screens/BlogScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <Stack.Navigator initialRouteName="Loader" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Loader" component={LoaderScreen} />
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="Menu" component={MenuScreen} />
      <Stack.Screen name="RecommendedPlaces" component={RecommendedPlacesScreen} />
      <Stack.Screen name="PlaceDetail" component={PlaceDetailScreen} />
      <Stack.Screen name="SavedPlacesMenu" component={SavedPlacesMenuScreen} />
      <Stack.Screen name="InteractiveMapMenu" component={InteractiveMapMenuScreen} />
      <Stack.Screen name="Blog" component={BlogScreen} />
    </Stack.Navigator>
  );
}
