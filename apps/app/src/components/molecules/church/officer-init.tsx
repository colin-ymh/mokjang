import {
  BorderInput,
  Button,
  MainText,
} from '../../../../../../packages/components/src';
import {
  BLACK,
  BLANK,
  DESTRUCTIVE,
  GRAY,
  WHITE,
} from '../../../../../../packages/constants/src';
import React, { ChangeEvent, useEffect, useState } from 'react';
import styled from 'styled-components';
import { getIsWellFormedTitle } from '../../../../../../packages/utils/src';
import { useDispatch, useSelector } from 'react-redux';
import { useI18n, useScopedI18n } from '../../../../locales/client';
import { AppDispatch, RootState } from '@/redux/store';
import { getFormattedTitle } from '@mokjang/utils';
import { fetchOfficers } from '@/redux/reducers/church-reducer';
import {
  setIsToastShown,
  setToastBackgroundColor,
  setToastText,
} from '@/redux/reducers/toast-popup-reducer';
import { Officer } from '@mokjang/models';
import { OfficersApi } from '@/api/management/officer/officers.api';
import OfficerList from '@/components/molecules/management/officer/list/officer-list';

const OfficerListContainer = styled.div`
  display: flex;
  flex-direction: column;
  padding: clamp(12px, 4vw, 30px);
  gap: 24px;
  width: 100%;
  min-width: 0;
  box-sizing: border-box;

  ${MainText} {
    white-space: normal;
    overflow-wrap: anywhere;
  }
  flex-shrink: 0;
`;

const AddContainer = styled.div`
  display: flex;
  gap: 5px;
`;

const HeaderContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 5px;
`;
type OfficerSideBarProps = {};

const OfficerSideBar = ({}: OfficerSideBarProps) => {
  const t = useI18n();
  const t_popup = useScopedI18n('popup');
  const t_init = useScopedI18n('register.churchInit');

  const dispatch = useDispatch<AppDispatch>();
  const officersApi = new OfficersApi(false);
  const { churchId } = useSelector((state: RootState) => state.church);

  // 새로 추가할 그룹명
  const [newOfficerName, setNewOfficerName] = useState<string>(BLANK);

  const [thrownError, setThrownError] = useState<Error | null>(null);
  // 렌더링 시점(컴포넌트 return)에서 조건부로 에러 발생
  if (thrownError) {
    throw thrownError;
  }

  const onChangeNewOfficerName = (event: ChangeEvent<HTMLInputElement>) => {
    setNewOfficerName(getFormattedTitle(event.target.value));
  };

  const onClickSaveNewOfficer = async () => {
    if (!getIsWellFormedTitle(newOfficerName)) return;

    try {
      await officersApi.createOfficer({ churchId }, { name: newOfficerName });
      await dispatch(fetchOfficers());
      setNewOfficerName(BLANK);
      dispatch(setToastText(t_popup('saveComplete')));
      dispatch(setIsToastShown(true));
      dispatch(setToastBackgroundColor(BLACK));
    } catch (error) {
      if (error instanceof Error) {
        dispatch(setToastText(error.message));
        dispatch(setToastBackgroundColor(DESTRUCTIVE.DEFAULT));
        dispatch(setIsToastShown(true));
      } else {
        setThrownError(new Error(String(error)));
      }
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing) return;

      if (e.key === 'Enter') {
        onClickSaveNewOfficer();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [newOfficerName]);

  return (
    <OfficerListContainer>
      {/* 타이틀 */}
      <HeaderContainer>
        <MainText fontSize={24} fontWeight={700}>
          {t_init('officer.title')}
        </MainText>
        <MainText fontSize={16} fontWeight={400} color={GRAY.DARK}>
          {t_init('officer.description')}
        </MainText>
      </HeaderContainer>
      {/* 새 그룹 추가 창*/}
      <AddContainer>
        <BorderInput
          value={newOfficerName}
          onChange={onChangeNewOfficerName}
          borderColor={GRAY.SEMI_LIGHT}
        />
        <Button
          width={80}
          text={t('button.add')}
          onClick={onClickSaveNewOfficer}
          borderColor={GRAY.SEMI_LIGHT}
          backgroundColor={WHITE}
          color={GRAY.DARK}
        />
      </AddContainer>
      {/* 그룹 목록 */}
      <OfficerList
        selectedOfficerId={BLANK}
        onClickOfficer={(o: Officer) => {}}
        height={500}
      />
    </OfficerListContainer>
  );
};

export default OfficerSideBar;
