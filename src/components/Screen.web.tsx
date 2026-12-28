import { useCallback, type ReactNode } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button, Text } from 'react-native-paper';
import { FieldScene } from '@/components/FieldScene.web';
import { NARROW, web } from '@/webTheme';
import type { ScreenProps } from './Screen';

/** Website version of Screen. `layout` picks a wide page, a form in a panel, or the login page. */
export function Screen({ title, subtitle, children, footer, belowHeader, layout = 'form' }: ScreenProps) {
  const { t } = useTranslation();
  const narrow = useWindowDimensions().width < NARROW;

  useFocusEffect(
    useCallback(() => {
      const setTitle = () => {
        document.title = title ? `${title} · AgriXpert` : 'AgriXpert';
      };
      setTitle();
      // When going back, the router puts the previous page's title back a moment later.
      const timer = setTimeout(setTitle, 300);
      return () => clearTimeout(timer);
    }, [title]),
  );

  const heading = (
    <View style={styles.heading}>
      <Text role="heading" aria-level={1} style={[styles.title, narrow && styles.titleNarrow]}>
        {title}
      </Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );

  if (layout === 'auth') {
    return (
      <View style={styles.split}>
        {narrow ? null : (
          <View style={styles.scene}>
            <FieldScene />
            <View style={styles.sceneText}>
              <Text style={styles.sceneTitle}>{t('web.heroTitle')}</Text>
              <Text style={styles.sceneBody}>{t('web.heroBody')}</Text>
            </View>
          </View>
        )}
        <ScrollView style={styles.flex} contentContainerStyle={styles.authScroll} keyboardShouldPersistTaps="handled">
          <View style={styles.auth}>
            {heading}
            {children}
            {footer ? <View style={styles.authFooter}>{footer}</View> : null}
          </View>
        </ScrollView>
      </View>
    );
  }

  const back = belowHeader ? (
    <Button
      compact
      icon="arrow-left"
      style={styles.back}
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
    >
      {t('web.back')}
    </Button>
  ) : null;

  return (
    <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      {layout === 'page' ? (
        <View style={styles.page}>
          {back}
          <View style={styles.titleRow}>
            {heading}
            {footer ? <View style={styles.actions}>{footer}</View> : null}
          </View>
          {children}
        </View>
      ) : (
        <View style={styles.form}>
          {back}
          {heading}
          <View style={styles.panel}>
            {children}
            {footer ? <View style={styles.formFooter}>{footer}</View> : null}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  heading: { gap: 6, flexShrink: 1 },
  title: { fontSize: 32, lineHeight: 42, fontWeight: '700', color: web.ink },
  titleNarrow: { fontSize: 26, lineHeight: 36 },
  subtitle: { fontSize: 16, lineHeight: 24, color: web.muted },

  scroll: { flexGrow: 1, backgroundColor: web.ground, paddingHorizontal: 24, paddingTop: 32, paddingBottom: 64 },
  page: { width: '100%', maxWidth: web.maxWidth, alignSelf: 'center', gap: 20 },
  titleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    marginBottom: 4,
  },
  actions: { flexDirection: 'row', gap: 8 },
  back: { alignSelf: 'flex-start', marginLeft: -8, marginBottom: -8 },

  form: { width: '100%', maxWidth: 800, alignSelf: 'center', gap: 20 },
  panel: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: web.line, borderRadius: 12, padding: 24, gap: 20 },
  formFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: web.line,
    paddingTop: 20,
  },

  split: { flex: 1, flexDirection: 'row', backgroundColor: '#FFFFFF' },
  scene: { flex: 1, overflow: 'hidden', backgroundColor: '#123D2C' },
  sceneText: { padding: 56, gap: 14, maxWidth: 560 },
  sceneTitle: { color: '#FFFFFF', fontSize: 42, lineHeight: 54, fontWeight: '700' },
  sceneBody: { color: '#DDEBDD', fontSize: 18, lineHeight: 28 },
  authScroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  auth: { width: '100%', maxWidth: 420, alignSelf: 'center', gap: 16 },
  authFooter: { gap: 8, marginTop: 4 },
});
