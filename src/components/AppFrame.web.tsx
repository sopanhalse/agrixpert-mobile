import { createElement, type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { Link, usePathname, type Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button, Icon, IconButton, Text } from 'react-native-paper';
import { SUPPORTED_LANGUAGES } from '@/i18n/resources';
import { useMyExpert } from '@/lib/expertData';
import { useSession } from '@/lib/session';
import { useChangeLanguage } from '@/lib/useChangeLanguage';
import { useLogout } from '@/lib/useLogout';
import { useMe } from '@/lib/useMe';
import { NARROW, web } from '@/webTheme';

/** The website's frame: a top bar with the menu, language and log out, above every page. */
export function AppFrame({ children }: { children: ReactNode }) {
  return (
    <View style={styles.frame}>
      <TopBar />
      <View style={styles.content}>{children}</View>
    </View>
  );
}

function TopBar() {
  const { t, i18n } = useTranslation();
  const narrow = useWindowDimensions().width < NARROW;
  const pathname = usePathname();
  const signedIn = useSession((s) => !!s.accessToken);
  const me = useMe();
  const user = signedIn ? me.data : undefined;
  const isExpert = user?.role === 'EXPERT';
  const expert = useMyExpert(isExpert);
  const changeLanguage = useChangeLanguage();
  const logout = useLogout();

  const onExperts = /^\/farmer\/(experts?|ranking)(\/|$)/.test(pathname);
  // The menu appears once registration is done: before that there is only one page to be on.
  const links: { href: Href; label: string; active: boolean }[] =
    isExpert && expert.data?.profile
      ? [
          { href: '/expert', label: t('web.home'), active: pathname === '/expert' },
          { href: '/expert/profile', label: t('expertHome.profile'), active: pathname === '/expert/profile' },
          { href: '/expert/documents', label: t('expertHome.documents'), active: pathname === '/expert/documents' },
        ]
      : user?.role === 'FARMER' && user.registrationComplete
        ? [
            { href: '/farmer', label: t('farms.title'), active: pathname.startsWith('/farmer') && !onExperts },
            { href: '/farmer/experts', label: t('experts.title'), active: onExperts },
          ]
        : [];
  const name = isExpert ? expert.data?.profile?.name : user?.farmerProfile?.name;

  const menu = links.length ? (
    <View style={[styles.menu, narrow && styles.menuNarrow]} role="navigation">
      {links.map((l) => (
        <Link key={l.label} href={l.href} style={[styles.link, l.active && styles.linkActive]}>
          {l.label}
        </Link>
      ))}
    </View>
  ) : null;

  return (
    <View role="banner" style={styles.bar}>
      <View style={styles.barInner}>
        <Link href="/" aria-label={t('common.appName')}>
          <View style={styles.brand}>
            <View style={styles.mark}>
              <Icon source="sprout" size={20} color="#FFFFFF" />
            </View>
            <Text style={styles.brandName}>{t('common.appName')}</Text>
          </View>
        </Link>
        {narrow ? null : menu}
        <View style={styles.spacer} />
        {createElement(
          'select',
          {
            'aria-label': t('common.changeLanguage'),
            value: i18n.language,
            onChange: (e: { target: { value: string } }) => changeLanguage(e.target.value),
            style: selectStyle,
          },
          SUPPORTED_LANGUAGES.map((l) => createElement('option', { key: l.code, value: l.code }, l.nativeName)),
        )}
        {name && !narrow ? (
          <Text variant="bodyMedium" numberOfLines={1} style={styles.name}>
            {name}
          </Text>
        ) : null}
        {signedIn && narrow ? (
          <IconButton icon="logout" iconColor={web.green} accessibilityLabel={t('common.logout')} onPress={logout} />
        ) : null}
        {signedIn && !narrow ? (
          <Button compact icon="logout" onPress={logout}>
            {t('common.logout')}
          </Button>
        ) : null}
      </View>
      {narrow ? menu : null}
    </View>
  );
}

const selectStyle = {
  height: 38,
  padding: '0 10px',
  borderRadius: 8,
  border: `1px solid ${web.line}`,
  background: '#FFFFFF',
  color: web.ink,
  font: 'inherit',
  fontFamily: 'system-ui, sans-serif',
  fontSize: 15,
  cursor: 'pointer',
};

const styles = StyleSheet.create({
  frame: { flex: 1, backgroundColor: web.ground },
  content: { flex: 1 },
  bar: { backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: web.line, paddingHorizontal: 24, zIndex: 1 },
  barInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    minHeight: 64,
    width: '100%',
    maxWidth: web.maxWidth,
    alignSelf: 'center',
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: { width: 34, height: 34, borderRadius: 9, backgroundColor: web.green, alignItems: 'center', justifyContent: 'center' },
  brandName: { fontSize: 19, fontWeight: '700', color: web.ink },
  spacer: { flex: 1 },
  menu: { flexDirection: 'row', gap: 4, marginLeft: 16, alignSelf: 'stretch' },
  menuNarrow: { marginLeft: -12, minHeight: 44, flexWrap: 'wrap' },
  link: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    alignSelf: 'center',
    fontFamily: 'system-ui, sans-serif',
    fontSize: 15,
    fontWeight: '500',
    color: web.muted,
    borderRadius: 8,
  },
  linkActive: { color: web.green, backgroundColor: '#E8F3E8' },
  name: { color: web.muted, maxWidth: 180 },
});
