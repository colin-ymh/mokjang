import React from 'react';
import styled from 'styled-components';
import {
  GRAY,
  GREEN,
  MAIN,
  ORDER_DIRECTION,
  RED,
  WHITE,
  WORSHIP_ENROLLMENT,
} from '@mokjang/constants';
import { WorshipEnrollment, WORSHIP_ATTENDANCE_STATUS } from '@mokjang/models';
import { useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import { useScopedI18n } from '../../../../../locales/client';

const Container = styled.section`
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  color: ${GRAY.EXTRA_DARK};
  button,
  select {
    font: inherit;
    cursor: pointer;
  }
  button:focus-visible,
  select:focus-visible,
  summary:focus-visible {
    outline: 2px solid ${MAIN.DEFAULT};
    outline-offset: 3px;
  }
`;
const Heading = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  h2 {
    margin: 0;
    font-size: 18px;
    line-height: 1.5;
  }
  p {
    margin: 4px 0 0;
    font-size: 13px;
    line-height: 1.5;
    color: ${GRAY.DARK};
  }
`;
const Sort = styled.label`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  select,
  button {
    min-height: 44px;
    padding: 8px 10px;
    border: 1px solid ${GRAY.LIGHT};
    border-radius: 8px;
    background: ${WHITE};
    color: ${GRAY.EXTRA_DARK};
  }
  select {
    appearance: none;
    -webkit-appearance: none;
    height: 44px;
    font-size: 16px;
    padding-right: 32px;
    background-image:
      linear-gradient(45deg, transparent 50%, ${GRAY.DARK} 50%),
      linear-gradient(135deg, ${GRAY.DARK} 50%, transparent 50%);
    background-position:
      calc(100% - 17px) center,
      calc(100% - 12px) center;
    background-size: 5px 5px;
    background-repeat: no-repeat;
  }
`;
const List = styled.div`
  border-top: 1px solid ${GRAY.LIGHT};
`;
const Member = styled.article`
  padding: 20px 0;
  border-bottom: 1px solid ${GRAY.LIGHT};
`;
const MemberHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  h3 {
    margin: 0;
    font-size: 16px;
    line-height: 1.5;
    overflow-wrap: anywhere;
  }
  p {
    margin: 4px 0 0;
    font-size: 13px;
    line-height: 1.5;
    color: ${GRAY.DARK};
    overflow-wrap: anywhere;
  }
`;
const Rate = styled.div`
  flex-shrink: 0;
  max-width: 45%;
  text-align: right;
  font-size: 20px;
  font-weight: 600;
  color: ${MAIN.DARK};
  span {
    display: block;
    margin-top: 4px;
    font-size: 12px;
    font-weight: 400;
    color: ${GRAY.DARK};
    line-height: 1.5;
  }
`;
const History = styled.details`
  margin-top: 14px;
  summary {
    min-height: 44px;
    cursor: pointer;
    font-size: 14px;
    line-height: 1.6;
    color: ${MAIN.DARK};
  }
  ul {
    padding: 0;
    margin: 8px 0 0;
    list-style: none;
  }
  li {
    padding: 10px 0;
    border-top: 1px solid ${GRAY.LIGHT};
  }
  button {
    padding: 0;
    min-height: 44px;
    border: 0;
    background: transparent;
    color: inherit;
    text-align: left;
    font-size: 14px;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  p {
    margin: 4px 0 0;
    font-size: 13px;
    line-height: 1.6;
    color: ${GRAY.DARK};
    overflow-wrap: anywhere;
    white-space: pre-wrap;
  }
`;
const Record = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
`;
const Status = styled.span<{ $present: boolean }>`
  font-size: 13px;
  color: ${({ $present }) => ($present ? GREEN.DARK : RED.DARK)};
`;
const Empty = styled.p`
  padding: 24px 0;
  margin: 0;
  color: ${GRAY.DARK};
  font-size: 14px;
  line-height: 1.7;
`;
const More = styled.button`
  width: 100%;
  min-height: 48px;
  padding: 12px;
  border: 1px solid ${GRAY.LIGHT};
  border-radius: 10px;
  background: ${WHITE};
  color: ${MAIN.DARK};
  &:disabled {
    color: ${GRAY.DARK};
    cursor: wait;
  }
`;

type Props = {
  enrollments: WorshipEnrollment[];
  loadMore: () => Promise<void>;
  isLoading: boolean;
  hasMore: boolean;
  onSort: (id: WORSHIP_ENROLLMENT, isSession: boolean) => void;
  onOpenSession: (date: Date) => void;
};

export default function MobileAttendanceOverview(props: Props) {
  const m = useScopedI18n('mobileAttendance');
  const {
    worshipEnrollmentOrderBy: order,
    worshipEnrollmentOrderDirection: direction,
    worshipEnrollmentFilter: filter,
    worshipEnrollmentTotalCount: total,
  } = useSelector((state: RootState) => state.worshipEnrollmentFilter);
  return (
    <Container>
      <Heading>
        <div>
          <h2>{m('memberRecords')}</h2>
          <p>{m('memberCount', { count: total })}</p>
        </div>
        <Sort>
          {m('sort')}
          <select
            aria-label={m('sort')}
            value={order ?? WORSHIP_ENROLLMENT.NAME}
            onChange={(event) =>
              props.onSort(event.target.value as WORSHIP_ENROLLMENT, false)
            }
          >
            <option value={WORSHIP_ENROLLMENT.NAME}>{m('nameOrder')}</option>
            <option value={WORSHIP_ENROLLMENT.GROUP_NAME}>
              {m('groupOrder')}
            </option>
            <option value={WORSHIP_ENROLLMENT.ATTENDANCE_RATE}>
              {m('rateOrder')}
            </option>
          </select>
          <button
            type="button"
            aria-label={
              direction === ORDER_DIRECTION.ASC
                ? m('sortDescending')
                : m('sortAscending')
            }
            onClick={() =>
              props.onSort(order ?? WORSHIP_ENROLLMENT.NAME, false)
            }
          >
            {direction === ORDER_DIRECTION.ASC ? '↑' : '↓'}
          </button>
        </Sort>
      </Heading>
      <List>
        {props.enrollments.map((enrollment) => {
          const records = enrollment.worshipAttendances
            .filter(
              (attendance) =>
                attendance.sessionDate.slice(0, 10) >=
                  filter.fromSessionDate.slice(0, 10) &&
                attendance.sessionDate.slice(0, 10) <=
                  filter.toSessionDate.slice(0, 10) &&
                (attendance.attendanceStatus ===
                  WORSHIP_ATTENDANCE_STATUS.PRESENT ||
                  attendance.attendanceStatus ===
                    WORSHIP_ATTENDANCE_STATUS.ABSENT)
            )
            .sort((a, b) => b.sessionDate.localeCompare(a.sessionDate));
          return (
            <Member key={enrollment.id}>
              <MemberHeader>
                <div>
                  <h3>{enrollment.member.name}</h3>
                  <p>{enrollment.member.group?.name || m('noGroup')}</p>
                </div>
                <Rate>
                  {Math.round(enrollment.attendanceRate * 100)}%
                  <span>{m('attendanceRate')}</span>
                </Rate>
              </MemberHeader>
              <History>
                <summary>{m('viewRecords')}</summary>
                {records.length ? (
                  <ul>
                    {records.map((attendance) => (
                      <li key={attendance.id}>
                        <Record>
                          <button
                            type="button"
                            onClick={() =>
                              props.onOpenSession(
                                new Date(
                                  `${attendance.sessionDate.slice(0, 10)}T12:00:00`
                                )
                              )
                            }
                          >
                            {attendance.sessionDate.slice(0, 10)}
                          </button>
                          <Status
                            $present={
                              attendance.attendanceStatus ===
                              WORSHIP_ATTENDANCE_STATUS.PRESENT
                            }
                          >
                            {attendance.attendanceStatus ===
                            WORSHIP_ATTENDANCE_STATUS.PRESENT
                              ? m('present')
                              : m('absent')}
                          </Status>
                        </Record>
                        {attendance.note && <p>{attendance.note}</p>}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Empty>{m('noRecords')}</Empty>
                )}
              </History>
            </Member>
          );
        })}
        {!props.isLoading && !props.enrollments.length && (
          <Empty>{m('noMembers')}</Empty>
        )}
      </List>
      {props.hasMore && (
        <More
          type="button"
          disabled={props.isLoading}
          onClick={() => void props.loadMore()}
        >
          {props.isLoading ? m('loading') : m('loadMore')}
        </More>
      )}
    </Container>
  );
}
