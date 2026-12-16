import React from 'react';
import styled from 'styled-components';

import {
  CURSOR,
  GRAY,
  MEDIA_MIN_WIDTH,
  MEDIA_MAX_WIDTH,
  SIZE,
} from '@mokjang/constants';
import { Button, MainText, SvgIcon } from '@mokjang/components';

import { useScopedI18n } from '../../../../../../../locales/client';
import { MAIN_HEADER_ID } from '@/constants/layout/header';
import AttendanceInformation from '../../../../../organisms/attendance/information/attendance-information';
import WrappedPagePopup from '../../../../../atoms/common/popup/wrapped-page-popup';
import { getDateFromDateString, getDateStringFromDate } from '@mokjang/utils';
import { useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import { Svg } from '@mokjang/assets';
import { useIsMobile } from '@/hooks/window/window';

const HeaderContainer = styled.div`
  display: flex;
  flex-direction: column;

  @media (min-width: ${MEDIA_MIN_WIDTH.MOBILE}) {
    min-height: 72px;
    padding: 0;
    justify-content: center;
  }

  @media (min-width: ${MEDIA_MIN_WIDTH.DESKTOP}) {
    height: 120px;
    justify-content: space-between;
    padding: 0;
    border-bottom: 0.7px solid ${GRAY.LIGHT};
  }
`;

const HeaderTopContainer = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding: 20px 20px 0 20px;
  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    padding: 16px;
    gap: 12px;
    > button {
      min-height: 44px;
      height: auto;
      max-width: 50%;
    }
    > button span {
      white-space: normal;
    }
  }
`;

const HeaderBottomContainer = styled.div`
  display: none;

  @media (min-width: ${MEDIA_MIN_WIDTH.DESKTOP}) {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    padding: 0 20px;
  }
`;

const TitleContainer = styled.div`
  display: flex;
  flex-direction: row;
  align-content: center;
  gap: 10px;
  align-items: center;
  min-width: 0;
  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    gap: 4px;
    > span {
      font-size: 20px;
      white-space: normal;
    }
  }
`;

type MainAttendanceHeaderViewProps = {
  isSessionShown: boolean;
  onClickSessionClose: () => void;
  onClickSessionOpen: () => void;
  onClickGoBack: () => void;
};

const MainAttendanceHeaderView = ({
  isSessionShown,
  onClickSessionClose,
  onClickSessionOpen,
  onClickGoBack,
}: MainAttendanceHeaderViewProps) => {
  const t_header = useScopedI18n('header');
  const t_button = useScopedI18n('button');
  const t_title = useScopedI18n('title');
  const t_mobile = useScopedI18n('mobileAttendance');
  const isMobile = useIsMobile();

  const { targetWorshipSessionWorship, targetWorshipSession } = useSelector(
    (state: RootState) => state.targetWorshipSession
  );

  return (
    <>
      <HeaderContainer>
        <HeaderTopContainer>
          <TitleContainer>
            <SvgIcon
              svg={Svg.ChevronLeft}
              onClick={onClickGoBack}
              width={2}
              size={26}
              cursor={CURSOR.POINTER}
            />
            <MainText size={SIZE.EXTRA_LARGE} fontSize={24}>
              {t_header(MAIN_HEADER_ID.ATTENDANCE)}
            </MainText>
          </TitleContainer>
          <Button
            text={t_button('addWorshipSession')}
            onClick={onClickSessionOpen}
            width={'auto'}
            fontWeight={500}
            fontSize={16}
            height={35}
          />
        </HeaderTopContainer>
        <HeaderBottomContainer></HeaderBottomContainer>
      </HeaderContainer>

      {/* 회차 상세정보 팝업*/}
      <WrappedPagePopup
        isShow={isSessionShown}
        onClickClose={onClickSessionClose}
        headerTitle={
          isMobile
            ? t_mobile('title')
            : `${targetWorshipSessionWorship.title} ${t_title('attendanceInformation')} (${getDateStringFromDate(getDateFromDateString(targetWorshipSession.sessionDate))})`
        }
        rightButtonShown={false}
        stageTwoTop={40}
      >
        {(scrollRef) => <AttendanceInformation scrollRef={scrollRef} />}
      </WrappedPagePopup>
    </>
  );
};

export default MainAttendanceHeaderView;
