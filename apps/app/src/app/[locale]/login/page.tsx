'use client';

import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import { IS_PRODUCTION, routeLandingPage, usePageRouter } from '@mokjang/utils';
import ModalLayout from '@/components/organisms/layout/modal-layout';
import Login from '@/components/organisms/auth/login';

export default function LoginPage() {
  const { user, initialized } = useSelector((state: RootState) => state.user);
  const router = usePageRouter();

  useEffect(() => {
    if (user?.id) {
      router.replace('/main');
    } else if (IS_PRODUCTION && initialized) {
      routeLandingPage(window.location.pathname);
    }
  }, [initialized, user?.id, router]);

  // 로그인된 상태면 로그인 페이지는 표시하지 않음
  if (user?.id) return null;

  if (IS_PRODUCTION) return null;

  return (
    <ModalLayout>
      <Login />
    </ModalLayout>
  );
}
