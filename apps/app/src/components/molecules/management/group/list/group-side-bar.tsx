import { BorderInput, Button, MainText } from '@mokjang/components';
import { BLACK, BLANK, DESTRUCTIVE, GRAY, WHITE } from '@mokjang/constants';
import GroupList from './group-list';
import React, { ChangeEvent, useEffect, useState } from 'react';
import styled from 'styled-components';
import { useI18n, useScopedI18n } from '../../../../../../locales/client';
import { Group } from '@mokjang/models';
import { getFormattedTitle, getIsWellFormedTitle } from '@mokjang/utils';
import { fetchGroups } from '../../../../../redux/reducers/church-reducer';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../../../../redux/store';
import { GroupsApi } from '../../../../../api/management/group/groups.api';
import {
  setIsToastShown,
  setToastBackgroundColor,
  setToastText,
} from '../../../../../redux/reducers/toast-popup-reducer';
import useWindowSize from '@/hooks/window/window';

const GroupListContainer = styled.div`
  display: flex;
  flex-direction: column;
  padding: 20px;
  gap: 20px;
  border-right: 1px solid ${GRAY.LIGHT};
  width: 300px;
  flex-shrink: 0;
  background-color: ${WHITE};
`;

const AddContainer = styled.div`
  display: flex;
  gap: 5px;
`;

type GroupSideBarProps = {
  selectedGroup: Group;
  onClickGroup: (group: Group) => void;
};

const GroupSideBar = ({ selectedGroup, onClickGroup }: GroupSideBarProps) => {
  const { height } = useWindowSize();
  const t = useI18n();
  const t_popup = useScopedI18n('popup');
  const dispatch = useDispatch<AppDispatch>();
  const groupsApi = new GroupsApi(false);
  const { churchId, hasGroupsError } = useSelector(
    (state: RootState) => state.church
  );

  // 새로 추가할 그룹명
  const [newGroupName, setNewGroupName] = useState<string>(BLANK);

  const [thrownError, setThrownError] = useState<Error | null>(null);
  // 렌더링 시점(컴포넌트 return)에서 조건부로 에러 발생
  if (thrownError) {
    throw thrownError;
  }

  const onChangeNewGroupName = (event: ChangeEvent<HTMLInputElement>) => {
    setNewGroupName(getFormattedTitle(event.target.value));
  };

  const onClickSaveNewGroup = async () => {
    if (!getIsWellFormedTitle(newGroupName)) return;

    try {
      await groupsApi.createGroup({ churchId }, { name: newGroupName });
      await dispatch(fetchGroups());
      setNewGroupName(BLANK);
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
        onClickSaveNewGroup();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [newGroupName]);

  return (
    <GroupListContainer>
      {/* 타이틀 */}
      <MainText fontSize={18} fontWeight={600}>
        {t('groupList')}
      </MainText>
      {/* 새 그룹 추가 창*/}
      <AddContainer>
        <BorderInput
          value={newGroupName}
          onChange={onChangeNewGroupName}
          borderColor={GRAY.SEMI_LIGHT}
          height={30}
        />
        <Button
          width={50}
          text={t('button.add')}
          onClick={onClickSaveNewGroup}
          borderColor={GRAY.SEMI_LIGHT}
          backgroundColor={
            getIsWellFormedTitle(newGroupName) ? WHITE : GRAY.SEMI_LIGHT
          }
          color={getIsWellFormedTitle(newGroupName) ? GRAY.DARK : WHITE}
          height={30}
          disabled={!getIsWellFormedTitle(newGroupName)}
        />
      </AddContainer>
      {hasGroupsError && (
        <div role="alert">
          <p>{t('managementList.error')}</p>
          <Button
            text={t('fallback.retry')}
            onClick={() => dispatch(fetchGroups())}
            width={'auto'}
            height={30}
          />
        </div>
      )}
      {/* 그룹 목록 */}
      <GroupList
        selectedGroupId={selectedGroup.id}
        onClickGroup={onClickGroup}
        height={height - 320}
      />
    </GroupListContainer>
  );
};

export default GroupSideBar;
