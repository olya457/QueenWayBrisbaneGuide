import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'favorite_place_ids';

export async function getFavoriteIds(): Promise<string[]> {
  try {
    const s = await AsyncStorage.getItem(KEY);
    return s ? JSON.parse(s) : [];
  } catch {
    return [];
  }
}

export async function setFavoriteIds(ids: string[]): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(ids));
  } catch {}
}

export async function toggleFavorite(id: string): Promise<boolean> {
  const ids = await getFavoriteIds();
  const idx = ids.indexOf(id);
  let saved = false;
  if (idx >= 0) {
    ids.splice(idx, 1);
    saved = false;
  } else {
    ids.push(id);
    saved = true;
  }
  await setFavoriteIds(ids);
  return saved;
}

export async function isFavorite(id: string): Promise<boolean> {
  const ids = await getFavoriteIds();
  return ids.includes(id);
}

export async function removeFavorite(id: string): Promise<void> {
  const ids = await getFavoriteIds();
  await setFavoriteIds(ids.filter(x => x !== id));
}
