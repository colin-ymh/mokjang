import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { BLANK, MEMBER, ORDER_DIRECTION } from '@mokjang/constants';
import { CustomPopup, ProfileImage } from '@mokjang/components';
import { ChurchUser, Group, Member } from '@mokjang/models';
import { ManagersApi } from '@/api/managers/managers.api';
import { RootState } from '@/redux/store';
import { MembersApi } from '@/api/members/members.api';
import { MemberDropdownType } from '@/components/atoms/common/dropdown/member-dropdown-item';
import { useI18n, useScopedI18n } from '../../../../locales/client';
import {
  MobileButton,
  MobileField,
  MobileForm,
  MobileHint,
  MobileMessage,
  MobileRecord,
} from './mobile-domain.styles';

function groupOptions(groups: Group[], depth = 0): React.ReactNode[] {
  return groups.flatMap((group) => [
    <option value={group.id || BLANK} key={group.id}>
      {'　'.repeat(depth)}
      {group.name}
    </option>,
    ...groupOptions(group.childGroups || [], depth + 1),
  ]);
}

type Props = {
  title: string;
  selected: MemberDropdownType[];
  multiple?: boolean;
  isManager?: boolean;
  onChange: (values: MemberDropdownType[]) => void;
  onClose: () => void;
};
export default function MobileMemberPicker({
  title,
  selected,
  multiple = false,
  isManager = false,
  onChange,
  onClose,
}: Props) {
  const t = useI18n();
  const m = useScopedI18n('mobilePeople');
  const { churchId, groups } = useSelector((s: RootState) => s.church);
  const [values, setValues] = useState(selected);
  const [search, setSearch] = useState(BLANK);
  const [groupId, setGroupId] = useState(BLANK);
  const [members, setMembers] = useState<Member[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const generation = useRef(0);
  const busy = useRef(false);
  const requestPage = useCallback(
    async (next?: string) => {
      if (isManager) {
        const page = next ? Number(next) : 1;
        const response = await new ManagersApi(false).getManagers({
          churchId,
          name: search.trim(),
          page,
          take: 30,
        });
        const users: ChurchUser[] = response.data.data;
        return {
          data: {
            data: users.map((user) => user.member),
            hasMore: users.length === 30,
            nextCursor: String(page + 1),
          },
        };
      }
      return new MembersApi(false).getMembersV2({
        churchId,
        search: search.trim(),
        groupId: groupId || undefined,
        cursor: next,
        sortBy: MEMBER.NAME,
        sortDirection: ORDER_DIRECTION.ASC,
        displayColumns: [MEMBER.GROUP, MEMBER.OFFICER],
        limit: 30,
      });
    },
    [churchId, search, groupId, isManager]
  );
  useEffect(() => {
    const version = ++generation.current;
    setLoading(true);
    setError(false);
    setMembers([]);
    setCursor(null);
    busy.current = true;
    const timer = setTimeout(async () => {
      try {
        const response = await requestPage();
        if (generation.current !== version) return;
        setMembers(response.data.data);
        setCursor(
          response.data.hasMore ? response.data.nextCursor || null : null
        );
      } catch {
        if (generation.current === version) setError(true);
      } finally {
        if (generation.current === version) {
          setLoading(false);
          busy.current = false;
        }
      }
    }, 350);
    return () => {
      clearTimeout(timer);
      generation.current = version + 1;
    };
  }, [requestPage, retry]);
  const loadMore = async () => {
    if (!cursor || busy.current) return;
    busy.current = true;
    setLoading(true);
    setError(false);
    const version = generation.current;
    try {
      const response = await requestPage(cursor);
      if (version !== generation.current) return;
      const next: Member[] = response.data.data;
      setMembers((prev) => [
        ...prev,
        ...next.filter((member) => !prev.some((p) => p.id === member.id)),
      ]);
      setCursor(
        response.data.hasMore ? response.data.nextCursor || null : null
      );
    } catch {
      if (version === generation.current) setError(true);
    } finally {
      if (version === generation.current) {
        busy.current = false;
        setLoading(false);
      }
    }
  };
  const toggle = (member: Member) => {
    const item: MemberDropdownType = {
      value: member.id,
      title: member.name,
      profileImage: member.profileImageUrl,
      officer: member.officer?.name,
    };
    setValues((prev) =>
      prev.some((v) => v.value === member.id)
        ? prev.filter((v) => v.value !== member.id)
        : multiple
          ? [...prev, item]
          : [item]
    );
  };
  return (
    <CustomPopup
      isShow
      width={460}
      height={700}
      headerTitle={title}
      onClickClose={onClose}
      onClickCancel={onClose}
      cancelText={t('button.cancel')}
      doneText={m('selectCount', { count: values.length })}
      onClickDone={() => {
        onChange(values);
        onClose();
      }}
    >
      <MobileForm>
        <MobileField>
          {m('searchLabel')}
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={m('searchPlaceholder')}
          />
        </MobileField>
        {!isManager && (
          <MobileField>
            {t('group')}
            <select
              value={groupId}
              onChange={(e) => setGroupId(e.target.value)}
            >
              <option value="">{m('allGroups')}</option>
              {groupOptions(groups)}
            </select>
          </MobileField>
        )}
        <MobileHint>{m('selectedCount', { count: values.length })}</MobileHint>
        {values.length > 0 && (
          <div>
            {values.map((value) => (
              <MobileButton
                type="button"
                key={value.value}
                onClick={() =>
                  setValues((prev) =>
                    prev.filter((v) => v.value !== value.value)
                  )
                }
                aria-label={m('removePerson', { name: value.title })}
              >
                {value.title} ×
              </MobileButton>
            ))}
          </div>
        )}
        <div>
          {members.map((member) => (
            <MobileRecord
              type="button"
              aria-pressed={values.some((v) => v.value === member.id)}
              key={member.id}
              onClick={() => toggle(member)}
            >
              <ProfileImage
                value={member.profileImageUrl}
                width={44}
                height={44}
              />
              <div>
                <strong>{member.name}</strong>
                <small>{member.group?.name || t('noGroup')}</small>
              </div>
              <span aria-hidden="true">
                {values.some((v) => v.value === member.id) ? '✓' : '○'}
              </span>
            </MobileRecord>
          ))}
        </div>
        {loading && <MobileMessage role="status">{m('loading')}</MobileMessage>}
        {error && (
          <MobileMessage role="alert" $error>
            {m('loadFailed')}
            <MobileButton
              type="button"
              onClick={() =>
                cursor ? void loadMore() : setRetry((v) => v + 1)
              }
            >
              {m('retry')}
            </MobileButton>
          </MobileMessage>
        )}
        {!loading && !error && !members.length && (
          <MobileMessage>{m('noMembers')}</MobileMessage>
        )}
        {cursor && !error && (
          <MobileButton
            type="button"
            disabled={loading}
            onClick={() => void loadMore()}
          >
            {m('loadMore')}
          </MobileButton>
        )}
      </MobileForm>
    </CustomPopup>
  );
}
