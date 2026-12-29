'use client';

import { useEffect, useState } from 'react';

import { useParams, useRouter } from 'next/navigation';
import { isMobileKakaoBrowser } from '../kakao-browser-gate';
import PageLayout from '@/components/organisms/layout/page-layout';
import Register from '@/components/organisms/register/register';
import { AuthApi } from '@/api/auth/auth.api';
import { CustomError } from '@/api/error/error';
import ErrorFallback from '../../error';

export default function RegisterPage() {
  const router = useRouter();
  const { locale } = useParams<{ locale: string }>();

  const [isTemporal, setIsTemporal] = useState<boolean>(false);

  const [hasLoadError, setHasLoadError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    if (isMobileKakaoBrowser(navigator.userAgent)) return;

    let active = true;
    const authApi = new AuthApi(false);

    authApi
      .getIsTemporalToken()
      .then(({ data }) => {
        if (!active) return;
        if (data === true) {
          setIsTemporal(true);
        } else if (data === false) {
          router.replace(`/${locale}`);
        } else {
          setHasLoadError(true);
        }
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (
          error instanceof CustomError &&
          [401, 403].includes(error.statusCode)
        ) {
          router.replace(`/${locale}`);
        } else {
          setHasLoadError(true);
        }
      });

    return () => {
      active = false;
    };
  }, [loadAttempt, locale, router]);

  if (hasLoadError) {
    return (
      <PageLayout>
        <ErrorFallback
          reset={() => {
            setHasLoadError(false);
            setLoadAttempt((attempt) => attempt + 1);
          }}
        />
      </PageLayout>
    );
  }

  if (!isTemporal) {
    return <div></div>;
  }

  return (
    <PageLayout>
      <Register />
    </PageLayout>
  );
}
