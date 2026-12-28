import { useState } from 'react';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { HelperText, TextInput } from 'react-native-paper';
import { Screen } from '@/components/Screen';
import { BigButton } from '@/components/BigButton';
import { Grid } from '@/components/Grid';
import { LogoutButton } from '@/components/LogoutButton';
import { call } from '@/lib/api';
import { errorMessage } from '@/lib/errors';
import { isValidEmail } from '@/lib/validation';
import { useSetMe } from '@/lib/useMe';

const REQUIRED = ['name', 'state', 'district', 'taluka', 'village'] as const;
type Field = (typeof REQUIRED)[number] | 'email' | 'experience';

/**
 * Farmer registration, mandatory fields only plus two optional ones (spec 3.1). Main crops and farm
 * size are collected later, with the farmer's farms. Free text for now;
 * state/district pickers from master data arrive with M1.
 */
export default function FarmerProfileScreen() {
  const { t } = useTranslation();
  const setMe = useSetMe();
  const [form, setForm] = useState<Record<Field, string>>({
    name: '',
    state: '',
    district: '',
    taluka: '',
    village: '',
    email: '',
    experience: '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const emailOk = isValidEmail(form.email);
  const complete = emailOk && REQUIRED.every((f) => form[f].trim().length > 0);

  async function save() {
    setBusy(true);
    setError(null);
    try {
      const me = await call((c) =>
        c.PUT('/api/v1/me/farmer-profile', {
          body: {
            name: form.name.trim(),
            state: form.state.trim(),
            district: form.district.trim(),
            taluka: form.taluka.trim(),
            village: form.village.trim(),
            email: form.email.trim() || undefined,
            experienceYears: form.experience ? Number(form.experience) : undefined,
          },
        }),
      );
      setMe(me);
      router.replace('/');
    } catch (e) {
      setError(errorMessage(t, e));
    } finally {
      setBusy(false);
    }
  }

  const input = (field: Field, label: string, extra?: Partial<React.ComponentProps<typeof TextInput>>) => (
    <TextInput
      key={field}
      mode="outlined"
      label={label}
      value={form[field]}
      onChangeText={(v) => setForm((f) => ({ ...f, [field]: v }))}
      {...extra}
    />
  );

  return (
    <Screen
      title={t('farmerProfile.title')}
      subtitle={t('farmerProfile.subtitle')}
      footer={
        <>
          <BigButton onPress={save} disabled={!complete || busy} loading={busy}>
            {t('common.register')}
          </BigButton>
          <LogoutButton label={t('common.backToLogin')} />
        </>
      }
    >
      <Grid>
        {input('name', t('farmerProfile.name'), { autoComplete: 'name' })}
        {input('state', t('farmerProfile.state'))}
        {input('district', t('farmerProfile.district'))}
        {input('taluka', t('farmerProfile.taluka'))}
        {input('village', t('farmerProfile.village'))}
        {input('email', `${t('farmerProfile.email')} (${t('common.optional')})`, {
          keyboardType: 'email-address',
          autoCapitalize: 'none',
          error: !emailOk,
        })}
        {!emailOk ? <HelperText type="error">{t('farmerProfile.emailInvalid')}</HelperText> : null}
        {input('experience', `${t('farmerProfile.experience')} (${t('common.optional')})`, {
          keyboardType: 'number-pad',
          maxLength: 2,
        })}
      </Grid>
      {error ? <HelperText type="error">{error}</HelperText> : null}
    </Screen>
  );
}
