import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Card, Text } from 'react-native-paper';
import { Screen } from '@/components/Screen';
import { BigButton } from '@/components/BigButton';
import { ChangeLanguageButton } from '@/components/ChangeLanguageButton';
import { LogoutButton } from '@/components/LogoutButton';
import { EmptyNote } from '@/components/EmptyNote';
import { Grid } from '@/components/Grid';
import { QueryState } from '@/components/QueryState';
import { useFarms } from '@/lib/farmData';
import { useMe } from '@/lib/useMe';

/** Farmer home: the list of farms (spec 3.2). Problem reporting arrives in M3. */
export default function FarmerHome() {
  const { t } = useTranslation();
  const me = useMe();
  const farms = useFarms();

  return (
    <Screen
      layout="page"
      title={t('home.farmerTitle', { name: me.data?.farmerProfile?.name ?? '' })}
      footer={
        <>
          <BigButton icon="plus" onPress={() => router.push('/farmer/farm-form')}>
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
    </Screen>
  );
}
