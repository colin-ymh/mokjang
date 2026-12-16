import React from 'react';
import styled from 'styled-components';

import {
  DIRECTION,
  GRAY,
  MAIN,
  MEDIA_MIN_WIDTH,
  SIZE,
  WHITE,
} from '@mokjang/constants';
import { Button, CustomPopup, MainText, SvgIcon } from '@mokjang/components';

import { useScopedI18n } from '../../../../../../../locales/client';
import SlidePopup from '../../../../../atoms/common/popup/slide-popup';
import { MAIN_HEADER_ID } from '@/constants/layout/header';
import GroupFilter from '../../../../member/setting/group-filter';
import AddMember from '../../../../../organisms/member/add/add-member';

import { Svg } from '@mokjang/assets';
import { getIsWellFormedName, getIsWellFormedPhone } from '@mokjang/utils';
import { useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import { useIsMobile } from '@/hooks/window/window';

const HeaderContainer = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: flex-start;

  @media (min-width: ${MEDIA_MIN_WIDTH.MOBILE}) {
    min-height: 80px;
    height: auto;
    flex-shrink: 0;
    justify-content: center;
  }

  @media (min-width: ${MEDIA_MIN_WIDTH.DESKTOP}) {
    height: 80px;
    padding: 0;
    justify-content: space-between;
    //border-bottom: 0.7px solid ${GRAY.SEMI_LIGHT};
  }
`;

const HeaderTopContainer = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
`;

const DesktopTitle = styled.div`
  display: none;

  @media (min-width: ${MEDIA_MIN_WIDTH.DESKTOP}) {
    display: flex;
  }
`;

const MobileTitle = styled.div`
  display: flex;

  @media (min-width: ${MEDIA_MIN_WIDTH.DESKTOP}) {
    display: none;
  }
`;

const GroupButton = styled.div`
  display: flex;
  background-color: transparent;
`;

// const HeaderBottomContainer = styled.div`
//   display: none;
//
//   @media (min-width: ${MEDIA_MIN_WIDTH.DESKTOP}) {
//     display: flex;
//     flex-direction: row;
//     justify-content: space-between;
//     align-items: center;
//   }
// `;

const DesktopRegister = styled.div`
  display: none;

  @media (min-width: ${MEDIA_MIN_WIDTH.DESKTOP}) {
    display: flex;
  }
`;

const MobileRegister = styled.div`
  display: flex;
  @media (min-width: ${MEDIA_MIN_WIDTH.DESKTOP}) {
    display: none;
  }
`;

const PlusIcon = styled(Svg.Plus)`
  width: 18px;
  height: 18px;
  stroke: ${WHITE};
  stroke-width: 2px;
`;

type MainMemberHeaderViewProps = {
  isSaving: boolean;
  isModalOpened: boolean;
  isRegisterShown: boolean;
  onClickClose: () => void;
  onClickRegisterMemberButton: () => void;
  onClickHeaderBar: (id: string) => void;
  onClickGroupButton: () => void;
  onDismissModal: () => void;
  selectedGroupName: string;
  onClickNewGroup: (groupId: string | null) => void;
  onChangeProfileImage: (image: File | null | undefined) => void;
  onClickSave: () => void;
};

const MainMemberHeaderView = ({
  isSaving,
  isModalOpened,
  isRegisterShown,
  onClickClose,
  onClickRegisterMemberButton,
  onClickGroupButton,
  onDismissModal,
  selectedGroupName,
  onClickNewGroup,
  onChangeProfileImage,
  onClickSave,
}: MainMemberHeaderViewProps) => {
  const { targetMember } = useSelector(
    (state: RootState) => state.targetMember
  );

  const t_button = useScopedI18n('button');
  const t_header = useScopedI18n('header');
  const t_description = useScopedI18n('description');
  const t_title = useScopedI18n('title');

  const isMobile = useIsMobile();

  return (
    <HeaderContainer>
      <HeaderTopContainer>
        <DesktopTitle>
          <MainText size={SIZE.EXTRA_LARGE} fontSize={24}>
            {t_header(MAIN_HEADER_ID.MEMBER)}
          </MainText>
        </DesktopTitle>
        <MobileTitle>
          <MainText size={SIZE.EXTRA_LARGE} fontSize={26}>
            {t_header(MAIN_HEADER_ID.MEMBER)}
          </MainText>
        </MobileTitle>
        <Button
          text={t_button('addMember')}
          onClick={onClickRegisterMemberButton}
          width={'auto'}
          fontWeight={500}
          fontSize={16}
          height={isMobile ? 48 : 35}
          borderRadius={isMobile ? 10 : 5}
          icon={<SvgIcon svg={Svg.Plus} color={WHITE} width={2} size={20} />}
          backgroundColor={MAIN.DEFAULT}
          color={WHITE}
        />
      </HeaderTopContainer>
      {/* 그룹 필터링 팝업 */}
      <SlidePopup
        isShow={isModalOpened}
        direction={DIRECTION.BOTTOM}
        onClickClose={onDismissModal}
      >
        <GroupFilter isDefaultOpen onChange={onClickNewGroup} />
      </SlidePopup>
      {/* 데스크톱 교인 추가 */}
      {!isMobile && (
        <DesktopRegister>
          <CustomPopup
            width={35}
            height={80}
            isPercentage={true}
            // width={700}
            // height={1000}
            isShow={isRegisterShown}
            onClickClose={onClickClose}
            onClickCancel={onClickClose}
            onClickDone={onClickSave}
            headerTitle={t_title('memberRegister')}
            headerDescription={t_description('memberRegisterHeader')}
            doneDisabled={
              isSaving ||
              !getIsWellFormedName(targetMember.name) ||
              !getIsWellFormedPhone(targetMember.mobilePhone)
            }
            cancelText={t_button('cancel')}
            doneText={t_button('save')}
          >
            <AddMember onChangeProfileImage={onChangeProfileImage} />
          </CustomPopup>
        </DesktopRegister>
      )}
      {/* 모바일 교인 추가*/}
      {isMobile && isRegisterShown && (
        <MobileRegister>
          <SlidePopup
            isShow={isRegisterShown}
            onClickClose={onClickClose}
            onClickCancel={onClickClose}
            onClickDone={onClickSave}
            headerTitle={t_title('memberRegister')}
            cancelText={t_button('cancel')}
            doneText={t_button('save')}
            doneDisabled={
              isSaving ||
              !getIsWellFormedName(targetMember.name) ||
              !getIsWellFormedPhone(targetMember.mobilePhone)
            }
          >
            <AddMember onChangeProfileImage={onChangeProfileImage} />
          </SlidePopup>
        </MobileRegister>
      )}
    </HeaderContainer>
  );
};

export default MainMemberHeaderView;
