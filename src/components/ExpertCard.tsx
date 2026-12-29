import { Image, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Card, Icon, Text } from 'react-native-paper';
import { AvailabilityBadge } from '@/components/AvailabilityBadge';
import { useLocalName } from '@/lib/expertData';
import type { ExpertQuery, PublicExpert } from '@/lib/expertSearch';

export function ExpertPhoto({ expert, size }: { expert: PublicExpert; size: number }) {
  const shape = { width: size, height: size, borderRadius: size / 2 };
  return expert.photoUrl ? (
    <Image source={{ uri: expert.photoUrl }} style={shape} accessibilityLabel={expert.name} />
  ) : (
    <View style={[shape, styles.noPhoto]}>
      <Icon source="account" size={size * 0.6} color="#2E7D32" />
    </View>
  );
}

/** "4.6 ★ (12)", or that there are no reviews yet. */
export function useRatingText() {
  const { t } = useTranslation();
  return (e: PublicExpert) =>
    e.averageRating != null && e.reviewCount > 0
      ? t('experts.rating', { rating: e.averageRating.toFixed(1), count: e.reviewCount })
      : t('experts.noReviews');
}

/** One expert in the results, with the reasons they fit the farmer's problem. */
export function ExpertCard({ expert, query, onPress }: { expert: PublicExpert; query: ExpertQuery; onPress: () => void }) {
  const { t } = useTranslation();
  const name = useLocalName();
  const rating = useRatingText();

  const crop = expert.crops.find((c) => c.id === (query.matchCropId ?? query.cropId));
  const typeId = query.specializationId ?? query.matchSpecializationId;
  const reasons = [
    crop ? t('experts.knowsCrop', { crop: name(crop.names) }) : null,
    expert.specializations.some((s) => s.id === typeId) ? t('experts.rightType') : null,
    query.matchLanguage && expert.languages.includes(query.matchLanguage) ? t('experts.yourLanguage') : null,
  ].filter((r): r is string => !!r);

  return (
    <Card mode="outlined" onPress={onPress}>
      <Card.Content style={styles.content}>
        <View style={styles.top}>
          <ExpertPhoto expert={expert} size={60} />
          <View style={styles.flex}>
            <Text variant="titleMedium">{expert.name}</Text>
            <Text variant="bodyMedium">{expert.specializations.map((s) => name(s.names)).join(', ')}</Text>
            <Text variant="bodySmall" style={styles.muted}>
              {expert.district}, {expert.state}
            </Text>
          </View>
        </View>
        <Text variant="bodyMedium">
          {t('experts.years', { count: expert.yearsExperience })} · {rating(expert)}
        </Text>
        <AvailabilityBadge expert={expert} />
        {reasons.map((r) => (
          <View key={r} style={styles.reason}>
            <Icon source="check" size={16} color="#2E7D32" />
            <Text variant="bodyMedium">{r}</Text>
          </View>
        ))}
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  content: { gap: 8, paddingVertical: 14 },
  top: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  flex: { flex: 1, gap: 2 },
  muted: { color: '#4A5A4A' },
  noPhoto: { backgroundColor: '#E3EFE1', alignItems: 'center', justifyContent: 'center' },
  reason: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
