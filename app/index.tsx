import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { getSession } from '../lib/state/auth';
import { apiRequest } from '../lib/api/client';

export default function Index() {
  const [path, setPath] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    (async () => {
      const token = await getSession();
      if (!token) { if (active) setPath('/(auth)/login'); return; }
      try {
        const me = await apiRequest<{ role: string }>('/auth/me', { token });
        const routes: Record<string, string> = { customer: '/(customer)', merchant: '/(merchant)', driver: '/(driver)' };
        if (active) setPath(routes[me.role] ?? '/(auth)/login');
      } catch { if (active) setPath('/(auth)/login'); }
    })();
    return () => { active = false; };
  }, []);
  if (!path) return <View style={{ flex: 1, justifyContent: 'center' }}><ActivityIndicator /></View>;
  return <Redirect href={path as any} />;
}
