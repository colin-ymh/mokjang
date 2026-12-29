'use client';

import { usePathname } from 'next/navigation';
import styled from 'styled-components';
import { Button } from '@mokjang/components';
import en from '../../locales/en';
import ko from '../../locales/ko';

const ErrorPanel = styled.section`
  display: grid;
  justify-items: center;
  gap: 16px;
  padding: 40px 20px;
  text-align: center;
`;

export default function ErrorFallback({ reset }: { reset: () => void }) {
  const pathname = usePathname();
  const messages = pathname?.split('/')[1] === 'en' ? en : ko;

  return (
    <ErrorPanel aria-labelledby="error-title">
      <h2 id="error-title">{messages['fallback.title']}</h2>
      <p role="alert">{messages['fallback.description']}</p>
      <Button text={messages['fallback.retry']} onClick={reset} />
    </ErrorPanel>
  );
}
