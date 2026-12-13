import * as SecureStore from 'expo-secure-store';
import { setTokenProvider } from '../api/client';
const KEY = 'food_delivery_session';
export async function getSession(): Promise<string | null> { return SecureStore.getItemAsync(KEY); }
export async function saveSession(token: string): Promise<void> { await SecureStore.setItemAsync(KEY, token); }
export async function clearSession(): Promise<void> { await SecureStore.deleteItemAsync(KEY); }
setTokenProvider(getSession);
