export type BlogId = 'best' | 'green' | 'nights' | 'wild' | 'local';

export type RootStackParamList = {
  Loader: undefined;
  Onboarding: undefined;
  Menu: undefined;
  RecommendedPlaces: undefined;
  PlaceDetail: { id: string };
  SavedPlacesMenu: undefined;
  InteractiveMapMenu: undefined;
  Blog: undefined;
  BlogDetail: { id: BlogId };
};
