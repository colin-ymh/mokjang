import React, { ChangeEvent, useEffect, useState } from 'react';
import { BLACK, DESTRUCTIVE } from '@mokjang/constants';
import { Officer } from '@mokjang/models';
import { useScopedI18n } from '../../../../../../locales/client';
import { getFormattedTitle } from '@mokjang/utils';
import { getIsWellFormedTitle } from '@mokjang/utils';
import { fetchOfficers } from '../../../../../redux/reducers/church-reducer';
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
import {
  OFFICER_MEMBER_ORDER,
  OfficerMembersApi,
} from '../../../../../api/management/officer/officer-members.api';
import { OfficersApi } from '../../../../../api/management/officer/officers.api';
import OfficerInformationView from './officer-information.view';
import { getDateStringFromDate } from '@mokjang/utils';

type OfficerInformationProps = {
  selectedOfficer: Officer;
  onClickOfficer: (officer: Officer) => void;
};

const PAGE_SIZE = 30;

const officerMemberOrder: Partial<Record<MEMBER, OFFICER_MEMBER_ORDER>> = {
  [MEMBER.NAME]: OFFICER_MEMBER_ORDER.NAME,
  [MEMBER.AGE]: OFFICER_MEMBER_ORDER.BIRTH,
};

const OfficerInformation = ({
  selectedOfficer,
  onClickOfficer,
}: OfficerInformationProps) => {
  const t_popup = useScopedI18n('popup');

  const dispatch = useDispatch<AppDispatch>();
  const { churchId } = useSelector((state: RootState) => state.church);

  const officerMembersApi = new OfficerMembersApi(false);
  const officersApi = new OfficersApi(false);

  // 에러 처리
  const [thrownError, setThrownError] = useState<Error | null>(null);
  if (thrownError) {
    throw thrownError;
  }

  const [isEditShown, setIsEditShown] = useState<boolean>(false);
  // 수정할 그룹명
  const [editName, setEditName] = useState<string>(BLANK);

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
  const officerId = selectedOfficer.id;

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

  const onChangeEditOfficerName = (event: ChangeEvent<HTMLInputElement>) => {
    setEditName(getFormattedTitle(event.target.value));
  };

  const onClickSaveEdit = async () => {
    if (!getIsWellFormedTitle(editName)) {
      return;
    }

    try {
      if (editName !== selectedOfficer.name) {
        await officersApi.editOfficerName(
          { churchId, officerId: selectedOfficer.id as string },
          { name: editName }
        );
      }

      await dispatch(fetchOfficers());
      onClickOfficer({ ...selectedOfficer, name: editName });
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
    setStartDate(new Date());
  };

  useEffect(() => {
    if (!churchId || !officerId) return;

    let active = true;
    const api = new OfficerMembersApi(false);
    const direction =
      orderBy === MEMBER.AGE && orderDirection
        ? orderDirection === ORDER_DIRECTION.ASC
          ? ORDER_DIRECTION.DESC
          : ORDER_DIRECTION.ASC
        : orderDirection;

    const fetchMembers = async () => {
      try {
        const response = await api.getOfficerMembers({
          churchId,
          officerId,
          page,
          take: PAGE_SIZE,
          order: orderBy ? officerMemberOrder[orderBy] : undefined,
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
        setHasMore(nextMembers.length === PAGE_SIZE);
      } catch {
        if (active) setHasLoadError(true);
      }
    };

    void fetchMembers();
    return () => {
      active = false;
    };
  }, [churchId, officerId, page, orderBy, orderDirection, loadAttempt]);

  // 무한 스크롤로 데이터 추가 로드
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

      await officerMembersApi.addOfficerMember(
        { churchId, officerId: selectedOfficer.id as string },
        {
          memberIds: selectedMembers.map((member) => member.id),
          startDate: getDateStringFromDate(startDate),
        }
      );
      dispatch(fetchOfficers());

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
      onClickAddModalClose();
    }
  };

  useEffect(() => {
    setEditName(selectedOfficer.name);
  }, [selectedOfficer]);

  const props = {
    selectedOfficer,
    isAddModalShown,
    isEditShown,
    editName,
    members,
    selectedMembers,
    setSelectedMembers,
    loadMembers,
    isLoading: loadedPage !== page && !hasLoadError,
    hasLoadError,
    retryMembers,
    orderBy,
    orderDirection,
    startDate,
    onChangeStartDate,
    onClickHeaderItem,
    onClickOfficer,
    onClickEditOpen,
    onClickEditClose,
    onChangeEditOfficerName,
    onClickSaveEdit,
    onClickAddModalOpen,
    onClickAddModalClose,
    onClickSaveNewMembers,
  };

  return (
    <>
      <OfficerInformationView {...props} />
    </>
  );
};

export default OfficerInformation;
