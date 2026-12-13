import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { ApiError } from '../lib/api/client';
import { theme } from '../theme/tokens';

const { colors, spacing, radius, typography } = theme;

export function Loading({ label }: { label?: string }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator color={colors.brand} />
      {label ? <Text style={styles.muted}>{label}</Text> : null}
    </View>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <View style={styles.center}>
      <Text style={styles.title}>{title}</Text>
      {hint ? <Text style={styles.muted}>{hint}</Text> : null}
    </View>
  );
}

export function ErrorState({ error, onRetry }: { error: ApiError; onRetry?: () => void }) {
  const offline = error.isOffline;
  return (
    <View style={styles.center}>
      <Text style={styles.title}>{offline ? 'You are offline' : 'Something went wrong'}</Text>
      <Text style={styles.muted}>{error.message}</Text>
      {onRetry ? (
        <Pressable onPress={onRetry} style={styles.button} accessibilityRole="button">
          <Text style={styles.buttonText}>{offline ? 'Try again' : 'Retry'}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function OfflineBanner() {
  return (
    <View style={styles.banner}>
      <Text style={styles.bannerText}>Offline — showing the last saved data.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
    backgroundColor: colors.surface,
  },
  title: { ...typography.title, color: colors.ink, textAlign: 'center' },
  muted: { ...typography.body, color: colors.inkMuted, textAlign: 'center' },
  button: {
    marginTop: spacing.md,
    backgroundColor: colors.brand,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
  },
  buttonText: { ...typography.label, color: colors.onBrand },
  banner: {
    backgroundColor: colors.warning,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  bannerText: { ...typography.caption, color: colors.onBrand, textAlign: 'center' },
});
