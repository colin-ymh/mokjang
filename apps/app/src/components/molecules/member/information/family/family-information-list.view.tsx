import styled from 'styled-components';
import { Button, CustomPopup, SvgIcon } from '@mokjang/components';
import { FamilyMember, Member } from '@mokjang/models';
import {
  FAMILY,
  LOCALE,
  MAIN,
  MEDIA_MAX_WIDTH,
  WHITE,
} from '@mokjang/constants';

import { useI18n, useScopedI18n } from '../../../../../../locales/client';
import { Svg } from '@mokjang/assets';
import { getTranslatedFamilyAddMemberTitle } from '@mokjang/utils';
import React, { Dispatch, RefObject, SetStateAction } from 'react';
import { usePathname } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import AddFamilyMemberModal from '../../../../atoms/member/information/family/add-family-member-modal';
import FamilyMemberItem from '../../../../atoms/member/information/family/family-member-item';
import useWindowSize from '../../../../../hooks/window/window';
import EmptyList from '@/components/atoms/common/image/empty-list';
import { useIsMobile } from '@/hooks/window/window';
import { MobileButton, MobileHint } from '../../../common/mobile-domain.styles';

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

const FamilyListHeader = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
    h2 {
      margin: 0;
      font-size: 18px;
      line-height: 1.5;
    }
  }
`;

const FamilyList = styled.div<{ height: number }>`
  display: flex;
  gap: 10px;
  flex-direction: column;
  padding-bottom: 50px;
  height: ${({ height }) => height}px;
  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    height: auto;
    min-width: 0;
  }
  overflow-y: auto;
  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    overflow: visible;
    padding-bottom: 28px;
  }
`;

type FamilyInformationListViewProps = {
  scrollRef: RefObject<HTMLDivElement>;
  isModalShown: boolean;
  selectedMembers: Member[];
  setSelectedMembers: Dispatch<SetStateAction<Member[]>>;
  familyMembers: FamilyMember[];
  onClickOpenModal: () => void;
  onClickCloseModal: () => void;
  onClickAddDone: () => void;
  onClickConfirmDelete: (familyMemberId: string) => void;
  onChangeRelation: (memberId: string, relation: FAMILY) => void;
  onScroll: (e: React.UIEvent<HTMLDivElement>) => void;
};

const FamilyInformationListView = ({
  scrollRef,
  isModalShown,
  familyMembers,
  selectedMembers,
  setSelectedMembers,
  onClickOpenModal,
  onClickCloseModal,
  onClickAddDone,
  onClickConfirmDelete,
  onChangeRelation,
  onScroll,
}: FamilyInformationListViewProps) => {
  const { height } = useWindowSize();
  const isMobile = useIsMobile();
  const m = useScopedI18n('mobilePeople');

  const pathname = usePathname();
  const locale = pathname.split('/')[1] as LOCALE;

  const t = useI18n();

  const t_button = useScopedI18n('button');
  const t_header = useScopedI18n('header');

  const { targetMember } = useSelector(
    (state: RootState) => state.targetMember
  );
  return (
    <ListContainer height={height - 300}>
      {/* 가족정보 헤더 */}
      <FamilyListHeader>
        <h2>{m('familyTab')}</h2>
        {/* 가족 추가 버튼*/}
        {isMobile ? (
          <MobileButton type="button" onClick={onClickOpenModal}>
            <SvgIcon svg={Svg.Plus} color={MAIN.DEFAULT} width={2} size={18} />
            {t_button('addFamily')}
          </MobileButton>
        ) : (
          <Button
            width={'auto'}
            text={t_button('addFamily')}
            onClick={onClickOpenModal}
            icon={
              <SvgIcon
                svg={Svg.Plus}
                color={MAIN.DEFAULT}
                width={2}
                size={18}
              />
            }
            height={30}
            backgroundColor={WHITE}
            color={MAIN.DEFAULT}
          />
        )}
      </FamilyListHeader>
      <FamilyList ref={scrollRef} onScroll={onScroll} height={height - 400}>
        {familyMembers.length > 0 ? (
          familyMembers.map((familyMember) => {
            return (
              <FamilyMemberItem
                key={familyMember.familyMemberId}
                familyMember={familyMember}
                onChangeRelation={onChangeRelation}
                onClickConfirmDelete={onClickConfirmDelete}
              />
            );
          })
        ) : isMobile ? (
          <MobileHint>{m('noFamily')}</MobileHint>
        ) : (
          <EmptyList size={50} />
        )}
      </FamilyList>

      {/* 교인 추가 팝업 */}
      <CustomPopup
        isShow={isModalShown}
        onClickClose={onClickCloseModal}
        onClickCancel={onClickCloseModal}
        width={800}
        height={700}
        headerHeight={100}
        headerTitle={getTranslatedFamilyAddMemberTitle(
          locale,
          targetMember.name
        )}
        headerDescription={t('description.addMemberHeader')}
        doneText={t('button.add')}
        cancelText={t('button.cancel')}
        onClickDone={onClickAddDone}
      >
        <AddFamilyMemberModal
          familyMembers={familyMembers}
          selectedMembers={selectedMembers}
          setSelectedMembers={setSelectedMembers}
        />
      </CustomPopup>
    </ListContainer>
  );
};

export default FamilyInformationListView;
