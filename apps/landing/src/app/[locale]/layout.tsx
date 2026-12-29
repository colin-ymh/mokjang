import KakaoBrowserGate from './kakao-browser-gate';
import TranslateProvider from './provider';

export default function LocaleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <TranslateProvider>
      <KakaoBrowserGate>{children}</KakaoBrowserGate>
    </TranslateProvider>
  );
}
