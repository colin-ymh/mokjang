'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import styled from 'styled-components';

import { Button } from '@mokjang/components';
import { useScopedI18n } from '../../../locales/client';

const BrowserPrompt = styled.main`
  display: grid;
  justify-items: center;
  gap: 16px;
  padding: 64px 20px;
  text-align: center;
`;

export const isMobileKakaoBrowser = (userAgent: string) =>
  /KAKAOTALK/i.test(userAgent) && /Android|iPhone|iPad|iPod/i.test(userAgent);

export default function KakaoBrowserGate({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const t = useScopedI18n('kakaoBrowser');
  const [externalUrl, setExternalUrl] = useState<string>();
  const attempted = useRef(false);

  useEffect(() => {
    if (!isMobileKakaoBrowser(navigator.userAgent)) return;

    const url = new URL(window.location.href);
    const [, locale, page] = url.pathname.split('/');
    if (page === 'register') {
      // 가입용 쿠키는 브라우저 간 공유되지 않으므로 로그인부터 시작한다.
      url.pathname = `/${locale}/login`;
      url.search = '';
      url.hash = '';
    }

    const target = `kakaotalk://web/openExternal?url=${encodeURIComponent(url.href)}`;
    setExternalUrl(target);

    if (!attempted.current) {
      attempted.current = true;
      window.location.assign(target);
    }
  }, [pathname]);

  if (!externalUrl) return children;

  return (
    <BrowserPrompt>
      <h1>{t('title')}</h1>
      <p>{t('description')}</p>
      <Button
        text={t('open')}
        onClick={() => window.location.assign(externalUrl)}
      />
      <p>{t('menu')}</p>
    </BrowserPrompt>
  );
}
