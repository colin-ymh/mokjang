import { ChangeEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { AUTH, AuthApi } from '../../../api/auth/auth.api';
import LoginListView from './login-list.view';
import { getFormattedName, getFormattedPhone } from '@mokjang/utils';
import { useI18n } from '../../../../locales/client';

const LoginList = () => {
  const nextRouter = useRouter();
  const authApi = new AuthApi(false);
  const t = useI18n();
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [name, setName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');

  const onChangeName = (event: ChangeEvent<HTMLInputElement>) => {
    const newName = getFormattedName(event.target.value);
    setName(newName);
  };

  const onChangePhone = (event: ChangeEvent<HTMLInputElement>) => {
    const newPhone = getFormattedPhone(event.target.value);
    setPhone(newPhone);
  };

  const onClickItem = async (provider?: AUTH) => {
    // 외부 로그인 (OAuth)
    if (provider) {
      nextRouter.replace(authApi.getOAuth({ provider }));
      return;
    }

    // 테스트용 로그인
    if (isLoading || !name.trim() || !phone.trim()) return;
    setIsLoading(true);
    setErrorMessage('');
    try {
      await authApi.getTestAuth({ provider: name, providerId: phone });
      window.location.href = '/login';
    } catch {
      setErrorMessage(t('error.loginFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing) {
        return;
      }

      if (e.key === 'Enter') {
        onClickItem();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [name, phone, isLoading]);

  const props = {
    errorMessage,
    isLoading,
    name,
    phone,
    onChangeName,
    onChangePhone,
    onClickItem,
  };

  return (
    <>
      <LoginListView {...props} />
    </>
  );
};

export default LoginList;
