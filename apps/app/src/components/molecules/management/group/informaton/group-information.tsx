import React, { ChangeEvent, useEffect, useState } from 'react';
import {
  BLACK,
  BLANK,
  DESTRUCTIVE,
  MEMBER,
  ORDER_DIRECTION,
} from '@mokjang/constants';
import { Group, Member } from '@mokjang/models';
import { useScopedI18n } from '../../../../../../locales/client';
import {
  getDateStringFromDate,
  getFormattedTitle,
  getIsWellFormedTitle,
} from '@mokjang/utils';
import { fetchGroups } from '../../../../../redux/reducers/church-reducer';
import {
  setIsToastShown,
  setToastBackgroundColor,
  setToastText,
} from '../../../../../redux/reducers/toast-popup-reducer';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../../../../redux/store';
import {
  GROUP_MEMBER_ORDER,
  GroupMembersApi,
} from '../../../../../api/management/group/group-membes.api';
import { GroupsApi } from '../../../../../api/management/group/groups.api';
import GroupInformationView from './group-information.view';

type GroupInformationProps = {
  selectedGroup: Group;
  onClickGroup: (group: Group) => void;
};

const PAGE_SIZE = 30;

const groupMemberOrder: Partial<Record<MEMBER, GROUP_MEMBER_ORDER>> = {
  [MEMBER.NAME]: GROUP_MEMBER_ORDER.NAME,
  [MEMBER.OFFICER]: GROUP_MEMBER_ORDER.OFFICER_NAME,
  [MEMBER.AGE]: GROUP_MEMBER_ORDER.BIRTH,
};

const GroupInformation = ({
  selectedGroup,
  onClickGroup,
}: GroupInformationProps) => {
  const t_popup = useScopedI18n('popup');

  const dispatch = useDispatch<AppDispatch>();
  const { churchId } = useSelector((state: RootState) => state.church);

  const groupMembersApi = new GroupMembersApi(false);
  const groupsApi = new GroupsApi(false);

  // 에러 처리
  const [thrownError, setThrownError] = useState<Error | null>(null);
  if (thrownError) {
    throw thrownError;
  }

  const [isEditShown, setIsEditShown] = useState<boolean>(false);
  // 수정할 그룹명
  const [editName, setEditName] = useState<string>(BLANK);
  // 새로운 그룹장
  const [newGroupLeaderId, setNewGroupLeaderId] = useState<string>(
    selectedGroup.leaderMemberId
  );

  // 서버에서 불러오는 교인 목록 페이지
  const [page, setPage] = useState<number>(1);

  // 교인 정렬
  const [orderBy, setOrderBy] = useState<MEMBER | null>(null);
  const [orderDirection, setOrderDirection] = useState<ORDER_DIRECTION | null>(
    null
  );

  const [loadedPage, setLoadedPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const groupId = selectedGroup.id;

  const reloadMembers = () => {
    setPage(1);
    setLoadedPage(0);
    setHasMore(false);
    setHasLoadError(false);
    setMembers([]);
    setLoadAttempt((attempt) => attempt + 1);
  };

  // 그룹에 속한 교인 목록
  const [members, setMembers] = useState<Member[]>([]);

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

  const onChangeEditGroupName = (event: ChangeEvent<HTMLInputElement>) => {
    setEditName(getFormattedTitle(event.target.value));
  };

  const onChangeNewGroupLeaderId = (id: string) => {
    setNewGroupLeaderId(id);
  };
  const onClickSaveEdit = async () => {
    if (!getIsWellFormedTitle(editName)) {
      return;
    }

    try {
      if (editName !== selectedGroup.name) {
        await groupsApi.editGroupName(
          { churchId, groupId: selectedGroup.id as string },
          { name: editName }
        );
      }
      if (
        newGroupLeaderId &&
        newGroupLeaderId !== selectedGroup.leaderMemberId
      ) {
        await groupsApi.editGroupLeader(
          {
            churchId,
            groupId: selectedGroup.id as string,
          },
          {
            newLeaderMemberId: newGroupLeaderId,
            startDate: getDateStringFromDate(new Date()),
          }
        );
      }
      const response = await groupsApi.getGroup({
        churchId,
        groupId: selectedGroup.id as string,
      });
      const newGroup = response.data;
      dispatch(fetchGroups());
      onClickGroup(newGroup);
      setIsEditShown(false);
      setEditName(BLANK);

      reloadMembers();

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
    setStartDate(new Date());
  };

  useEffect(() => {
    if (!churchId || !groupId) return;

    let active = true;
    const api = new GroupMembersApi(false);
    const direction =
      orderBy === MEMBER.AGE && orderDirection
        ? orderDirection === ORDER_DIRECTION.ASC
          ? ORDER_DIRECTION.DESC
          : ORDER_DIRECTION.ASC
        : orderDirection;

    const fetchMembers = async () => {
      try {
        const response = await api.getGroupMembers({
          churchId,
          groupId,
          page,
          take: PAGE_SIZE,
          order: orderBy ? groupMemberOrder[orderBy] : undefined,
          orderDirection: direction ?? undefined,
        });

        if (!active) return;
        const result = response.data?.data;
        if (!Array.isArray(result) || result.some((member) => !member?.id)) {
          setHasLoadError(true);
          return;
        }

        const nextMembers: Member[] = result;
        setMembers((current) => {
          const membersById = new Map(
            (page === 1 ? [] : current).map((member) => [member.id, member])
          );
          nextMembers.forEach((member) => membersById.set(member.id, member));
          return Array.from(membersById.values());
        });
        setLoadedPage(page);
        setHasMore(nextMembers.length === PAGE_SIZE);
      } catch {
        if (active) setHasLoadError(true);
      }
    };

    void fetchMembers();
    return () => {
      active = false;
    };
  }, [churchId, groupId, page, orderBy, orderDirection, loadAttempt]);

  const loadMembers = () => {
    if (!hasLoadError && hasMore && loadedPage === page) {
      setPage(page + 1);
    }
  };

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

      await groupMembersApi.addGroupMember(
        { churchId, groupId: selectedGroup.id as string },
        {
          memberIds: selectedMembers.map((member) => member.id),
          startDate: getDateStringFromDate(startDate),
        }
      );
      dispatch(fetchGroups());

      reloadMembers();
      onClickAddModalClose();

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
    }
  };

  useEffect(() => {
    setEditName(selectedGroup.name);
  }, [selectedGroup.name]);

  const props = {
    selectedGroup,
    isAddModalShown,
    isEditShown,
    editName,
    members,
    selectedMembers,
    setSelectedMembers,
    loadMembers,
    orderBy,
    orderDirection,
    startDate,
    onChangeStartDate,
    onClickHeaderItem,
    onClickGroup,
    onClickEditOpen,
    onClickEditClose,
    onChangeNewGroupLeaderId,
    onChangeEditGroupName,
    onClickSaveEdit,
    onClickAddModalOpen,
    onClickAddModalClose,
    onClickSaveNewMembers,
    isLoading: loadedPage !== page && !hasLoadError,
    hasLoadError,
    retryMembers,
  };

  return (
    <>
      <GroupInformationView {...props} />
    </>
  );
};

export default GroupInformation;
