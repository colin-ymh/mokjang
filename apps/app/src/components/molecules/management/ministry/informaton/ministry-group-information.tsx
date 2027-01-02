import React, { ChangeEvent, useEffect, useState } from 'react';
import { BLACK, DESTRUCTIVE } from '@mokjang/constants';
import { Ministry, MinistryGroup } from '@mokjang/models';
import { useScopedI18n } from '../../../../../../locales/client';
import { getFormattedTitle } from '@mokjang/utils';
import { getIsWellFormedTitle } from '@mokjang/utils';
import { fetchMinistryGroups } from '../../../../../redux/reducers/church-reducer';
import { BLANK, ORDER_DIRECTION } from '@mokjang/constants';
import {
  setIsToastShown,
  setToastBackgroundColor,
  setToastText,
} from '../../../../../redux/reducers/toast-popup-reducer';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../../../../redux/store';
import { Member } from '@mokjang/models';
import { MEMBER } from '@mokjang/constants';
import MinistryGroupInformationView from './ministry-group-information.view';
import { MinistryGroupsApi } from '../../../../../api/management/ministry/ministry-groups.api';
import {
  MinistriesApi,
  MINISTRY_ORDER,
} from '../../../../../api/management/ministry/ministries.api';
import {
  MINISTRY_GROUP_MEMBER_ORDER,
  MinistryGroupMembersApi,
} from '../../../../../api/management/ministry/ministry-group-members.api';
import { getDateStringFromDate } from '@mokjang/utils';

type MinistryGroupInformationProps = {
  selectedMinistryGroup: MinistryGroup;
  onClickMinistryGroup: (ministryGroup: MinistryGroup) => void;
};

const PAGE_SIZE = 30;

const ministryGroupMemberOrder: Partial<
  Record<MEMBER, MINISTRY_GROUP_MEMBER_ORDER>
> = {
  [MEMBER.NAME]: MINISTRY_GROUP_MEMBER_ORDER.NAME,
  [MEMBER.MINISTRIES]: MINISTRY_GROUP_MEMBER_ORDER.MINISTRY_NAME,
  [MEMBER.AGE]: MINISTRY_GROUP_MEMBER_ORDER.BIRTH,
};

const MinistryGroupInformation = ({
  selectedMinistryGroup,
  onClickMinistryGroup,
}: MinistryGroupInformationProps) => {
  const t_popup = useScopedI18n('popup');

  const dispatch = useDispatch<AppDispatch>();
  const { churchId } = useSelector((state: RootState) => state.church);

  const ministryGroupMembersApi = new MinistryGroupMembersApi(false);
  const ministriesApi = new MinistriesApi(false);
  const ministryGroupsApi = new MinistryGroupsApi(false);

  // 에러 처리
  const [thrownError, setThrownError] = useState<Error | null>(null);
  if (thrownError) {
    throw thrownError;
  }

  const [isEditShown, setIsEditShown] = useState<boolean>(false);
  // 수정할 그룹명
  const [editName, setEditName] = useState<string>(BLANK);
  // 새로운 그룹장
  const [newMinistryGroupLeaderId, setNewMinistryGroupLeaderId] =
    useState<string>(selectedMinistryGroup.leaderMemberId);

  // 서버에서 불러오는 교인 목록 페이지
  const [page, setPage] = useState<number>(1);

  // 교인 정렬
  const [orderBy, setOrderBy] = useState<MEMBER | null>(null);
  const [orderDirection, setOrderDirection] = useState<ORDER_DIRECTION | null>(
    null
  );

  const [loadedPage, setLoadedPage] = useState(0);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const ministryGroupId = selectedMinistryGroup.id;

  const reloadMembers = () => {
    setPage(1);
    setLoadedPage(0);
    setHasLoadError(false);
    setMembers([]);
    setLoadAttempt((attempt) => attempt + 1);
  };

  // 그룹에 속한 교인 목록
  const [members, setMembers] = useState<Member[]>([]);

  // 사역 목록
  const [ministries, setMinistries] = useState<Ministry[]>([]);

  // 시작 날짜
  const [startDate, setStartDate] = useState<Date | null>(new Date());

  // 선택된 교인 목록
  const [selectedMembers, setSelectedMembers] = useState<Member[]>([]);

  // 그룹에 교인 다중 추가를 위한 모달 활성화 여부
  const [isAddModalShown, setIsAddModalShown] = useState<boolean>(false);

  // 시작 날짜 변경
  const onChangeStartDate = (date: Date | null) => {
    setStartDate(date);
  };

  const onClickHeaderItem = (headerId: MEMBER) => {
    reloadMembers();
    if (orderBy === headerId) {
      setOrderDirection(
        orderDirection === ORDER_DIRECTION.ASC
          ? ORDER_DIRECTION.DESC
          : ORDER_DIRECTION.ASC
      );
    } else {
      if (orderDirection === null) {
        setOrderDirection(ORDER_DIRECTION.ASC);
      }
      setOrderBy(headerId);
    }
  };

  const onClickEditOpen = () => {
    setIsEditShown(true);
  };

  const onClickEditClose = () => {
    setIsEditShown(false);
  };

  const onChangeEditMinistryGroupName = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    setEditName(getFormattedTitle(event.target.value));
  };

  const onChangeNewMinistryGroupLeaderId = (id: string) => {
    setNewMinistryGroupLeaderId(id);
  };
  const onClickSaveEdit = async () => {
    if (!getIsWellFormedTitle(editName)) {
      return;
    }

    try {
      if (editName !== selectedMinistryGroup.name) {
        await ministryGroupsApi.editMinistryGroupName(
          { churchId, ministryGroupId: selectedMinistryGroup.id as string },
          { name: editName }
        );
      }
      if (
        newMinistryGroupLeaderId &&
        newMinistryGroupLeaderId !== selectedMinistryGroup.leaderMemberId
      ) {
        await ministryGroupsApi.editMinistryGroupLeader(
          {
            churchId,
            ministryGroupId: selectedMinistryGroup.id as string,
          },
          {
            newMinistryGroupLeaderId,
            startDate: getDateStringFromDate(new Date()),
          }
        );
      }
      const response = await ministryGroupsApi.getMinistryGroup({
        churchId,
        ministryGroupId: selectedMinistryGroup.id as string,
      });

      await dispatch(fetchMinistryGroups());
      onClickMinistryGroup(response.data);
      reloadMembers();
      setIsEditShown(false);
      setEditName(BLANK);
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

  // 교인 추가 모달 열기
  const onClickAddModalOpen = () => {
    setIsAddModalShown(true);
  };

  // 교인 추가 모달 닫기
  const onClickAddModalClose = () => {
    setIsAddModalShown(false);
    setSelectedMembers([]);
  };

  useEffect(() => {
    if (!churchId || !ministryGroupId) return;

    let active = true;
    const api = new MinistryGroupMembersApi(false);
    const direction =
      orderBy === MEMBER.AGE && orderDirection
        ? orderDirection === ORDER_DIRECTION.ASC
          ? ORDER_DIRECTION.DESC
          : ORDER_DIRECTION.ASC
        : orderDirection;

    const fetchMembers = async () => {
      try {
        const response = await api.getMinistryGroupMembers({
          churchId,
          ministryGroupId,
          page,
          take: PAGE_SIZE,
          order: orderBy ? ministryGroupMemberOrder[orderBy] : undefined,
          orderDirection: direction ?? undefined,
        });

        if (!active) return;
        const nextMembers: Member[] = response.data.data;
        setMembers((current) => {
          const membersById = new Map(
            (page === 1 ? [] : current).map((member) => [member.id, member])
          );
          nextMembers.forEach((member) => membersById.set(member.id, member));
          return Array.from(membersById.values());
        });
        setLoadedPage(page);
        // 사역장 선택 목록에도 쓰이므로 마지막 페이지까지 이어서 불러온다
        if (nextMembers.length === PAGE_SIZE) setPage(page + 1);
      } catch {
        if (active) setHasLoadError(true);
      }
    };

    void fetchMembers();
    return () => {
      active = false;
    };
  }, [churchId, ministryGroupId, page, orderBy, orderDirection, loadAttempt]);

  const retryMembers = () => {
    setHasLoadError(false);
    setLoadAttempt((attempt) => attempt + 1);
  };

  // 새로운 그룹원들 추가
  const onClickSaveNewMembers = async (
    selectedMembers: Member[],
    startDate: Date
  ) => {
    try {
      if (selectedMembers.length === 0) return;

      await ministryGroupMembersApi.createMinistryGroupMember(
        { churchId, ministryGroupId: selectedMinistryGroup.id as string },
        {
          members: selectedMembers.map((member) => {
            return {
              memberId: member.id as string,
            };
          }),
          startDate: getDateStringFromDate(startDate),
        }
      );
      dispatch(fetchMinistryGroups());

      dispatch(setToastText(t_popup('saveComplete')));
      dispatch(setToastBackgroundColor(BLACK));
      dispatch(setIsToastShown(true));
    } catch (error) {
      if (error instanceof Error) {
        dispatch(setToastText(error.message));
        dispatch(setToastBackgroundColor(DESTRUCTIVE.DEFAULT));
        dispatch(setIsToastShown(true));
      } else {
        setThrownError(new Error(String(error)));
      }
    } finally {
      // 목록 갱신 후 모달 닫기
      reloadMembers();
      fetchMinistries();
      onClickAddModalClose();
    }
  };

  const fetchMinistries = async () => {
    if (!selectedMinistryGroup.id) return;

    try {
      const response = await ministriesApi.getMinistries({
        churchId,
        ministryGroupId: selectedMinistryGroup.id as string,
        order: MINISTRY_ORDER.CREATED_AT,
      });

      const newMinistries = response.data.data;

      setMinistries(newMinistries);
    } catch (error) {
      setThrownError(error instanceof Error ? error : new Error(String(error)));
    }
  };

  // 교인의 담당 사역이 바뀌면 목록에도 반영
  const onMemberMinistryChanged = (memberId: string, ministryId: string) => {
    const ministry = ministries.find(({ id }) => id === ministryId);

    setMembers((current) =>
      current.map((member) =>
        member.id === memberId
          ? { ...member, ministries: ministry ? [ministry] : undefined }
          : member
      )
    );
  };

  useEffect(() => {
    fetchMinistries();
  }, [selectedMinistryGroup.id]);

  useEffect(() => {
    setEditName(selectedMinistryGroup.name);
  }, [selectedMinistryGroup]);

  const props = {
    selectedMinistryGroup,
    isAddModalShown,
    isEditShown,
    editName,
    members,
    selectedMembers,
    setSelectedMembers,
    isLoading: loadedPage !== page && !hasLoadError,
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
    onChangeNewMinistryGroupLeaderId,
    onChangeEditMinistryGroupName,
    onClickSaveEdit,
    onClickAddModalOpen,
    onClickAddModalClose,
    onClickSaveNewMembers,
    fetchMinistries,
    onMemberMinistryChanged,
    onChangeStartDate,
  };

  return (
    <>
      <MinistryGroupInformationView {...props} />
    </>
  );
};

export default MinistryGroupInformation;
