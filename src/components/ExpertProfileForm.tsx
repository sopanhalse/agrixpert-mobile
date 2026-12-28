import { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button, Card, HelperText, IconButton, Searchbar, Text, TextInput } from 'react-native-paper';
import { Screen } from '@/components/Screen';
import { BigButton } from '@/components/BigButton';
import { Grid } from '@/components/Grid';
import { LogoutButton } from '@/components/LogoutButton';
import { MultiChipSelect } from '@/components/MultiChipSelect';
import { PhotoField } from '@/components/PhotoField';
import { QueryState } from '@/components/QueryState';
import { call } from '@/lib/api';
import { errorMessage } from '@/lib/errors';
import { isValidEmail, isValidYear } from '@/lib/validation';
import {
  EXPERT_LANGUAGES,
  useLocalName,
  useMyExpert,
  useSetMyExpert,
  useSpecializations,
  type ExpertProfileRequest,
} from '@/lib/expertData';
import { useCrops } from '@/lib/farmData';
import { uploadPhoto, type LocalPhoto } from '@/lib/upload';

interface Qualification {
  degree: string;
  institution: string;
  year: string;
}

type TextField = 'name' | 'email' | 'years' | 'bio' | 'organization' | 'state' | 'district';

const EMPTY_QUALIFICATION: Qualification = { degree: '', institution: '', year: '' };

/**
 * Expert profile (spec 3.6), also used to register: the first save registers the expert. Saved as a whole. Editable only before submitting, or when the admin
 * asks for more documents; afterwards it is shown read-only.
 */
export function ExpertProfileForm({ registering = false }: { registering?: boolean }) {
  const { t } = useTranslation();
  const me = useMyExpert();
  const setMe = useSetMyExpert();
  const specializations = useSpecializations();
  const crops = useCrops();
  const localName = useLocalName();

  const [text, setText] = useState<Record<TextField, string>>({
    name: '',
    email: '',
    years: '',
    bio: '',
    organization: '',
    state: '',
    district: '',
  });
  const [languages, setLanguages] = useState<string[]>([]);
  const [specializationIds, setSpecializationIds] = useState<string[]>([]);
  const [cropIds, setCropIds] = useState<string[]>([]);
  const [cropSearch, setCropSearch] = useState('');
  const [qualifications, setQualifications] = useState<Qualification[]>([EMPTY_QUALIFICATION]);
  const [photo, setPhoto] = useState<LocalPhoto | null>(null);
  const [photoUploadId, setPhotoUploadId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const profile = me.data?.profile;
  const editable = me.data?.editable ?? true;

  useEffect(() => {
    if (!profile) return;
    setText({
      name: profile.name,
      email: profile.email ?? '',
      years: String(profile.yearsExperience),
      bio: profile.bio,
      organization: profile.organization ?? '',
      state: profile.state,
      district: profile.district,
    });
    setLanguages(profile.languages);
    setSpecializationIds(profile.specializations.map((s) => s.id));
    setCropIds(profile.crops.map((c) => c.id));
    setQualifications(
      profile.qualifications.length
        ? profile.qualifications.map((q) => ({
            degree: q.degree,
            institution: q.institution,
            year: q.yearCompleted ? String(q.yearCompleted) : '',
          }))
        : [EMPTY_QUALIFICATION],
    );
  }, [profile]);

  const years = Number(text.years);
  const filledQualifications = qualifications.filter((q) => q.degree.trim() && q.institution.trim());
  const emailOk = isValidEmail(text.email);
  const yearsOk = qualifications.every((q) => isValidYear(q.year));
  const complete =
    emailOk &&
    yearsOk &&
    !!text.name.trim() &&
    text.years.trim() !== '' &&
    Number.isInteger(years) &&
    years >= 0 &&
    years <= 70 &&
    !!text.bio.trim() &&
    !!text.state.trim() &&
    !!text.district.trim() &&
    languages.length > 0 &&
    specializationIds.length > 0 &&
    filledQualifications.length > 0;

  async function save() {
    if (!complete) return;
    setBusy(true);
    setError(null);
    try {
      let uploadId = photoUploadId;
      if (photo && !uploadId) {
        uploadId = await uploadPhoto(photo, 'EXPERT_PHOTO');
        setPhotoUploadId(uploadId);
      }
      const body: ExpertProfileRequest = {
        name: text.name.trim(),
        email: text.email.trim() || undefined,
        photoUploadId: uploadId ?? undefined,
        yearsExperience: years,
        bio: text.bio.trim(),
        organization: text.organization.trim() || undefined,
        state: text.state.trim(),
        district: text.district.trim(),
        languages,
        specializationIds,
        cropIds,
        qualifications: filledQualifications.map((q) => ({
          degree: q.degree.trim(),
          institution: q.institution.trim(),
          yearCompleted: q.year ? Number(q.year) : undefined,
        })),
      };
      setMe(await call((c) => c.PUT('/api/v1/experts/me/profile', { body })));
      if (registering) router.replace('/');
      else router.back();
    } catch (e) {
      setError(errorMessage(t, e));
    } finally {
      setBusy(false);
    }
  }

  const input = (field: TextField, label: string, extra?: Partial<React.ComponentProps<typeof TextInput>>) => (
    <TextInput
      mode="outlined"
      label={label}
      value={text[field]}
      editable={editable}
      onChangeText={(v) => setText((s) => ({ ...s, [field]: v }))}
      {...extra}
    />
  );

  const query = cropSearch.trim().toLowerCase();
  const cropOptions = (crops.data ?? [])
    .filter((c) => !query || cropIds.includes(c.id) || Object.values(c.names).some((n) => n.toLowerCase().includes(query)))
    .map((c) => ({ value: c.id, label: localName(c.names) }));

  return (
    <Screen
      belowHeader={!registering}
      title={registering ? t('expertRegistration.title') : t('expertProfile.title')}
      subtitle={
        registering ? t('expertRegistration.subtitle') : editable ? t('expertProfile.subtitle') : t('expertProfile.locked')
      }
      footer={
        editable ? (
          <>
            <BigButton onPress={save} disabled={!complete || busy} loading={busy}>
              {busy && photo && !photoUploadId ? t('photo.uploading') : registering ? t('common.register') : t('common.save')}
            </BigButton>
            {registering ? <LogoutButton label={t('common.backToLogin')} /> : null}
          </>
        ) : undefined
      }
    >
      <QueryState query={me}>
        {profile?.photoUrl && !photo ? <Image source={{ uri: profile.photoUrl }} style={styles.avatar} /> : null}
        {editable ? (
          <PhotoField
            label={`${t('expertProfile.photo')} (${t('common.optional')})`}
            value={photo}
            onChange={(p) => {
              setPhoto(p);
              setPhotoUploadId(null);
            }}
          />
        ) : null}
        <Grid>
          {input('name', t('farmerProfile.name'), { autoComplete: 'name', maxLength: 120 })}
          {input('email', `${t('farmerProfile.email')} (${t('common.optional')})`, {
            keyboardType: 'email-address',
            autoCapitalize: 'none',
            error: !emailOk,
          })}
          {!emailOk ? <HelperText type="error">{t('farmerProfile.emailInvalid')}</HelperText> : null}
          {input('years', t('expertProfile.years'), { keyboardType: 'number-pad', maxLength: 2 })}
          {input('organization', `${t('expertProfile.organization')} (${t('common.optional')})`, { maxLength: 160 })}
          {input('state', t('farmerProfile.state'), { maxLength: 100 })}
          {input('district', t('farmerProfile.district'), { maxLength: 100 })}
        </Grid>
        {input('bio', t('expertProfile.bio'), {
          multiline: true,
          maxLength: 1000,
          placeholder: t('expertProfile.bioPlaceholder'),
        })}

        <View pointerEvents={editable ? 'auto' : 'none'} style={styles.gap}>
          <MultiChipSelect
            label={t('expertProfile.languages')}
            options={EXPERT_LANGUAGES.map((l) => ({ value: l.code, label: l.name }))}
            values={languages}
            onChange={setLanguages}
            max={10}
          />
          <QueryState query={specializations}>
            <MultiChipSelect
              label={t('expertProfile.specializations')}
              options={(specializations.data ?? []).map((s) => ({ value: s.id, label: localName(s.names) }))}
              values={specializationIds}
              onChange={setSpecializationIds}
              max={10}
            />
          </QueryState>
          <Text variant="titleSmall">{`${t('expertProfile.crops')} (${t('common.optional')})`}</Text>
          <Searchbar placeholder={t('cycleForm.searchCrop')} value={cropSearch} onChangeText={setCropSearch} />
          <QueryState query={crops}>
            <MultiChipSelect options={cropOptions} values={cropIds} onChange={setCropIds} max={30} />
          </QueryState>
        </View>

        <Text variant="titleMedium" style={styles.section}>
          {t('expertProfile.qualifications')}
        </Text>
        {qualifications.map((q, i) => (
          <Card key={i} mode="outlined">
            <Card.Content style={styles.gap}>
              <TextInput
                mode="outlined"
                label={t('expertProfile.degree')}
                placeholder={t('expertProfile.degreePlaceholder')}
                value={q.degree}
                maxLength={160}
                editable={editable}
                onChangeText={(v) => setQualifications((all) => all.map((x, j) => (j === i ? { ...x, degree: v } : x)))}
              />
              <TextInput
                mode="outlined"
                label={t('expertProfile.institution')}
                value={q.institution}
                maxLength={200}
                editable={editable}
                onChangeText={(v) => setQualifications((all) => all.map((x, j) => (j === i ? { ...x, institution: v } : x)))}
              />
              <View style={styles.row}>
                <TextInput
                  mode="outlined"
                  style={styles.flex}
                  label={`${t('expertProfile.year')} (${t('common.optional')})`}
                  value={q.year}
                  editable={editable}
                  keyboardType="number-pad"
                  maxLength={4}
                  error={!isValidYear(q.year)}
                  onChangeText={(v) =>
                    setQualifications((all) => all.map((x, j) => (j === i ? { ...x, year: v.replace(/\D/g, '') } : x)))
                  }
                />
                {editable && qualifications.length > 1 ? (
                  <IconButton
                    icon="delete"
                    accessibilityLabel={t('expertProfile.removeQualification')}
                    onPress={() => setQualifications((all) => all.filter((_, j) => j !== i))}
                  />
                ) : null}
              </View>
              {!isValidYear(q.year) ? <HelperText type="error">{t('expertProfile.yearInvalid')}</HelperText> : null}
            </Card.Content>
          </Card>
        ))}
        {editable && qualifications.length < 10 ? (
          <Button icon="plus" onPress={() => setQualifications((all) => [...all, EMPTY_QUALIFICATION])}>
            {t('expertProfile.addQualification')}
          </Button>
        ) : null}
        {editable && !complete ? <Text variant="bodySmall">{t('expertProfile.requiredHint')}</Text> : null}
      </QueryState>
      {error ? <HelperText type="error">{error}</HelperText> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  avatar: { width: 96, height: 96, borderRadius: 48, alignSelf: 'center', backgroundColor: '#E0E0E0' },
  gap: { gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flex: { flex: 1 },
  section: { marginTop: 8 },
});
