import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/redux/store';
import {
  advanceToNextCursor,
  fetchMembers,
  setMemberCursor,
  setMembers,
} from '@/redux/reducers/filter/member-filter-reducer';

import { MembersApi } from '@/api/members/members.api';
import MemberListView from './member-list.view';
import { DEFAULT_MEMBER, Member } from '@mokjang/models';
import { setTargetMember } from '@/redux/reducers/target/target-member-reducer';
import { uploadFilesToSupabase } from '@/utils/upload';
import { BLACK, BLANK, CONCEALED, DESTRUCTIVE } from '@mokjang/constants';
import { getDateFromDateString, getDateStringFromDate } from '@mokjang/utils';
import {
  setIsToastShown,
  setToastBackgroundColor,
  setToastText,
} from '@/redux/reducers/toast-popup-reducer';
import { useScopedI18n } from '../../../../../locales/client';
import { deleteFilesFromSupabase } from '@/utils/delete';

type MemberListProps = {
  isNewMember?: boolean;
};

const MemberList = ({ isNewMember }: MemberListProps) => {
  const membersApi = new MembersApi(false);
  const dispatch = useDispatch<AppDispatch>();
  const churchId: string = useSelector(
    (state: RootState) => state.church.churchId
  );

  const {
    members,
    memberFilter,
    memberSortBy,
    memberSortDirection,
    nextCursor,
    hasMore,
    loading,
  } = useSelector((state: RootState) => state.memberFilter);

  const { targetMember } = useSelector(
    (state: RootState) => state.targetMember
  );

  const t_popup = useScopedI18n('popup');
  const m = useScopedI18n('mobilePeople');
  const [isSaving, setIsSaving] = useState(false);
  const saving = useRef(false);
  const loadingMore = useRef(false);
  const originalMember = useRef<Member | null>(null);

  const [thrownError, setThrownError] = useState<Error | null>(null);
  if (thrownError) {
    throw thrownError;
  }

  // 교인 상세정보 팝업 On/Off
  const [isMemberInformationShown, setIsMemberInformationShown] =
    useState<boolean>(false);

  // 데이터 로딩 상태
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // 삭제 확인 팝업
  const [isPopupShown, setIsPopupShown] = useState<boolean>(false);

  // 개인정보 수정 모달
  const [isEditShown, setIsEditShown] = useState<boolean>(false);

  // 임시 프로필 이미지
  const [profileImage, setProfileImage] = useState<File | null | undefined>(
    null
  );

  const onChangeProfileImage = (
    image: File | null | undefined,
    thumb?: string
  ) => {
    setProfileImage(image);

    if (!image) {
      dispatch(setTargetMember({ ...targetMember, profileImageUrl: BLANK }));
    }

    if (thumb) {
      dispatch(setTargetMember({ ...targetMember, profileImageUrl: thumb }));
    }
  };

  const onClickConfirmOpen = () => {
    setIsPopupShown(true);
  };

  const onClickConfirmClose = () => {
    setIsPopupShown(false);
  };

  // 무한 스크롤: hasMore/nextCursor 기반
  const loadMembers = async () => {
    if (loadingMore.current || loading) return;
    if (!hasMore) return; // 더 불러올 데이터 없음
    loadingMore.current = true;
    setIsLoading(true);
    try {
      if (nextCursor) {
        dispatch(advanceToNextCursor()); // memberCursor = nextCursor
      }
      await dispatch(fetchMembers()).unwrap();
    } catch {
      // The list renders the rejected request and preserves loaded rows.
    } finally {
      loadingMore.current = false;
      setIsLoading(false);
    }
  };

  // 필터/정렬/신규등록 플래그 변경 시: 커서 초기화 후 재조회
  useEffect(() => {
    dispatch(setMemberCursor(BLANK));
    const request = dispatch(fetchMembers());
    return () => request.abort();
  }, [dispatch, memberFilter, memberSortBy, memberSortDirection, isNewMember]);

  // 목록에서 교인을 선택하여 상세 페이지로 이동
  const onClickMemberItem = async (memberId: string) => {
    try {
      const response = await membersApi.getMember({ churchId, memberId });
      const member = response.data.data;

      dispatch(setTargetMember(member)); // (중복 제거)
      setIsMemberInformationShown(true);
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

  // 상세 페이지 종료
  const onClickClose = () => {
    if (saving.current) return;
    if (isEditShown) {
      onClickEditClose();
      return;
    }
    setIsMemberInformationShown(false);
    dispatch(setTargetMember(DEFAULT_MEMBER));
  };

  // 교인 삭제하기
  const onClickDelete = async () => {
    try {
      await membersApi.deleteMember({
        churchId,
        memberId: targetMember.id,
      });

      // 커서 초기화 후 다시 로드
      await dispatch(setMemberCursor(BLANK));
      await dispatch(fetchMembers());
    } catch (error) {
      setThrownError(error instanceof Error ? error : new Error(String(error)));
    } finally {
      dispatch(setTargetMember(DEFAULT_MEMBER));
      setIsMemberInformationShown(false);
    }
  };

  const onClickEditOpen = () => {
    originalMember.current = targetMember;
    setProfileImage(null);
    setIsEditShown(true);
  };

  const onClickEditClose = () => {
    if (saving.current) return;
    setIsEditShown(false);
    setProfileImage(null);
    if (originalMember.current)
      dispatch(setTargetMember(originalMember.current));
  };

  const onClickEditDone = async () => {
    if (saving.current) return;
    saving.current = true;
    setIsSaving(true);
    const previousImageUrl = originalMember.current?.profileImageUrl;
    try {
      let updatedMember = { ...targetMember };

      // 프로필 이미지를 불러왔음
      if (profileImage) {
        const uploadedUrls = await uploadFilesToSupabase([profileImage], {
          bucket: 'profile',
          prefix: `church/${churchId}/member`,
        });
        const uploadedUrl = uploadedUrls[0];
        if (uploadedUrl) {
          updatedMember = { ...targetMember, profileImageUrl: uploadedUrl };
          dispatch(setTargetMember(updatedMember));
        }
      }
      // 프로필 이미지 삭제
      else if (profileImage === undefined) {
        updatedMember = { ...targetMember, profileImageUrl: BLANK };
        dispatch(setTargetMember(updatedMember));
      }
      // 프로필 이미지 변화 없음

      await membersApi
        .editMember(
          { churchId, memberId: targetMember.id },
          {
            name: updatedMember.name || undefined,
            mobilePhone:
              updatedMember.mobilePhone?.replace(/\D/g, '') || undefined,
            profileImageUrl: updatedMember.profileImageUrl
              ? updatedMember.profileImageUrl
              : profileImage === undefined
                ? BLANK
                : undefined,
            birth: updatedMember.birth
              ? getDateStringFromDate(
                  getDateFromDateString(updatedMember.birth)
                ) || undefined
              : undefined,
            isLunar: updatedMember.isLunar,
            isLeafMonth: updatedMember.isLeafMonth,
            gender: updatedMember.gender || undefined,
            occupation: updatedMember.occupation || undefined,
            school: updatedMember.school || undefined,
            address: updatedMember.address || undefined,
            detailAddress: updatedMember.detailAddress || undefined,
            registeredAt: updatedMember.registeredAt
              ? getDateStringFromDate(
                  getDateFromDateString(updatedMember.registeredAt)
                ) || undefined
              : undefined,
            baptism: updatedMember.baptism || undefined,
            marriage:
              updatedMember.marriage !== CONCEALED
                ? updatedMember.marriage
                : undefined,
            detailMarriage:
              updatedMember.detailMarriage !== CONCEALED
                ? updatedMember.detailMarriage
                : undefined,
            vehicleNumber:
              updatedMember.vehicleNumber.filter(
                (number) => number.length > 0
              ) || undefined,
          }
        )
        .then((response) => {
          const newMember = response.data.data;
          dispatch(setTargetMember(newMember));
          const newMembers = members.map((m) => {
            if (m.id === targetMember.id) {
              return newMember;
            } else {
              return m;
            }
          });
          dispatch(setMembers(newMembers));
          // dispatch(fetchMembers());

          originalMember.current = newMember;
          setProfileImage(null);
          setIsEditShown(false);
          dispatch(setToastText(t_popup('saveComplete')));
          dispatch(setToastBackgroundColor(BLACK));
          dispatch(setIsToastShown(true));
          if (
            profileImage !== null &&
            previousImageUrl &&
            previousImageUrl !== newMember.profileImageUrl
          ) {
            void deleteFilesFromSupabase([previousImageUrl]).catch(
              () => undefined
            );
          }
        });
    } catch {
      dispatch(setToastText(m('saveFailed')));
      dispatch(setToastBackgroundColor(DESTRUCTIVE.DEFAULT));
      dispatch(setIsToastShown(true));
    } finally {
      saving.current = false;
      setIsSaving(false);
    }
  };

  useEffect(() => {
    setIsPopupShown(false);
  }, [targetMember]);

  // (삭제) memberPage 의존 이펙트 — 커서 방식으로 대체했으므로 필요 없음

  const props = {
    list: {
      members,
      onClickMemberItem,
      loadMembers,
    },
    information: {
      isMemberInformationShown,
      isSaving,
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
      onChangeProfileImage,
    },
  };

  return (
    <>
      <MemberListView {...props} />
    </>
  );
};

export default MemberList;
