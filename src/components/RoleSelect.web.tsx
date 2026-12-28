import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Icon, Text } from 'react-native-paper';
import { web } from '@/webTheme';
import type { AppRole } from './RoleSelect';

export type { AppRole };

const OPTIONS = [
  { role: 'FARMER', icon: 'sprout', label: 'role.farmer' },
  { role: 'EXPERT', icon: 'school', label: 'role.expert' },
] as const satisfies readonly { role: AppRole; icon: string; label: string }[];

/** Website version of the role choice: compact rows with a radio mark. */
export function RoleSelect({ value, onChange }: { value: AppRole | null; onChange: (role: AppRole) => void }) {
  const { t } = useTranslation();
  return (
    <View style={styles.list} role="radiogroup" aria-label={t('role.title')}>
      {OPTIONS.map((o) => {
        const selected = value === o.role;
        return (
          <Pressable
            key={o.role}
            role="radio"
            aria-checked={selected}
            onPress={() => onChange(o.role)}
            style={[styles.option, selected && styles.selected]}
          >
            <Icon source={o.icon} size={22} color={selected ? web.green : web.muted} />
            <Text style={styles.label}>{t(o.label)}</Text>
            <Icon source={selected ? 'radiobox-marked' : 'radiobox-blank'} size={20} color={selected ? web.green : '#8A978A'} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 8 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 52,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BFC9BD',
    backgroundColor: '#FFFFFF',
  },
  selected: { borderColor: web.green, backgroundColor: '#F0F7EF' },
  label: { flex: 1, fontSize: 16, color: web.ink },
});
