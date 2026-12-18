import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import styled from 'styled-components';
import { ALL, DAY, GRAY, MAIN, RED, WHITE } from '@mokjang/constants';
import {
  Group,
  Worship,
  WorshipAttendance,
  WORSHIP_ATTENDANCE_STATUS,
} from '@mokjang/models';
import {
  getDateFromDateString,
  getDateStringFromDate,
  getDayConstantByIndex,
} from '@mokjang/utils';
import { RootState } from '@/redux/store';
import { WorshipsApi } from '@/api/worship/worships.api';
import { useI18n, useScopedI18n } from '../../../../../locales/client';
import {
  getLatestWorshipDate,
  isWorshipSessionDate,
} from '@/utils/worship-date';
import MobileAttendanceRow from '../../../molecules/attendance/mobile/mobile-attendance-row';
import { useMobileAttendance } from './use-mobile-attendance';

const Container = styled.section`
  padding: 0 20px 28px;
  color: ${GRAY.EXTRA_DARK};
  background: ${WHITE};
  min-width: 0;
  h1 {
    margin: 0 0 8px;
    font-size: 26px;
    line-height: 1.4;
  }
  p {
    margin: 0;
    color: ${GRAY.DARK};
    font-size: 14px;
    line-height: 1.6;
  }
`;
const Setup = styled.form`
  display: grid;
  gap: 16px;
  margin: 24px 0;
  grid-template-columns: minmax(0, 1fr);
`;
const Field = styled.label`
  align-content: start;
  small {
    font-size: 12px;
    font-weight: 400;
    line-height: 1.5;
    color: ${GRAY.DARK};
  }
  display: grid;
  gap: 8px;
  min-width: 0;
  font-size: 14px;
  font-weight: 600;
  select,
  input {
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
    max-width: 100%;
    min-height: 48px;
    border: 1px solid ${GRAY.LIGHT};
    border-radius: 10px;
    padding: 10px 12px;
    color: ${GRAY.EXTRA_DARK};
    background: ${WHITE};
    font: inherit;
    font-size: 16px;
  }
  input[type='date'] {
    appearance: none;
    -webkit-appearance: none;
    text-align: left;
  }
  select {
    appearance: none;
    -webkit-appearance: none;
    height: 48px;
    padding-right: 36px;
    background-image:
      linear-gradient(45deg, transparent 50%, ${GRAY.DARK} 50%),
      linear-gradient(135deg, ${GRAY.DARK} 50%, transparent 50%);
    background-position:
      calc(100% - 18px) center,
      calc(100% - 13px) center;
    background-size: 5px 5px;
    background-repeat: no-repeat;
  }
  input::-webkit-date-and-time-value {
    min-width: 0;
    text-align: left;
  }
  select:focus-visible,
  input:focus-visible {
    outline: 2px solid ${MAIN.DEFAULT};
    outline-offset: 2px;
  }
`;
const Start = styled.button`
  min-height: 48px;
  border: 0;
  border-radius: 10px;
  padding: 12px 16px;
  font: inherit;
  font-size: 16px;
  font-weight: 600;
  background: ${MAIN.DEFAULT};
  color: ${WHITE};
  cursor: pointer;
  &:disabled {
    background: ${GRAY.LIGHT};
    color: ${GRAY.DARK};
    cursor: default;
  }
  &:focus-visible {
    outline: 2px solid ${MAIN.DARK};
    outline-offset: 3px;
  }
`;
const ListHeading = styled.div`
  border-top: 1px solid ${GRAY.LIGHT};
  border-bottom: 1px solid ${GRAY.LIGHT};
  padding: 16px 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  h2 {
    margin: 0;
    font-size: 17px;
    line-height: 1.5;
    overflow-wrap: anywhere;
  }
  span {
    color: ${GRAY.DARK};
    font-size: 13px;
  }
`;
const List = styled.ol`
  padding: 0;
  margin: 0;
`;
const GroupHeading = styled.li`
  list-style: none;
  padding: 12px 0;
  border-bottom: 1px solid ${GRAY.LIGHT};
  font-size: 14px;
  font-weight: 600;
  color: ${GRAY.EXTRA_DARK};
`;
const Message = styled.div<{ $error?: boolean }>`
  padding: 24px 0;
  text-align: center;
  font-size: 14px;
  line-height: 1.7;
  color: ${({ $error }) => ($error ? RED.DARK : GRAY.DARK)};
`;
const Secondary = styled.button`
  min-height: 44px;
  padding: 10px 16px;
  border-radius: 8px;
  border: 1px solid ${GRAY.LIGHT};
  background: ${WHITE};
  color: ${MAIN.DARK};
  font: inherit;
  cursor: pointer;
  &:disabled {
    color: ${GRAY.DARK};
    cursor: wait;
  }
`;
const Summary = styled.div`
  padding: 12px 0;
  color: ${GRAY.DARK};
  font-size: 13px;
`;
const Footer = styled.div`
  display: grid;
  gap: 12px;
  padding-top: 20px;
`;

// Keep hierarchy paths visible: groups with the same name remain distinguishable.
const flattenGroups = (
  groups: Group[],
  parent = ''
): Array<{ id: string; name: string }> =>
  groups.flatMap((group) => {
    const name = parent ? `${parent} / ${group.name}` : group.name;
    return [
      ...(group.id ? [{ id: group.id, name }] : []),
      ...flattenGroups(group.childGroups ?? [], name),
    ];
  });

export default function MobileAttendance() {
  const t = useScopedI18n('mobileAttendance');
  const common = useI18n();
  const { churchId, groups } = useSelector((state: RootState) => state.church);
  const initialWorship = useSelector(
    (state: RootState) => state.targetWorshipSession.targetWorshipSessionWorship
  );
  const initialSession = useSelector(
    (state: RootState) => state.targetWorshipSession.targetWorshipSession
  );
  const api = useMemo(() => new WorshipsApi(false), []);
  const [worships, setWorships] = useState<Worship[]>([]);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [optionsError, setOptionsError] = useState(false);
  const [optionsAttempt, setOptionsAttempt] = useState(0);
  const [worshipId, setWorshipId] = useState(initialWorship.id);
  const [date, setDate] = useState(() => {
    const selectedDate = initialSession.sessionDate
      ? getDateStringFromDate(getDateFromDateString(initialSession.sessionDate))
      : '';
    return initialSession.id &&
      selectedDate &&
      initialSession.worshipId === initialWorship.id &&
      isWorshipSessionDate(selectedDate, initialWorship.worshipDay)
      ? selectedDate
      : getLatestWorshipDate(initialWorship.worshipDay);
  });
  const [groupId, setGroupId] = useState<string>();
  const [started, setStarted] = useState(false);
  const roster = useMobileAttendance();
  const { reset } = roster;

  useEffect(() => {
    let cancelled = false;
    setOptionsLoading(true);
    setOptionsError(false);
    setStarted(false);
    setGroupId(undefined);
    const load = async () => {
      try {
        const result: Worship[] = [];
        const known = new Set<string>();
        let page = 1;
        while (true) {
          const response = await api.getWorships({ churchId, page, take: 30 });
          if (cancelled) return;
          const data: Worship[] = response.data.data;
          if (!Array.isArray(data)) throw new Error('Invalid worship response');
          if (data.some((item) => known.has(item.id)))
            throw new Error('Repeated worship page');
          data.forEach((item) => known.add(item.id));
          result.push(...data);
          if (data.length < 30) break;
          page += 1;
        }
        setWorships(result);
      } catch {
        if (!cancelled) setOptionsError(true);
      } finally {
        if (!cancelled) setOptionsLoading(false);
      }
    };
    if (churchId) void load();
    else {
      setOptionsError(true);
      setOptionsLoading(false);
    }
    return () => {
      cancelled = true;
    };
  }, [api, churchId, optionsAttempt]);

  const selectedWorship = worships.find((item) => item.id === worshipId);
  const groupOptions = useMemo(() => {
    const targetIds = selectedWorship?.worshipTargetGroupIds ?? [];
    const all = flattenGroups(groups);
    if (!targetIds.length) return all;
    // Include each target's descendants without widening the worship scope.
    const selectTargets = (items: Group[]): Group[] =>
      items.flatMap((group) =>
        group.id && targetIds.includes(group.id)
          ? [group]
          : selectTargets(group.childGroups ?? [])
      );
    const allowed = new Set(
      flattenGroups(selectTargets(groups)).map((group) => group.id)
    );
    return all.filter((group) => allowed.has(group.id));
  }, [groups, selectedWorship]);
  const changeScope = useCallback(() => {
    reset();
    setStarted(false);
  }, [reset]);
  const openRoster = () => {
    if (!selectedWorship || !date || groupId === undefined) return;
    setStarted(true);
    void roster.start(worshipId, date, groupId === ALL ? undefined : groupId);
  };
  const present = roster.attendances.filter(
    (item) => item.attendanceStatus === WORSHIP_ATTENDANCE_STATUS.PRESENT
  ).length;
  const absent = roster.attendances.filter(
    (item) => item.attendanceStatus === WORSHIP_ATTENDANCE_STATUS.ABSENT
  ).length;
  const attendanceGroups = new Map<
    string | undefined,
    { name: string; attendances: WorshipAttendance[] }
  >();
  for (const attendance of roster.attendances) {
    const group = attendance.worshipEnrollment.member.group;
    const key = group?.id || undefined;
    const existing = attendanceGroups.get(key);
    if (existing) existing.attendances.push(attendance);
    else
      attendanceGroups.set(key, {
        name:
          groupOptions.find((option) => option.id === key)?.name ||
          group?.name ||
          t('noGroup'),
        attendances: [attendance],
      });
  }
  const groupName =
    groupId === ALL
      ? t('allGroups')
      : groupId === 'null'
        ? t('noGroup')
        : groupOptions.find((group) => group.id === groupId)?.name;
  const validDate =
    !!selectedWorship && isWorshipSessionDate(date, selectedWorship.worshipDay);
  const weekday = selectedWorship
    ? common(getDayConstantByIndex(selectedWorship.worshipDay) as DAY)
    : '';
  const canStart =
    !!selectedWorship &&
    !!date &&
    validDate &&
    groupId !== undefined &&
    !optionsLoading &&
    !optionsError;

  return (
    <Container aria-busy={optionsLoading}>
      <h1>{t('title')}</h1>
      {!started && <p>{t('intro')}</p>}
      <Setup
        onSubmit={(event) => {
          event.preventDefault();
          if (canStart) openRoster();
        }}
      >
        <Field>
          {t('worship')}
          <select
            value={worshipId}
            required
            disabled={optionsLoading || optionsError}
            onChange={(event) => {
              changeScope();
              setWorshipId(event.target.value);
              const nextWorship = worships.find(
                (item) => item.id === event.target.value
              );
              if (nextWorship)
                setDate(getLatestWorshipDate(nextWorship.worshipDay));
              setGroupId(undefined);
            }}
          >
            <option value="" disabled>
              {t('chooseWorship')}
            </option>
            {worships.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
        </Field>
        <Field>
          {t('date')}
          <input
            type="date"
            aria-invalid={!!date && !validDate}
            aria-describedby="mobile-attendance-date-hint"
            value={date}
            max={getDateStringFromDate(new Date())}
            required
            onChange={(event) => {
              changeScope();
              setDate(event.target.value);
            }}
          />
          <small id="mobile-attendance-date-hint">
            {t('dateHint', { day: weekday })}
          </small>
        </Field>
        <Field>
          {t('group')}
          <select
            value={groupId ?? ''}
            required
            disabled={optionsLoading || optionsError || !selectedWorship}
            onChange={(event) => {
              changeScope();
              setGroupId(event.target.value);
            }}
          >
            <option value="" disabled>
              {t('chooseGroup')}
            </option>
            <option value={ALL}>{t('allGroups')}</option>
            {!selectedWorship?.worshipTargetGroupIds?.length && (
              <option value="null">{t('noGroup')}</option>
            )}
            {groupOptions.map((group) => (
              <option key={group.id} value={group.id}>
                {group.name}
              </option>
            ))}
          </select>
        </Field>
        {!!date && selectedWorship && !validDate && (
          <Message role="alert" $error>
            {t('invalidDate', { day: weekday })}
          </Message>
        )}
        {!started && (
          <Start type="submit" disabled={!canStart}>
            {optionsLoading ? t('loadingOptions') : t('start')}
          </Start>
        )}
      </Setup>
      {optionsError && (
        <Message role="alert" $error>
          {t('optionsFailed')}
          <br />
          <Secondary
            type="button"
            onClick={() => setOptionsAttempt((attempt) => attempt + 1)}
          >
            {t('retry')}
          </Secondary>
        </Message>
      )}
      {started && (
        <>
          <ListHeading>
            <h2>{groupName}</h2>
            <span>{t('groupOrder')}</span>
          </ListHeading>
          <Summary role="status">
            {t('loaded', { count: roster.attendances.length })} · {t('present')}{' '}
            {present} · {t('absent')} {absent}
          </Summary>
          <List aria-label={t('roster')}>
            {Array.from(attendanceGroups, ([key, group]) => [
              <GroupHeading key={`group-${key ?? 'none'}`}>
                {group.name}
              </GroupHeading>,
              ...group.attendances.map((attendance) => (
                <MobileAttendanceRow
                  key={attendance.id}
                  attendance={attendance}
                  state={roster.rowStates[attendance.id]}
                  save={roster.save}
                />
              )),
            ])}
          </List>
          {roster.loading && <Message role="status">{t('loading')}</Message>}
          {roster.loadError && (
            <Message role="alert" $error>
              {roster.sessionError ? t('sessionFailed') : t('loadFailed')}
              <br />
              <Secondary
                type="button"
                onClick={() => {
                  if (roster.attendances.length) void roster.retryLoad();
                  else openRoster();
                }}
              >
                {t('retry')}
              </Secondary>
            </Message>
          )}
          {!roster.loading &&
            !roster.loadError &&
            !roster.attendances.length && <Message>{t('empty')}</Message>}
          <Footer>
            {roster.hasMore && !roster.loadError && (
              <Secondary
                type="button"
                disabled={roster.loading}
                onClick={() => void roster.loadMore()}
              >
                {t('loadMore')}
              </Secondary>
            )}
            {roster.attendances.length > 0 && <p>{t('noteHint')}</p>}
            {!roster.hasMore &&
              !roster.loading &&
              !roster.loadError &&
              roster.attendances.length > 0 && <p>{t('end')}</p>}
          </Footer>
        </>
      )}
    </Container>
  );
}
