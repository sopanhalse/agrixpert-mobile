import { Platform } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button, Card, Text } from 'react-native-paper';
import { Screen } from '@/components/Screen';
import { BigButton } from '@/components/BigButton';
import { ChangeLanguageButton } from '@/components/ChangeLanguageButton';
import { LogoutButton } from '@/components/LogoutButton';
import { EmptyNote } from '@/components/EmptyNote';
import { Grid } from '@/components/Grid';
import { ProblemList } from '@/components/ProblemList';
import { QueryState } from '@/components/QueryState';
import { useFarms } from '@/lib/farmData';
import { useMe } from '@/lib/useMe';

/** Farmer home: report a problem, the list of farms (spec 3.2) and the problems reported so far. */
export default function FarmerHome() {
  const { t } = useTranslation();
  const me = useMe();
  const farms = useFarms();
  const hasFarms = !!farms.data?.length;

  return (
    <Screen
      layout="page"
      title={t('home.farmerTitle', { name: me.data?.farmerProfile?.name ?? '' })}
      footer={
        <>
          {hasFarms ? (
            <BigButton icon="alert-circle-outline" onPress={() => router.push('/farmer/report-problem')}>
              {t('problem.report')}
            </BigButton>
          ) : null}
          <BigButton icon="plus" mode={hasFarms ? 'outlined' : 'contained'} onPress={() => router.push('/farmer/farm-form')}>
            {t('farms.add')}
          </BigButton>
          <ChangeLanguageButton />
          <LogoutButton />
        </>
      }
    >
      <Text variant="titleLarge">{t('farms.title')}</Text>
      <QueryState query={farms}>
        {farms.data?.length === 0 ? <EmptyNote>{t('farms.empty')}</EmptyNote> : null}
        <Grid min={320}>
          {farms.data?.map((farm) => (
            <Card
              key={farm.id}
              mode="outlined"
              onPress={() => router.push({ pathname: '/farmer/farm/[farmId]', params: { farmId: farm.id } })}
            >
              <Card.Title
                title={farm.name}
                titleVariant="titleMedium"
                subtitle={`${farm.village}, ${farm.district} · ${farm.area} ${t(`enums.areaUnit.${farm.areaUnit}`)}`}
              />
            </Card>
          ))}
        </Grid>
      </QueryState>
      <ProblemList />
      {/* The website has this in its top bar. */}
      {Platform.OS === 'web' ? null : (
        <Button mode="outlined" icon="account-search" onPress={() => router.push('/farmer/experts')}>
          {t('experts.title')}
        </Button>
      )}
    </Screen>
  );
}
