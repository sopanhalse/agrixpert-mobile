import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Icon, Text } from 'react-native-paper';

export type AppRole = 'FARMER' | 'EXPERT';

const OPTIONS = [
  { role: 'FARMER', picture: '🌾', label: 'role.farmer' },
  { role: 'EXPERT', picture: '🎓', label: 'role.expert' },
] as const satisfies readonly { role: AppRole; picture: string; label: string }[];

interface Props {
  value: AppRole | null;
  onChange: (role: AppRole) => void;
}

/** Two large picture cards, one choice. Shown at login: the role decides which app the user gets. */
export function RoleSelect({ value, onChange }: Props) {
  const { t } = useTranslation();
  return (
    <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel={t('role.title')}>
      {OPTIONS.map((o) => {
        const selected = value === o.role;
        return (
          <Pressable
            key={o.role}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(o.role)}
            style={[styles.card, selected && styles.selected]}
          >
            <View style={styles.check}>
              <Icon
                source={selected ? 'check-circle' : 'circle-outline'}
                size={24}
                color={selected ? '#2E7D32' : '#9AA59A'}
              />
            </View>
            <Text style={styles.picture}>{o.picture}</Text>
            <Text variant="titleMedium" style={styles.label}>
              {t(o.label)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12 },
  card: {
    flex: 1,
    minHeight: 140,
    padding: 12,
    gap: 4,
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#C9D1C9',
    backgroundColor: '#FFFFFF',
  },
  selected: { borderColor: '#2E7D32', backgroundColor: '#E8F5E9' },
  check: { alignSelf: 'flex-end' },
  picture: { fontSize: 40, lineHeight: 52 },
  label: { textAlign: 'center' },
});
