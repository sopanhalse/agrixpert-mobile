import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button, HelperText, TextInput } from 'react-native-paper';
import { useQueryClient } from '@tanstack/react-query';
import { Screen } from '@/components/Screen';
import { BigButton } from '@/components/BigButton';
import type { AppRole } from '@/components/RoleSelect';
import { api, ApiError, unwrap } from '@/lib/api';
import { errorMessage } from '@/lib/errors';
import { useSession } from '@/lib/session';
import { getDeviceId } from '@/lib/storage';
import * as Device from 'expo-device';

export default function OtpScreen() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { mobile, role, resendAfter } = useLocalSearchParams<{ mobile: string; role: AppRole; resendAfter?: string }>();
  const { setTokens, language } = useSession();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  /** The current code can no longer work, so asking for a new one is the only way forward. */
  const [needsNewCode, setNeedsNewCode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(Number(resendAfter ?? 30));

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  async function verify() {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const deviceId = await getDeviceId();
      const tokens = unwrap(
        await api.POST('/api/v1/auth/otp/verify', {
          body: { mobile, code, role, deviceId, deviceName: Device.modelName ?? undefined, language: language ?? 'en' },
        }),
      );
      // Drop anything cached from an earlier login, which may be the other role or another person.
      queryClient.clear();
      await setTokens(tokens);
      router.replace('/');
    } catch (e) {
      setError(errorMessage(t, e));
      setCode('');
      if (e instanceof ApiError && ['OTP_EXPIRED', 'OTP_TOO_MANY_ATTEMPTS'].includes(e.problem.code)) {
        setNeedsNewCode(true);
      }
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setError(null);
    setNotice(null);
    try {
      const deviceId = await getDeviceId();
      const sent = unwrap(await api.POST('/api/v1/auth/otp/request', { body: { mobile, deviceId } }));
      setWait(sent.resendAfterSeconds);
      setCode('');
      setNeedsNewCode(false);
      setNotice(t('otp.resent', { minutes: Math.round(sent.expiresInSeconds / 60) }));
    } catch (e) {
      setError(errorMessage(t, e));
    }
  }

  return (
    <Screen
      layout="auth"
      title={t('otp.title')}
      subtitle={t('otp.subtitle', { mobile: `+91 ${mobile}` })}
      footer={
        <>
          <BigButton onPress={verify} disabled={code.length !== 6 || busy} loading={busy}>
            {t('otp.verify')}
          </BigButton>
          <Button mode={needsNewCode ? 'contained' : 'text'} onPress={resend} disabled={wait > 0}>
            {wait > 0 ? t('otp.resendIn', { seconds: wait }) : t('otp.resend')}
          </Button>
          <Button onPress={() => router.back()}>{t('otp.changeNumber')}</Button>
        </>
      }
    >
      <TextInput
        mode="outlined"
        value={code}
        onChangeText={(v) => setCode(v.replace(/\D/g, '').slice(0, 6))}
        keyboardType="number-pad"
        autoComplete="sms-otp"
        textContentType="oneTimeCode"
        maxLength={6}
        onSubmitEditing={Platform.OS === 'web' && code.length === 6 && !busy ? verify : undefined}
        style={{ fontSize: 28, letterSpacing: 12, textAlign: 'center' }}
        autoFocus
      />
      {error ? <HelperText type="error">{error}</HelperText> : null}
      {notice ? <HelperText type="info">{notice}</HelperText> : null}
    </Screen>
  );
}
