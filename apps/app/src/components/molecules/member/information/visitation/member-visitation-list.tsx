import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';

import { useScopedI18n } from '../../../../../../locales/client';
import {
  setIsToastShown,
  setToastBackgroundColor,
  setToastText,
} from '@/redux/reducers/toast-popup-reducer';
import { BLACK, BLANK, DESTRUCTIVE, TASK_STATUS } from '@mokjang/constants';
import { DEFAULT_VISITATION, Visitation } from '@mokjang/models';
import { VisitationsApi } from '@/api/visitations/visitations.api';
import MemberVisitationListView from './member-visitation-list.view';
import {
  getDateFromDateString,
  getFullStringFromDate,
  getIsWellFormedTitle,
} from '@mokjang/utils';
import { setTargetVisitation } from '@/redux/reducers/target/target-visitation-reducer';

type MemberVisitationListProps = { isPopup?: boolean };

const MemberVisitationList = ({ isPopup }: MemberVisitationListProps) => {
  const t_popup = useScopedI18n('popup');
  const m = useScopedI18n('mobileVisits');
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const busy = useRef(false);
  const saving = useRef(false);
  const [isSaving, setIsSaving] = useState(false);
  const generation = useRef(0);
  const dispatch = useDispatch<AppDispatch>();
  const { churchId } = useSelector((state: RootState) => state.church);
  const { targetMember } = useSelector(
    (state: RootState) => state.targetMember
  );
  const { targetVisitation } = useSelector(
    (state: RootState) => state.targetVisitation
  );

  const scrollRef = useRef<HTMLDivElement>(null);

  const visitationsApi = new VisitationsApi(false);

  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);

  const [thrownError, setThrownError] = useState<Error | null>(null);
  // 렌더링 시점(컴포넌트 return)에서 조건부로 에러 발생
  if (thrownError) {
    throw thrownError;
  }

  // 심방 추가 팝업 활성화
  const [isModalShown, setIsModalShown] = useState<boolean>(false);

  const [isInformationShown, setIsInformationShown] = useState<boolean>(false);

  // 삭제 확인 팝업
  const [isPopupShown, setIsPopupShown] = useState<boolean>(false);

  // 심방 목록
  const [visitations, setVisitations] = useState<Visitation[]>([]);

  const [isSaveEnabled, setIsSaveEnabled] = useState<boolean>(false);

  const onClickConfirmOpen = () => {
    setIsPopupShown(true);
  };

  const onClickConfirmClose = () => {
    setIsPopupShown(false);
  };

  // 심방 추가 버튼
  const onClickOpenModal = (visitation?: Visitation) => {
    setIsModalShown(true);
    if (visitation) {
      dispatch(
        setTargetVisitation({
          ...visitation,
          receiverIds:
            visitation.reports?.map((report) => report.receiver.id) || [],
        })
      );
    } else {
      dispatch(
        setTargetVisitation({
          ...DEFAULT_VISITATION,
          members: [targetMember],
          id: `temp-${targetMember.id}`, // targetVisitation.id dependency trigger
        })
      );
    }
  };

  // 심방 추가 닫기
  const onClickCloseModal = async () => {
    if (saving.current) return;
    setIsModalShown(false);
    if (
      !targetVisitation.id ||
      targetVisitation.id === `temp-${targetMember.id}`
    ) {
      dispatch(setTargetVisitation(DEFAULT_VISITATION));
    } else {
      try {
        const response = await visitationsApi.getVisitation({
          churchId,
          visitationId: targetVisitation.id,
        });
        const prevVisitation = response.data.data;
        dispatch(setTargetVisitation(prevVisitation));
      } catch (error) {
        setThrownError(new Error(String(error)));
      }
    }
  };

  // 가족 추가 완료 버튼
  const onClickAddDone = async () => {
    if (saving.current) return;
    saving.current = true;
    setIsSaving(true);
    try {
      // 수정
      if (
        (targetVisitation.id.length > 3 &&
          targetVisitation.id.slice(0, 4) !== 'temp') ||
        !targetVisitation.id.length
      ) {
        await visitationsApi.editVisitation(
          { churchId, visitationId: targetVisitation.id },
          {
            status: targetVisitation.status || undefined,
            title: targetVisitation.title || undefined,
            inChargeId: targetVisitation.inChargeId || undefined,
            memberIds: targetVisitation.members.map((member) => member.id),
            startDate:
              getFullStringFromDate(
                getDateFromDateString(targetVisitation.startDate)
              ) || undefined,
            endDate:
              getFullStringFromDate(
                getDateFromDateString(targetVisitation.endDate)
              ) || undefined,
          }
        );

        await visitationsApi.editVisitationDetails(
          { churchId, visitationId: targetVisitation.id },
          {
            visitationContent:
              targetVisitation.visitationDetails[0].visitationContent,
            visitationPray:
              targetVisitation.visitationDetails[0].visitationPray,
          }
        );

        const reports = visitations.find(
          (visitation) => visitation.id === targetVisitation.id
        )?.reports;

        if (reports) {
          const receiverIds = reports.map((report) => report.receiver.id);

          const addReceiverIds = targetVisitation.receiverIds?.filter(
            (receiverId) => !receiverIds.includes(receiverId)
          );
          const deleteReceiverIds =
            receiverIds?.filter(
              (receiverId) =>
                !targetVisitation.receiverIds?.includes(receiverId)
            ) || [];

          if (addReceiverIds?.length > 0) {
            await visitationsApi.addReceivers(
              { churchId, visitationId: targetVisitation.id },
              { receiverIds: addReceiverIds }
            );
          }

          if (deleteReceiverIds?.length > 0) {
            await visitationsApi.deleteReceivers(
              { churchId, visitationId: targetVisitation.id },
              { receiverIds: deleteReceiverIds }
            );
          }
        }

        const response = await visitationsApi.getVisitation({
          churchId,
          visitationId: targetVisitation.id,
        });

        const newVisitation = response.data.data;

        const newVisitations = visitations.map((visitation) => {
          if (visitation.id === targetVisitation.id) {
            return newVisitation;
          } else {
            return visitation;
          }
        });

        dispatch(setTargetVisitation(newVisitation));
        setVisitations(newVisitations);
      }
      // 추가
      else {
        const response = await visitationsApi.createVisitation(
          {
            churchId,
          },
          {
            status: targetVisitation.status,
            visitationMethod: targetVisitation.visitationMethod,
            inChargeId: targetVisitation.inChargeId,
            startDate: getFullStringFromDate(
              getDateFromDateString(targetVisitation.startDate)
            ),
            endDate: getFullStringFromDate(
              getDateFromDateString(targetVisitation.endDate)
            ),
            visitationDetails: targetVisitation.visitationDetails,
            memberIds: targetVisitation.members.map((member) => member.id),
            title: targetVisitation.title,
            receiverIds: targetVisitation.receiverIds,
          }
        );

        const newVisitation = response.data.data;
        setVisitations([...visitations, newVisitation]);
        dispatch(setTargetVisitation(DEFAULT_VISITATION));
      }

      dispatch(setIsToastShown(true));
      dispatch(setToastText(t_popup('saveComplete')));
      dispatch(setToastBackgroundColor(BLACK));
      setIsModalShown(false);
    } catch (error) {
      if (error instanceof Error) {
        dispatch(setToastText(error.message));
        dispatch(setIsToastShown(true));
        dispatch(setToastBackgroundColor(DESTRUCTIVE.DEFAULT));
      } else {
        setThrownError(new Error(String(error)));
      }
    } finally {
      saving.current = false;
      setIsSaving(false);
    }
  };

  const onClickVisitation = async (visitation: Visitation) => {
    try {
      const response = await visitationsApi.getVisitation({
        churchId,
        visitationId: visitation.id,
      });

      const newVisitation = response.data.data;

      dispatch(setTargetVisitation(newVisitation));
      setIsInformationShown(true);
    } catch (error) {
      setThrownError(error instanceof Error ? error : new Error(String(error)));
    }
  };

  const onCloseVisitation = () => {
    if (saving.current) return;
    if (isModalShown) {
      void onClickCloseModal();
      return;
    }
    setIsInformationShown(false);
    dispatch(setTargetVisitation(DEFAULT_VISITATION));
  };

  // 업무 삭제하기
  const onClickDelete = async () => {
    try {
      await visitationsApi.deleteVisitation({
        churchId,
        visitationId: targetVisitation.id,
      });

      const newVisitations = visitations.filter(
        (visitation) => visitation.id !== targetVisitation.id
      );
      setVisitations(newVisitations);
    } catch (error) {
      setThrownError(error instanceof Error ? error : new Error(String(error)));
    } finally {
      dispatch(setTargetVisitation(DEFAULT_VISITATION));
    }
  };

  const LIMIT = 20;
  const fetchVisitations = async (
    nextPage = page,
    version = generation.current
  ) => {
    if (!targetMember.id || busy.current || (nextPage > 1 && !hasMore)) return;
    busy.current = true;
    setIsLoading(true);
    setLoadError(false);
    try {
      const response = await visitationsApi.getVisitations({
        churchId,
        memberId: targetMember.id,
        take: LIMIT,
        page: nextPage,
      });
      if (generation.current !== version) return;
      const next: Visitation[] = response.data.data || [];
      setVisitations((prev) =>
        nextPage === 1
          ? next
          : [
              ...prev,
              ...next.filter((v) => !prev.some((old) => old.id === v.id)),
            ]
      );
      setHasMore(response.data.hasMore ?? next.length === LIMIT);
      setPage(nextPage + 1);
    } catch {
      if (generation.current === version) setLoadError(true);
    } finally {
      if (generation.current === version) {
        busy.current = false;
        setIsLoading(false);
      }
    }
  };
  useEffect(() => {
    const version = ++generation.current;
    busy.current = false;
    setVisitations([]);
    setPage(1);
    setHasMore(true);
    void fetchVisitations(1, version);
    return () => {
      generation.current++;
    };
  }, [targetMember.id, churchId]);
  const onScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const div = event.currentTarget;
    if (div.scrollHeight - div.scrollTop <= div.clientHeight + 10)
      void fetchVisitations();
  };

  const onChangeStatus = async (status: TASK_STATUS) => {
    if (saving.current) return;
    saving.current = true;
    try {
      await visitationsApi.editVisitation(
        { churchId, visitationId: targetVisitation.id },
        { status }
      );
      dispatch(setTargetVisitation({ ...targetVisitation, status }));
      setVisitations((prev) =>
        prev.map((v) => (v.id === targetVisitation.id ? { ...v, status } : v))
      );
    } catch {
      dispatch(setToastText(m('saveFailed')));
      dispatch(setToastBackgroundColor(DESTRUCTIVE.DEFAULT));
      dispatch(setIsToastShown(true));
    } finally {
      saving.current = false;
    }
  };

  useEffect(() => {
    if (!getIsWellFormedTitle(targetVisitation.title)) {
      setIsSaveEnabled(false);
      return;
    }
    if (targetVisitation.members.length === 0) {
      setIsSaveEnabled(false);
      return;
    }
    if (targetVisitation.inChargeId === BLANK) {
      setIsSaveEnabled(false);
      return;
    }
    if (!targetVisitation.startDate || !targetVisitation.endDate) {
      setIsSaveEnabled(false);
      return;
    }

    setIsSaveEnabled(true);
  }, [targetVisitation]);

  const props = {
    scrollRef,
    isModalShown,
    isInformationShown,
    isSaveEnabled: isSaveEnabled && !isSaving,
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
    isLoading,
    loadError,
    hasMore,
    onLoadMore: () => {
      void fetchVisitations();
    },
  };

  return (
    <>
      <MemberVisitationListView {...props} />
    </>
  );
};

export default MemberVisitationList;
