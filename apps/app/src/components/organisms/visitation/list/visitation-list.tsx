import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import {
  fetchVisitations,
  setVisitationPage,
  setVisitations,
} from '@/redux/reducers/filter/visitation-filter-reducer';

import VisitationListView from './visitation-list.view';
import {
  DEFAULT_VISITATION,
  NOTIFICATION_DOMAIN,
  Visitation,
} from '@mokjang/models';
import { setTargetVisitation } from '@/redux/reducers/target/target-visitation-reducer';
import {
  setIsToastShown,
  setToastBackgroundColor,
  setToastText,
} from '@/redux/reducers/toast-popup-reducer';
import { useScopedI18n } from '../../../../../locales/client';
import { VisitationsApi } from '@/api/visitations/visitations.api';
import {
  getDateFromDateString,
  getFullStringFromDate,
  getIsWellFormedTitle,
} from '@mokjang/utils';
import {
  BLACK,
  BLANK,
  DESTRUCTIVE,
  HEADER_BAR,
  TASK_STATUS,
} from '@mokjang/constants';
import { closeModal } from '@/redux/reducers/modal-reducer';

type VisitationListProps = {
  headerType?: HEADER_BAR;
};

const VisitationList = ({ headerType }: VisitationListProps) => {
  const visitationApi = new VisitationsApi(false);
  const dispatch = useDispatch<AppDispatch>();
  const churchId: string = useSelector(
    (state: RootState) => state.church.churchId
  );
  const {
    visitations,
    visitationPage,
    visitationFilter,
    visitationOrderBy,
    visitationOrderDirection,
    loading,
    hasMore,
  } = useSelector((state: RootState) => state.visitationFilter);
  const { targetVisitation } = useSelector(
    (state: RootState) => state.targetVisitation
  );

  const t_popup = useScopedI18n('popup');
  const m = useScopedI18n('mobileVisits');
  const [isSaving, setIsSaving] = useState(false);
  const saving = useRef(false);
  const loadingMore = useRef(false);
  const originalVisitation = useRef<Visitation | null>(null);

  const modal = useSelector((state: RootState) => state.modal);

  const [thrownError, setThrownError] = useState<Error | null>(null);
  if (thrownError) {
    throw thrownError;
  }

  // 교인 상세정보 팝업 On/Off
  const [isVisitationInformationShown, setIsVisitationInformationShown] =
    useState<boolean>(false);

  const [isSaveEnabled, setIsSaveEnabled] = useState<boolean>(false);

  // 데이터 로딩 상태
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // 삭제 확인 팝업
  const [isPopupShown, setIsPopupShown] = useState<boolean>(false);

  // 개인정보 수정 모달
  const [isEditShown, setIsEditShown] = useState<boolean>(false);

  const onClickConfirmOpen = () => {
    setIsPopupShown(true);
  };

  const onClickConfirmClose = () => {
    setIsPopupShown(false);
  };

  // 무한 스크롤로 데이터 추가 로드
  const loadVisitations = async () => {
    if (loadingMore.current || loading || !hasMore) return;
    loadingMore.current = true;
    setIsLoading(true);
    try {
      dispatch(setVisitationPage(visitationPage + 1));
      await dispatch(fetchVisitations({ headerType })).unwrap();
    } catch {
      // Rejected requests are shown in the list with a retry action.
    } finally {
      loadingMore.current = false;
      setIsLoading(false);
    }
  };

  useEffect(() => {
    dispatch(setVisitationPage(1));
    const request = dispatch(fetchVisitations({ headerType }));
    return () => request.abort();
  }, [
    dispatch,
    visitationFilter,
    visitationOrderBy,
    visitationOrderDirection,
    headerType,
  ]);

  // 목록에서 교인을 선택하여 상세 페이지로 이동
  const onClickVisitationItem = async (visitationId: string) => {
    try {
      const response = await visitationApi.getVisitation({
        churchId,
        visitationId,
      });
      const visitation = response.data.data;

      dispatch(setTargetVisitation({ ...visitation }));
      setIsVisitationInformationShown(true);
    } catch (error) {
      setThrownError(error instanceof Error ? error : new Error(String(error)));
    }
  };

  // 상세 페이지 종료
  const onClickClose = () => {
    if (saving.current) return;
    if (isEditShown) {
      onClickEditClose();
      return;
    }
    setIsVisitationInformationShown(false);
    dispatch(setTargetVisitation(DEFAULT_VISITATION));
    dispatch(closeModal());
  };

  // 업무 삭제하기
  const onClickDelete = async () => {
    try {
      await visitationApi.deleteVisitation({
        churchId,
        visitationId: targetVisitation.id,
      });

      // 초기화 후 다시 로드
      dispatch(setVisitationPage(1));
      // 삭제 후 재로딩
      await dispatch(fetchVisitations({ headerType }));
    } catch (error) {
      setThrownError(error instanceof Error ? error : new Error(String(error)));
    } finally {
      dispatch(setTargetVisitation(DEFAULT_VISITATION));
      setIsVisitationInformationShown(false);
    }
  };

  const onClickEditOpen = () => {
    originalVisitation.current = targetVisitation;
    dispatch(
      setTargetVisitation({
        ...targetVisitation,
        receiverIds:
          targetVisitation.reports?.map((report) => report.receiver.id) || [],
      })
    );
    setIsEditShown(true);
  };

  const onClickEditClose = () => {
    if (saving.current) return;
    setIsEditShown(false);
    if (originalVisitation.current)
      dispatch(setTargetVisitation(originalVisitation.current));
  };

  const onClickEditDone = async () => {
    const prevVisitation =
      originalVisitation.current ||
      visitations.find((v) => v.id === targetVisitation.id);
    if (!prevVisitation || saving.current) return;
    saving.current = true;
    setIsSaving(true);
    try {
      const diffPayload = {
        status:
          targetVisitation.status !== prevVisitation.status
            ? targetVisitation.status
            : undefined,
        title:
          targetVisitation.title !== prevVisitation.title
            ? targetVisitation.title
            : undefined,
        inChargeId:
          targetVisitation.inChargeId !== prevVisitation.inChargeId
            ? targetVisitation.inChargeId
            : undefined,
        startDate:
          targetVisitation.startDate !== prevVisitation.startDate
            ? getFullStringFromDate(
                getDateFromDateString(targetVisitation.startDate)
              )
            : undefined,
        endDate:
          targetVisitation.endDate !== prevVisitation.endDate
            ? getFullStringFromDate(
                getDateFromDateString(targetVisitation.endDate)
              )
            : undefined,
        memberIds:
          JSON.stringify(targetVisitation.members.map((m) => m.id).sort()) !==
          JSON.stringify(prevVisitation.members.map((m) => m.id).sort())
            ? targetVisitation.members.map((m) => m.id)
            : undefined,
      };

      // 변경된 필드만 전송
      await visitationApi.editVisitation(
        { churchId, visitationId: targetVisitation.id },
        diffPayload
      );

      await visitationApi.editVisitationDetails(
        { churchId, visitationId: targetVisitation.id },
        {
          visitationContent:
            targetVisitation.visitationDetails[0]?.visitationContent || BLANK,
          visitationPray:
            targetVisitation.visitationDetails[0]?.visitationPray || BLANK,
        }
      );

      const prevResponse = await visitationApi.getVisitation({
        churchId,
        visitationId: targetVisitation.id,
      });

      const prev: Visitation = prevResponse.data.data;

      const reports = prev?.reports;

      const receiverIds = reports?.map((report) => report.receiver.id) || [];

      const addReceiverIds = targetVisitation.receiverIds?.filter(
        (receiverId) => !receiverIds.includes(receiverId)
      );
      const deleteReceiverIds =
        receiverIds?.filter(
          (receiverId) => !targetVisitation.receiverIds?.includes(receiverId)
        ) || [];

      if (addReceiverIds?.length > 0) {
        await visitationApi.addReceivers(
          {
            churchId,
            visitationId: targetVisitation.id,
          },
          { receiverIds: addReceiverIds }
        );
      }

      if (deleteReceiverIds?.length > 0) {
        await visitationApi.deleteReceivers(
          {
            churchId,
            visitationId: targetVisitation.id,
          },
          { receiverIds: deleteReceiverIds }
        );
      }

      const response = await visitationApi.getVisitation({
        churchId,
        visitationId: targetVisitation.id,
      });

      const newVisitation = response.data.data;
      dispatch(setTargetVisitation(newVisitation));
      dispatch(fetchVisitations({ headerType }));
      setIsEditShown(false);

      dispatch(setIsToastShown(true));
      dispatch(setToastText(t_popup('saveComplete')));
      dispatch(setToastBackgroundColor(BLACK));
    } catch {
      dispatch(setToastText(m('saveFailed')));
      dispatch(setToastBackgroundColor(DESTRUCTIVE.DEFAULT));
      dispatch(setIsToastShown(true));
    } finally {
      saving.current = false;
      setIsSaving(false);
    }
  };

  // ===== status =====

  const onChangeStatus = async (status: TASK_STATUS) => {
    if (saving.current) return;
    saving.current = true;
    try {
      await visitationApi.editVisitation(
        { churchId, visitationId: targetVisitation.id },
        { status }
      );
      dispatch(setTargetVisitation({ ...targetVisitation, status }));
      dispatch(
        setVisitations(
          visitations.map((v) =>
            v.id === targetVisitation.id ? { ...v, status } : v
          )
        )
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
    setIsPopupShown(false);
  }, [targetVisitation]);

  useEffect(() => {
    if (!getIsWellFormedTitle(targetVisitation.title)) {
      setIsSaveEnabled(false);
      return;
    }
    if (
      !targetVisitation.members?.length ||
      targetVisitation.inChargeId === BLANK
    ) {
      setIsSaveEnabled(false);
      return;
    }
    if (!targetVisitation.startDate || !targetVisitation.endDate) {
      setIsSaveEnabled(false);
      return;
    }

    setIsSaveEnabled(true);
  }, [targetVisitation]);

  useEffect(() => {
    if (
      !modal.open ||
      modal.type !== NOTIFICATION_DOMAIN.VISITATION ||
      !modal.id
    )
      return;

    (async () => {
      try {
        const res = await visitationApi.getVisitation({
          churchId,
          visitationId: modal.id as string,
        });
        const visitation = res.data.data;

        // 상세에 필요한 데이터 저장 + 상세 패널 오픈
        dispatch(setTargetVisitation(visitation));
        setIsVisitationInformationShown(true);

        dispatch(closeModal());
      } catch (error) {
        dispatch(closeModal());
        if (error instanceof Error) {
          dispatch(setToastText(error.message));
          dispatch(setToastBackgroundColor(DESTRUCTIVE.DEFAULT));
          dispatch(setIsToastShown(true));
        } else {
          setThrownError(new Error(String(error)));
        }
      }
    })();
  }, [modal.open, modal.type, modal.id, churchId]);

  const props = {
    list: {
      visitations,
      headerType,
      onClickVisitationItem,
      loadVisitations,
    },
    information: {
      isSaveEnabled,
      isSaving,
      isVisitationInformationShown,
      isLoading,
      isPopupShown,
      isEditShown,
      onClickEditOpen,
      onClickEditClose,
      onClickEditDone,
      onClickClose,
      onClickDelete,
      onClickConfirmOpen,
      onClickConfirmClose,
      onChangeStatus,
    },
  };

  return (
    <>
      <VisitationListView {...props} />
    </>
  );
};

export default VisitationList;
