import styled from 'styled-components';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  ALL,
  BAPTISM,
  BLANK,
  CONCEALED,
  MARRIAGE,
  MEMBER,
  ORDER_DIRECTION,
} from '@mokjang/constants';
import { CustomPopup, ProfileImage } from '@mokjang/components';
import { getFormattedPhone } from '@mokjang/utils';
import { AppDispatch, RootState } from '@/redux/store';
import {
  fetchMembers,
  INITIAL_MEMBER_FILTER,
  setMemberCursor,
  setMemberFilter,
  setMemberSortBy,
  setMemberSortDirection,
} from '@/redux/reducers/filter/member-filter-reducer';
import { useI18n, useScopedI18n } from '../../../../../locales/client';
import { getGroup } from '@/utils/group';
import SelectGroupHierarchy from '@/components/organisms/group/select-group-hierarchy';
import { MemberTableProps } from './member-table';
import {
  MobileButton,
  MobileDomain,
  MobileField,
  MobilePickerTrigger,
  MobileForm,
  MobileHint,
  MobileMessage,
  MobileRecord,
  MobileToolbar,
} from '../../common/mobile-domain.styles';

const GroupFilterRow = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: end;
  gap: 12px;
  margin: 20px 0;
`;

export default function MobileMemberList({
  onClickMemberItem,
  loadMembers,
}: MemberTableProps) {
  const t = useI18n();
  const m = useScopedI18n('mobilePeople');
  const dispatch = useDispatch<AppDispatch>();
  const {
    members,
    memberFilter,
    memberSortDirection,
    loading,
    error,
    hasMore,
  } = useSelector((s: RootState) => s.memberFilter);
  const { groups, officers } = useSelector((s: RootState) => s.church);
  const [search, setSearch] = useState(memberFilter.search);
  const [groupOpen, setGroupOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [draft, setDraft] = useState(memberFilter);
  useEffect(() => {
    setSearch(memberFilter.search);
  }, [memberFilter.search]);
  useEffect(() => {
    if (search.trim() === memberFilter.search) return;
    const timer = setTimeout(
      () =>
        dispatch(setMemberFilter({ ...memberFilter, search: search.trim() })),
      400
    );
    return () => clearTimeout(timer);
  }, [search, memberFilter, dispatch]);
  const reset = () => {
    setSearch(BLANK);
    dispatch(setMemberFilter({ ...INITIAL_MEMBER_FILTER }));
  };
  const groupName =
    memberFilter.groupId === null
      ? t('noGroup')
      : getGroup(memberFilter.groupId || BLANK, groups)?.name || m('allGroups');
  const toggleOfficer = (id: string, checked: boolean) =>
    setDraft({
      ...draft,
      officerIds: checked
        ? [...draft.officerIds, id]
        : draft.officerIds.filter((v) => v !== id),
    });
  return (
    <MobileDomain aria-label={t('member')}>
      <MobileHint>{m('searchIntro')}</MobileHint>
      <MobileField style={{ marginTop: 20 }}>
        {m('searchLabel')}
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={m('searchPlaceholder')}
          autoComplete="off"
        />
      </MobileField>
      <GroupFilterRow>
        <MobileField>
          {t('group')}
          <MobilePickerTrigger
            type="button"
            aria-haspopup="dialog"
            onClick={() => setGroupOpen(true)}
          >
            <span>{groupName}</span>
          </MobilePickerTrigger>
        </MobileField>
        <MobileButton
          type="button"
          onClick={() => {
            setDraft(memberFilter);
            setFilterOpen(true);
          }}
        >
          {m('filters')}
        </MobileButton>
      </GroupFilterRow>
      <MobileToolbar>
        <MobileHint aria-live="polite">
          {m('loadedCount', { count: members.length })}
        </MobileHint>
        <MobileButton
          type="button"
          onClick={() => {
            dispatch(setMemberSortBy(MEMBER.NAME));
            dispatch(
              setMemberSortDirection(
                memberSortDirection === ORDER_DIRECTION.ASC
                  ? ORDER_DIRECTION.DESC
                  : ORDER_DIRECTION.ASC
              )
            );
          }}
        >
          {m('nameOrder')}{' '}
          {memberSortDirection === ORDER_DIRECTION.ASC ? '↑' : '↓'}
        </MobileButton>
      </MobileToolbar>
      {error ? (
        <MobileMessage role="alert" $error>
          {m('loadFailed')}
          <MobileButton
            type="button"
            disabled={loading}
            onClick={() => {
              dispatch(setMemberCursor(BLANK));
              dispatch(fetchMembers());
            }}
          >
            {m('retry')}
          </MobileButton>
        </MobileMessage>
      ) : (
        <>
          {members.map((member) => (
            <MobileRecord
              type="button"
              key={member.id}
              onClick={() => onClickMemberItem(member.id)}
            >
              <ProfileImage
                value={member.profileImageUrl || BLANK}
                width={48}
                height={48}
              />
              <div>
                <strong>{member.name}</strong>
                <small>
                  {[member.officer?.name, member.group?.name || t('noGroup')]
                    .filter(Boolean)
                    .join(' · ')}
                </small>
                <span>
                  {member.mobilePhone === CONCEALED
                    ? t(CONCEALED)
                    : getFormattedPhone(member.mobilePhone)}
                </span>
              </div>
              <span aria-hidden="true">›</span>
            </MobileRecord>
          ))}
          {!loading && !members.length && (
            <MobileMessage>
              <h2>{m('noMembers')}</h2>
              <MobileHint>{m('emptyHint')}</MobileHint>
              <MobileButton type="button" onClick={reset}>
                {m('resetFilters')}
              </MobileButton>
            </MobileMessage>
          )}
        </>
      )}
      {loading && <MobileMessage role="status">{m('loading')}</MobileMessage>}
      {hasMore && !error && (
        <MobileButton
          type="button"
          style={{ width: '100%', marginTop: 20 }}
          disabled={loading}
          onClick={() => void loadMembers()}
        >
          {m('loadMore')}
        </MobileButton>
      )}
      {groupOpen && (
        <CustomPopup
          isShow
          onClickClose={() => setGroupOpen(false)}
          onClickCancel={() => setGroupOpen(false)}
          cancelText={t('button.close')}
          headerTitle={t('group')}
          width={400}
          height={600}
        >
          <MobileForm>
            <MobileButton
              type="button"
              onClick={() => {
                dispatch(setMemberFilter({ ...memberFilter, groupId: ALL }));
                setGroupOpen(false);
              }}
            >
              {m('allGroups')}
            </MobileButton>
            <SelectGroupHierarchy
              isDefaultOpen
              onChange={(groupId) => {
                dispatch(setMemberFilter({ ...memberFilter, groupId }));
                setGroupOpen(false);
              }}
            />
          </MobileForm>
        </CustomPopup>
      )}
      {filterOpen && (
        <CustomPopup
          isShow
          headerTitle={m('filters')}
          onClickClose={() => setFilterOpen(false)}
          onClickCancel={() => {
            setDraft({ ...INITIAL_MEMBER_FILTER });
          }}
          cancelText={m('reset')}
          doneText={m('applyFilters')}
          onClickDone={() => {
            dispatch(setMemberFilter(draft));
            setFilterOpen(false);
          }}
          width={440}
          height={680}
        >
          <MobileForm>
            <section>
              <h2>{t('officer')}</h2>
              {officers.map((officer) => (
                <label
                  key={officer.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    minHeight: 44,
                    gap: 12,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={draft.officerIds.includes(officer.id)}
                    onChange={(e) =>
                      toggleOfficer(officer.id, e.target.checked)
                    }
                  />
                  {officer.name}
                </label>
              ))}
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  minHeight: 44,
                  gap: 12,
                }}
              >
                <input
                  type="checkbox"
                  checked={draft.officerIds.includes(null)}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      officerIds: e.target.checked
                        ? [...draft.officerIds, null]
                        : draft.officerIds.filter((v) => v !== null),
                    })
                  }
                />
                {t('officerNone')}
              </label>
            </section>
            <MobileField>
              {t('baptism')}
              <select
                value={draft.baptismStatuses[0] || BLANK}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    baptismStatuses: e.target.value
                      ? [e.target.value as BAPTISM]
                      : [],
                  })
                }
              >
                <option value="">{t('all')}</option>
                {Object.values(BAPTISM).map((value) => (
                  <option key={value} value={value}>
                    {t(value)}
                  </option>
                ))}
              </select>
            </MobileField>
            <MobileField>
              {t('marriage')}
              <select
                value={draft.marriageStatuses[0] || BLANK}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    marriageStatuses: e.target.value
                      ? [
                          e.target.value as NonNullable<
                            (typeof draft.marriageStatuses)[number]
                          >,
                        ]
                      : [],
                  })
                }
              >
                <option value="">{t('all')}</option>
                {Object.values(MARRIAGE).map((value) => (
                  <option key={value} value={value}>
                    {t(value)}
                  </option>
                ))}
              </select>
            </MobileField>
            {(
              [
                'birthFrom',
                'birthTo',
                'registeredFrom',
                'registeredTo',
              ] as const
            ).map((key) => (
              <MobileField key={key}>
                {m(key)}
                <input
                  type="date"
                  value={draft[key]}
                  onChange={(e) =>
                    setDraft({ ...draft, [key]: e.target.value })
                  }
                />
              </MobileField>
            ))}
          </MobileForm>
        </CustomPopup>
      )}
    </MobileDomain>
  );
}
