import React, { ChangeEvent, Dispatch, SetStateAction } from 'react';
import { Button, CustomPopup, MainText } from '@mokjang/components';
import {
  GRAY,
  LOCALE,
  MEMBER,
  ORDER_DIRECTION,
  WHITE,
} from '@mokjang/constants';
import styled from 'styled-components';
import { Svg } from '@mokjang/assets';
import { Member, Ministry, MinistryGroup } from '@mokjang/models';
import { useI18n, useScopedI18n } from '../../../../../../locales/client';
import { getTranslatedAddMemberTitle } from '@mokjang/utils';
import { usePathname } from 'next/navigation';
import { CHURCH_CONTENT_ID } from '../../../../../constants/layout/content';
import EditMinistryGroup from '../edit/edit-ministry-group';
import AddMinistryGroupMemberModal from '../../../../atoms/management/ministry/member/add-ministry-group-member-modal';
import MinistryList from '../../../../atoms/management/ministry/information/ministry-list';
import MinistryManagementMemberTable from '../../table/ministry-management-member-table';

const MinistryGroupInformationViewContainer = styled.div<{
  $isMinistryGroup: boolean;
}>`
  display: ${({ $isMinistryGroup }) => ($isMinistryGroup ? 'flex' : 'none')};
  flex-direction: column;
  padding: 20px;
  gap: 20px;
`;

const MinistryGroupInformationViewHeader = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: space-between;
`;

const ButtonContainer = styled.div`
  display: flex;
  flex-direction: row;
  gap: 10px;
`;

const PlusIcon = styled(Svg.Plus)`
  width: 18px;
  height: 18px;
  stroke: ${WHITE};
  stroke-width: 2px;
`;

const SettingIcon = styled(Svg.Setting)`
  width: 18px;
  height: 18px;
  stroke: ${GRAY.DEFAULT};
  stroke-width: 2px;
`;

const TableContainer = styled.div`
  display: flex;
  border: 1px solid ${GRAY.LIGHT};
  border-radius: 10px;
  overflow: hidden;
`;

type MinistryGroupInformationViewProps = {
  selectedMinistryGroup: MinistryGroup;
  members: Member[];
  selectedMembers: Member[];
  setSelectedMembers: Dispatch<SetStateAction<Member[]>>;
  isLoading: boolean;
  hasLoadError: boolean;
  retryMembers: () => void;
  editName: string;
  isAddModalShown: boolean;
  isEditShown: boolean;
  orderBy: MEMBER | null;
  orderDirection: ORDER_DIRECTION | null;
  ministries: Ministry[];
  startDate: Date | null;
  onClickHeaderItem: (headerId: MEMBER) => void;
  onClickMinistryGroup: (ministryGroup: MinistryGroup) => void;
  onClickEditOpen: () => void;
  onClickEditClose: () => void;
  onChangeEditMinistryGroupName: (event: ChangeEvent<HTMLInputElement>) => void;
  onChangeNewMinistryGroupLeaderId: (id: string) => void;
  onClickSaveEdit: () => void;
  onClickAddModalOpen: () => void;
  onClickAddModalClose: () => void;
  onClickSaveNewMembers: (selectedMembers: Member[], startDate: Date) => void;
  fetchMinistries: () => void;
  onMemberMinistryChanged: (memberId: string, ministryId: string) => void;
  onChangeStartDate: (date: Date | null) => void;
};

const MinistryGroupInformationView = ({
  selectedMinistryGroup,
  isAddModalShown,
  isEditShown,
  editName,
  members,
  selectedMembers,
  setSelectedMembers,
  isLoading,
  hasLoadError,
  retryMembers,
  orderBy,
  orderDirection,
  ministries,
  startDate,
  onClickHeaderItem,
  onClickMinistryGroup,
  onClickEditOpen,
  onClickEditClose,
  onChangeEditMinistryGroupName,
  onClickSaveEdit,
  onChangeNewMinistryGroupLeaderId,
  onClickAddModalOpen,
  onClickAddModalClose,
  onClickSaveNewMembers,
  fetchMinistries,
  onMemberMinistryChanged,
  onChangeStartDate,
}: MinistryGroupInformationViewProps) => {
  const pathname = usePathname();
  const locale = pathname.split('/')[1] as LOCALE;

  const t = useI18n();
  const t_button = useScopedI18n('button');

  return (
    <>
      <MinistryGroupInformationViewContainer
        $isMinistryGroup={!!selectedMinistryGroup.id}
      >
        {/* 헤더 */}
        <MinistryGroupInformationViewHeader>
          <MainText fontSize={20} fontWeight={600}>
            {selectedMinistryGroup.name}
          </MainText>
          <ButtonContainer>
            <Button
              text={t('button.edit')}
              onClick={onClickEditOpen}
              color={GRAY.SEMI_DARK}
              width={'auto'}
              height={30}
              backgroundColor={'transparent'}
              icon={<SettingIcon />}
            />
            <Button
              text={t('button.addMember')}
              onClick={onClickAddModalOpen}
              color={WHITE}
              width={'auto'}
              height={30}
              icon={<PlusIcon />}
            />
          </ButtonContainer>
        </MinistryGroupInformationViewHeader>
        {/* 사역 */}
        <MinistryList
          ministries={ministries}
          selectedMinistryGroup={selectedMinistryGroup}
          fetchMinistries={fetchMinistries}
        />
        {isLoading && <p role="status">{t('groupMembers.loading')}</p>}
        {hasLoadError && (
          <div role="alert">
            <p>{t('groupMembers.error')}</p>
            <Button
              text={t('fallback.retry')}
              onClick={retryMembers}
              width={'auto'}
              height={30}
            />
          </div>
        )}
        {!isLoading && !hasLoadError && members.length === 0 && (
          <p role="status">{t('groupMembers.empty')}</p>
        )}
        {/* 교인 목록 */}
        {selectedMinistryGroup.id && (
          <TableContainer>
            <MinistryManagementMemberTable
              members={members}
              type={CHURCH_CONTENT_ID.MINISTRY}
              orderBy={orderBy}
              orderDirection={orderDirection}
              onClickHeaderItem={onClickHeaderItem}
              leaderMemberId={selectedMinistryGroup.leaderMemberId}
              ministries={ministries}
              onMemberMinistryChanged={onMemberMinistryChanged}
              fetchMinistries={fetchMinistries}
              selectedMinistryGroup={selectedMinistryGroup}
            />
          </TableContainer>
        )}
      </MinistryGroupInformationViewContainer>

      {/* 그룹 수정 팝업 */}
      <CustomPopup
        isShow={isEditShown}
        onClickClose={onClickEditClose}
        onClickCancel={onClickEditClose}
        onClickDone={onClickSaveEdit}
        headerTitle={t('title.editMinistryGroupInformation')}
        width={450}
        height={800}
        cancelText={t_button('cancel')}
        doneText={t_button('save')}
      >
        <EditMinistryGroup
          members={members}
          editName={editName}
          selectedMinistryGroup={selectedMinistryGroup}
          onChangeEditMinistryGroupName={onChangeEditMinistryGroupName}
          onChangeNewMinistryGroupLeaderId={onChangeNewMinistryGroupLeaderId}
          onClickMinistryGroup={onClickMinistryGroup}
          onClickClose={onClickEditClose}
        />
      </CustomPopup>

      {/* 교인 추가 팝업 */}
      <CustomPopup
        isShow={isAddModalShown}
        onClickClose={onClickAddModalClose}
        onClickCancel={onClickAddModalClose}
        width={500}
        height={700}
        headerHeight={100}
        headerTitle={getTranslatedAddMemberTitle(
          locale,
          selectedMinistryGroup.name
        )}
        headerDescription={t('description.addMemberHeader')}
        doneText={t_button('add')}
        cancelText={t_button('cancel')}
        onClickDone={() =>
          onClickSaveNewMembers(selectedMembers, startDate as Date)
        }
      >
        <AddMinistryGroupMemberModal
          ministryGroup={selectedMinistryGroup}
          startDate={startDate}
          selectedMembers={selectedMembers}
          setSelectedMembers={setSelectedMembers}
          ministries={ministries}
          onChangeStartDate={onChangeStartDate}
        />
      </CustomPopup>
    </>
  );
};

export default MinistryGroupInformationView;
