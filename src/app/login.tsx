import { useState } from 'react';
import { Platform } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { HelperText, Text, TextInput } from 'react-native-paper';
import { Screen } from '@/components/Screen';
import { BigButton } from '@/components/BigButton';
import { RoleSelect, type AppRole } from '@/components/RoleSelect';
import { api, unwrap } from '@/lib/api';
import { errorMessage } from '@/lib/errors';
import { getDeviceId } from '@/lib/storage';

/**
 * Login and registration start here (spec 3.1): choose farmer or expert, then enter the number. The
 * same number can be used for both; each login opens one of them.
 */
export default function LoginScreen() {
  const { t } = useTranslation();
  const [role, setRole] = useState<AppRole | null>(null);
  const [mobile, setMobile] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const valid = role !== null && /^[6-9]\d{9}$/.test(mobile);

  async function sendCode() {
    if (!role) return;
    setBusy(true);
    setError(null);
    try {
      const deviceId = await getDeviceId();
      const sent = unwrap(await api.POST('/api/v1/auth/otp/request', { body: { mobile, deviceId } }));
      router.push({ pathname: '/otp', params: { mobile, role, resendAfter: String(sent.resendAfterSeconds) } });
    } catch (e) {
      setError(errorMessage(t, e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen
      layout="auth"
      title={t('login.title')}
      subtitle={t('login.subtitle')}
      footer={
        <BigButton onPress={sendCode} disabled={!valid || busy} loading={busy}>
          {t('login.sendCode')}
        </BigButton>
      }
    >
      <Text variant="titleMedium">{t('role.title')}</Text>
      <RoleSelect value={role} onChange={setRole} />
      <Text variant="bodyMedium">{t('role.bothNote')}</Text>
      <TextInput
        mode="outlined"
        label={t('login.mobileLabel')}
        value={mobile}
        onChangeText={(v) => setMobile(v.replace(/\D/g, '').slice(0, 10))}
        keyboardType="phone-pad"
        autoComplete="tel"
        maxLength={10}
        onSubmitEditing={Platform.OS === 'web' && valid && !busy ? sendCode : undefined}
        left={<TextInput.Affix text="+91" />}
        style={{ fontSize: 22 }}
      />
      {error ? <HelperText type="error">{error}</HelperText> : null}
    </Screen>
  );
}
