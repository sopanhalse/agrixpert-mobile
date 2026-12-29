import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Icon, Text } from 'react-native-paper';
import { formatWeekdayTime } from '@/lib/dates';
import { AVAILABILITY_LOOK, type PublicExpert } from '@/lib/expertSearch';

/** Available, busy or offline; an offline expert also shows when they are back (spec 3.7). */
export function AvailabilityBadge({ expert }: { expert: PublicExpert }) {
  const { t, i18n } = useTranslation();
  const { icon, color } = AVAILABILITY_LOOK[expert.availability];
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Icon source={icon} size={18} color={color} />
        <Text variant="labelLarge" style={{ color }}>
          {t(`availability.${expert.availability}`)}
        </Text>
      </View>
      {expert.availability === 'OFFLINE' ? (
        <Text variant="bodySmall" style={styles.note}>
          {expert.nextAvailableAt
            ? t('availability.backAt', { time: formatWeekdayTime(expert.nextAvailableAt, i18n.language) })
            : t('availability.repliesLater')}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  note: { color: '#4A5A4A' },
});
