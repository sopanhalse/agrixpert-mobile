import { useState } from 'react';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Avatar, Button, Card, Text } from 'react-native-paper';
import { Grid } from '@/components/Grid';
import { formatDate } from '@/lib/dates';
import { useLocalName } from '@/lib/expertData';
import { categoryIcon, useProblems } from '@/lib/problemData';

const SHOWN = 4;

/** Reported problems, newest first; nothing at all until there is one. */
export function ProblemList({ cycleId }: { cycleId?: string }) {
  const { t, i18n } = useTranslation();
  const name = useLocalName();
  const problems = useProblems(cycleId);
  const [all, setAll] = useState(false);
  const list = problems.data ?? [];
  if (list.length === 0) return null;
  return (
    <>
      <Text variant="titleLarge">{t('problem.listTitle')}</Text>
      <Grid min={320}>
        {(all ? list : list.slice(0, SHOWN)).map((p) => (
          <Card
            key={p.id}
            mode="outlined"
            onPress={() => router.push({ pathname: '/farmer/problem/[problemId]', params: { problemId: p.id } })}
          >
            <Card.Title
              title={name(p.category.names)}
              titleVariant="titleMedium"
              subtitle={`${name(p.crop.names)} · ${formatDate(p.createdAt, i18n.language)}`}
              left={(props) => <Avatar.Icon {...props} icon={categoryIcon(p.category.code)} />}
            />
          </Card>
        ))}
      </Grid>
      {!all && list.length > SHOWN ? (
        <Button onPress={() => setAll(true)} style={{ alignSelf: 'flex-start' }}>
          {t('problem.showAll', { count: list.length })}
        </Button>
      ) : null}
    </>
  );
}
