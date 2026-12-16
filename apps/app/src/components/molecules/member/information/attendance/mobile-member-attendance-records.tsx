import React, { useCallback, useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { useSelector } from 'react-redux';
import { GRAY, GREEN, ORDER_DIRECTION, RED } from '@mokjang/constants';
import { WORSHIP_ATTENDANCE_STATUS, WorshipAttendance } from '@mokjang/models';
import { getDateFromDateString, getDateStringFromDate } from '@mokjang/utils';
import { RootState } from '@/redux/store';
import { MembersApi } from '@/api/members/members.api';
import { useScopedI18n } from '../../../../../../locales/client';
import {
  MobileButton,
  MobileHint,
  MobileMessage,
} from '../../../common/mobile-domain.styles';

const List = styled.div`
  display: grid;
  min-width: 0;
  article {
    border-top: 1px solid ${GRAY.LIGHT};
    padding: 20px 0;
    display: grid;
    gap: 12px;
  }
  article > div {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    font-size: 16px;
  }
`;
const Status = styled.span<{ $present: boolean }>`
  color: ${({ $present }) => ($present ? GREEN.DARK : RED.DARK)};
  font-size: 14px;
`;

export default function MobileMemberAttendanceRecords() {
  const m = useScopedI18n('mobilePeople');
  const attendanceText = useScopedI18n('mobileAttendance');
  const { churchId } = useSelector((s: RootState) => s.church);
  const { targetMember } = useSelector((s: RootState) => s.targetMember);
  const { targetWorship } = useSelector((s: RootState) => s.targetWorship);
  const { worshipEnrollmentFilter: filter } = useSelector(
    (s: RootState) => s.worshipEnrollmentFilter
  );
  const [records, setRecords] = useState<WorshipAttendance[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const generation = useRef(0);
  const busy = useRef(false);
  const request = useCallback(
    (next?: string) =>
      new MembersApi(false).getMemberWorshipAttendances({
        churchId,
        memberId: targetMember.id,
        worshipId: targetWorship.id,
        cursor: next,
        from: filter.fromSessionDate,
        to: filter.toSessionDate,
        sortDirection: ORDER_DIRECTION.DESC,
      }),
    [
      churchId,
      targetMember.id,
      targetWorship.id,
      filter.fromSessionDate,
      filter.toSessionDate,
    ]
  );
  useEffect(() => {
    const version = ++generation.current;
    setRecords([]);
    setCursor(null);
    setError(false);
    if (
      !targetWorship.id ||
      !targetMember.id ||
      !churchId ||
      !filter.fromSessionDate ||
      !filter.toSessionDate
    ) {
      setLoading(false);
      busy.current = false;
      return;
    }
    setLoading(true);
    busy.current = true;
    request()
      .then((response) => {
        if (version !== generation.current) return;
        setRecords(response.data.data || []);
        setCursor(
          response.data.hasMore === false
            ? null
            : response.data.nextCursor || response.data.cursor || null
        );
      })
      .catch(() => {
        if (version === generation.current) setError(true);
      })
      .finally(() => {
        if (version === generation.current) {
          setLoading(false);
          busy.current = false;
        }
      });
    return () => {
      generation.current = version + 1;
    };
  }, [
    churchId,
    targetMember.id,
    targetWorship.id,
    filter.fromSessionDate,
    filter.toSessionDate,
    retry,
    request,
  ]);
  const loadMore = async () => {
    if (!cursor || busy.current) return;
    busy.current = true;
    setLoading(true);
    setError(false);
    const version = generation.current;
    try {
      const response = await request(cursor);
      if (version !== generation.current) return;
      const next: WorshipAttendance[] = response.data.data || [];
      setRecords((prev) => [
        ...prev,
        ...next.filter((r) => !prev.some((old) => old.id === r.id)),
      ]);
      const nextCursor = response.data.nextCursor || response.data.cursor;
      setCursor(
        response.data.hasMore === false || !next.length || nextCursor === cursor
          ? null
          : nextCursor || null
      );
    } catch {
      if (version === generation.current) setError(true);
    } finally {
      if (version === generation.current) {
        setLoading(false);
        busy.current = false;
      }
    }
  };
  const visible = records.filter(
    (record) =>
      record.attendanceStatus === WORSHIP_ATTENDANCE_STATUS.PRESENT ||
      record.attendanceStatus === WORSHIP_ATTENDANCE_STATUS.ABSENT
  );
  return (
    <List>
      {visible.map((record) => (
        <article key={record.id}>
          <div>
            <span>
              {getDateStringFromDate(getDateFromDateString(record.sessionDate))}
            </span>
            <Status
              $present={
                record.attendanceStatus === WORSHIP_ATTENDANCE_STATUS.PRESENT
              }
            >
              {record.attendanceStatus === WORSHIP_ATTENDANCE_STATUS.PRESENT
                ? attendanceText('present')
                : attendanceText('absent')}
            </Status>
          </div>
          {record.note && <MobileHint>{record.note}</MobileHint>}
        </article>
      ))}
      {loading && <MobileMessage role="status">{m('loading')}</MobileMessage>}
      {error && (
        <MobileMessage role="alert" $error>
          {m('recordsFailed')}
          <MobileButton
            type="button"
            onClick={() => (cursor ? void loadMore() : setRetry((v) => v + 1))}
          >
            {m('retry')}
          </MobileButton>
        </MobileMessage>
      )}
      {!loading && !error && !visible.length && (
        <MobileMessage>{m('noAttendance')}</MobileMessage>
      )}
      {cursor && !error && (
        <MobileButton
          type="button"
          disabled={loading}
          onClick={() => void loadMore()}
        >
          {m('moreRecords')}
        </MobileButton>
      )}
    </List>
  );
}
