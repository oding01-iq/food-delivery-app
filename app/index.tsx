import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { ApiError, request } from '../lib/api/client';
import { endpoints } from '../lib/api/endpoints';
import type { Role } from '../lib/api/types';

/**
 * Single entry point. The experience is chosen from the role the server returns
 * for /auth/me — there is no client-side role switch, so a user cannot move
 * between the customer, merchant and driver experiences by hand.
 */
const ROUTE_BY_ROLE: Record<Role, string> = {
  customer: '/(customer)',
  merchant: '/(merchant)',
  driver: '/(driver)',
};

export default function Index() {
  const [href, setHref] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    request<{ role: Role }>(endpoints.auth.me)
      .then((me) => {
        if (active) setHref(ROUTE_BY_ROLE[me.role] ?? '/(auth)/login');
      })
      .catch((err: unknown) => {
        const unauthorized = err instanceof ApiError && err.code === 'UNAUTHORIZED';
        if (active) setHref(unauthorized ? '/(auth)/login' : '/(auth)/login');
      });
    return () => {
      active = false;
    };
  }, []);

  if (!href) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }
  return <Redirect href={href as never} />;
}
