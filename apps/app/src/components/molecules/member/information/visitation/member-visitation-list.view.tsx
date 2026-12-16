import styled from 'styled-components';
import { Button, SvgIcon } from '@mokjang/components';
import {
  GRAY,
  MAIN,
  MEDIA_MAX_WIDTH,
  TASK_STATUS,
  WHITE,
} from '@mokjang/constants';

import { useI18n, useScopedI18n } from '../../../../../../locales/client';
import { Svg } from '@mokjang/assets';
import React, { RefObject } from 'react';
import useWindowSize from '../../../../../hooks/window/window';
import { Visitation } from '@mokjang/models';
import AddVisitation from '../../../../organisms/visitation/add/add-visitation';
import MemberVisitationItem from '../../../../atoms/member/information/visitation/member-visitation-item';
import ConfirmPopup from '../../../../atoms/common/popup/error-popup';
import VisitationInformation from '../../../../organisms/visitation/information/visitation-information';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../../redux/store';
import ScrollSlidePopup from '@/components/atoms/common/popup/scroll-slide-popup';
import EmptyList from '@/components/atoms/common/image/empty-list';
import { useIsMobile } from '@/hooks/window/window';
import {
  MobileButton,
  MobileHint,
  MobileMessage,
  MobileRecord,
} from '../../../common/mobile-domain.styles';
import { getDateFromDateString, getDateStringFromDate } from '@mokjang/utils';

const ListContainer = styled.div<{ height: number }>`
  display: flex;
  flex-direction: column;
  padding: 20px 20px 0 20px;
  gap: 10px;
  height: ${({ height }) => height}px;
  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    height: auto;
    min-width: 0;
  }
`;
const VisitationListHeader = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: space-between;
`;

const VisitationList = styled.div<{ height: number }>`
  display: flex;
  gap: 10px;
  flex-direction: column;
  height: ${({ height }) => height}px;
  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    height: auto;
    min-width: 0;
  }
  overflow-y: auto;
  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    overflow: visible;
  }
  padding-bottom: 30px;
`;

type FamilyInformationListViewProps = {
  scrollRef: RefObject<HTMLDivElement>;
  isLoading: boolean;
  loadError: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  isModalShown: boolean;
  isInformationShown: boolean;
  isSaveEnabled: boolean;
  isPopupShown: boolean;
  isPopup?: boolean;
  visitations: Visitation[];
  onClickConfirmOpen: () => void;
  onClickConfirmClose: () => void;
  onClickOpenModal: (visitation?: Visitation) => void;
  onClickCloseModal: () => void;
  onClickAddDone: () => void;
  onClickVisitation: (visitation: Visitation) => void;
  onCloseVisitation: () => void;
  onClickDelete: () => void;
  onScroll: (e: React.UIEvent<HTMLDivElement>) => void;
  onChangeStatus: (status: TASK_STATUS) => void;
};

const MemberVisitationListView = ({
  scrollRef,
  isLoading,
  loadError,
  hasMore,
  onLoadMore,
  isModalShown,
  isInformationShown,
  isSaveEnabled,
  isPopupShown,
  visitations,
  isPopup,
  onClickConfirmOpen,
  onClickConfirmClose,
  onClickOpenModal,
  onClickCloseModal,
  onClickAddDone,
  onClickVisitation,
  onCloseVisitation,
  onClickDelete,
  onScroll,
  onChangeStatus,
}: FamilyInformationListViewProps) => {
  const { height } = useWindowSize();
  const isMobile = useIsMobile();
  const t = useI18n();
  const m = useScopedI18n('mobileVisits');

  const t_popup = useScopedI18n('popup');
  const t_button = useScopedI18n('button');
  const t_header = useScopedI18n('header');
  const t_title = useScopedI18n('title');

  const { targetVisitation } = useSelector(
    (state: RootState) => state.targetVisitation
  );

  return (
    <>
      <ListContainer height={height - 300}>
        {/* 심방 목록 헤더 */}
        <VisitationListHeader>
          <h2>{t_header('visitation')}</h2>
          {/* 가족 추가 버튼*/}
          <Button
            width={'auto'}
            text={t_button('addVisitation')}
            onClick={() => onClickOpenModal()}
            icon={
              <SvgIcon
                svg={Svg.Plus}
                color={MAIN.DEFAULT}
                width={2}
                size={18}
              />
            }
            height={isMobile ? 48 : 30}
            backgroundColor={WHITE}
            color={MAIN.DEFAULT}
          />
        </VisitationListHeader>
        <VisitationList
          ref={scrollRef}
          onScroll={onScroll}
          height={height - 360}
        >
          {visitations.length > 0 ? (
            visitations.map((visitation) => {
              return isMobile ? (
                <MobileRecord
                  type="button"
                  key={visitation.id}
                  onClick={() => onClickVisitation(visitation)}
                >
                  <div>
                    <strong>{visitation.title}</strong>
                    <small>
                      {getDateStringFromDate(
                        getDateFromDateString(visitation.startDate)
                      )}{' '}
                      · {visitation.inCharge?.name}
                    </small>
                    <span>{t(visitation.status)}</span>
                  </div>
                  <span aria-hidden="true">›</span>
                </MobileRecord>
              ) : (
                <MemberVisitationItem
                  key={visitation.id}
                  visitation={visitation}
                  onClickVisitation={onClickVisitation}
                />
              );
            })
          ) : isMobile ? (
            <MobileHint>{isLoading ? m('loading') : m('noVisits')}</MobileHint>
          ) : (
            <EmptyList size={50} />
          )}
          {isMobile && loadError && (
            <MobileMessage role="alert" $error>
              {m('loadFailed')}
              <MobileButton type="button" onClick={onLoadMore}>
                {m('retry')}
              </MobileButton>
            </MobileMessage>
          )}
          {isMobile && hasMore && !loadError && (
            <MobileButton
              type="button"
              disabled={isLoading}
              onClick={onLoadMore}
            >
              {m('loadMore')}
            </MobileButton>
          )}
        </VisitationList>
      </ListContainer>

      {/* 심방 상세정보 팝업*/}
      <ScrollSlidePopup
        isShow={isInformationShown}
        onClickClose={onCloseVisitation}
        headerTitle={targetVisitation?.title}
        doneText={t_button('edit')}
        cancelText={t_button('delete')}
        onClickDone={() => onClickOpenModal(targetVisitation)}
        onClickCancel={onClickConfirmOpen}
        stageTwoTop={40}
        inCharge={targetVisitation.inCharge}
        startDate={targetVisitation.startDate}
        endDate={targetVisitation.endDate}
        status={targetVisitation.status}
        onChangeStatus={onChangeStatus}
        disabledKeyboard={true}
      >
        <>
          {/* 삭제 확인 팝업 */}
          <ConfirmPopup
            title={t_popup('deleteVisitationTitle')}
            body={t_popup('deleteVisitationBody')}
            buttonNum={2}
            isShow={isPopupShown}
            onClickLeftButton={onClickConfirmClose}
            onClickRightButton={() => {
              onClickDelete();
              onClickConfirmClose();
            }}
            leftButtonText={t_button('cancel')}
            rightButtonText={t_button('delete')}
          />
          <VisitationInformation onChangeStatus={onChangeStatus} />
        </>
      </ScrollSlidePopup>

      {/* 심방 추가 팝업*/}
      <ScrollSlidePopup
        isShow={isModalShown}
        onClickClose={onClickCloseModal}
        onClickCancel={onClickCloseModal}
        headerTitle={t_title('addVisitation')}
        onClickDone={onClickAddDone}
        doneDisabled={!isSaveEnabled}
        doneBackgroundColor={isSaveEnabled ? MAIN.DEFAULT : GRAY.LIGHT}
        isAnimation={false}
      >
        {isModalShown && (
          <AddVisitation
            isEdit={Boolean(
              targetVisitation.id && !targetVisitation.id.startsWith('temp')
            )}
          />
        )}
      </ScrollSlidePopup>
    </>
  );
};

export default MemberVisitationListView;
