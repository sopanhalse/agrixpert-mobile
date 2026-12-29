import { Image, Platform, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Avatar, Card, Text } from 'react-native-paper';
import { Screen } from '@/components/Screen';
import { BigButton } from '@/components/BigButton';
import { Columns } from '@/components/Columns';
import { QueryState } from '@/components/QueryState';
import { formatDate } from '@/lib/dates';
import { useLocalName } from '@/lib/expertData';
import { useProblem, type Problem } from '@/lib/problemData';

/** One reported problem with the suggested expert type (spec 3.4, 3.5). */
export default function ProblemScreen() {
  const { t, i18n } = useTranslation();
  const name = useLocalName();
  const { problemId, sent } = useLocalSearchParams<{ problemId: string; sent?: string }>();
  const problem = useProblem(problemId);
  const p = problem.data;

  return (
    <Screen
      layout="page"
      belowHeader
      title={p ? `${name(p.category.names)} · ${name(p.crop.names)}` : ''}
      subtitle={p ? t('problem.reportedOn', { date: formatDate(p.createdAt, i18n.language) }) : undefined}
      footer={
        p ? (
          <BigButton
            icon="account-search"
            onPress={() => router.push({ pathname: '/farmer/experts', params: { problemId } })}
          >
            {t('experts.title')}
          </BigButton>
        ) : undefined
      }
    >
      <QueryState query={problem}>
        {p ? (
          <Columns
            aside={
              <>
                {sent ? (
                  <Text variant="titleMedium" style={styles.sent}>
                    {t('problem.saved')}
                  </Text>
                ) : null}
                <SuggestedType problem={p} />
              </>
            }
          >
            <View style={styles.photos}>
              {p.photoUrls.map((url, i) => (
                <Image
                  key={url}
                  source={{ uri: url }}
                  style={styles.photo}
                  resizeMode="cover"
                  accessibilityLabel={t('problem.photoNumber', { number: i + 1 })}
                />
              ))}
            </View>
            {p.answers.length || p.description ? (
              <Card mode="outlined">
                <Card.Content style={styles.details}>
                  {p.answers.map((a) => (
                    <View key={a.questionCode}>
                      <Text variant="bodyMedium" style={styles.muted}>
                        {name(a.question)}
                      </Text>
                      <Text variant="bodyLarge">{name(a.answer)}</Text>
                    </View>
                  ))}
                  {p.description ? (
                    <View>
                      <Text variant="bodyMedium" style={styles.muted}>
                        {t('problem.description')}
                      </Text>
                      <Text variant="bodyLarge">{p.description}</Text>
                    </View>
                  ) : null}
                </Card.Content>
              </Card>
            ) : null}
          </Columns>
        ) : null}
      </QueryState>
    </Screen>
  );
}

/** Always labelled as preliminary and not advice (spec 3.5). */
function SuggestedType({ problem }: { problem: Problem }) {
  const { t } = useTranslation();
  const name = useLocalName();
  const type = problem.suggestedType;
  return (
    <Card mode="outlined">
      <Card.Title
        title={t('problem.suggestedType')}
        subtitle={t('problem.preliminary')}
        titleVariant="titleMedium"
        left={(props) => <Avatar.Icon {...props} icon="account-search" />}
      />
      <Card.Content style={styles.details}>
        {type ? (
          <>
            <Text variant="headlineSmall">{name(type.suggested.names)}</Text>
            {type.alternatives.length ? (
              <Text variant="bodyMedium">
                {t('problem.alternatives', { names: type.alternatives.map((a) => name(a.names)).join(', ') })}
              </Text>
            ) : null}
          </>
        ) : (
          <Text variant="bodyLarge">{t('problem.noSuggestion')}</Text>
        )}
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  sent: { color: '#2E7D32' },
  details: { gap: 12 },
  muted: { color: '#4A5A4A' },
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  photo: {
    ...(Platform.OS === 'web' ? { width: 240, maxWidth: '100%' } : { flexBasis: '47%', flexGrow: 1 }),
    aspectRatio: 4 / 3,
    borderRadius: 8,
    backgroundColor: '#E0E0E0',
  },
});
