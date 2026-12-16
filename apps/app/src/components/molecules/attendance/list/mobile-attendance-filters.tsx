import React from 'react';
import styled from 'styled-components';
import { useSelector } from 'react-redux';
import { BLANK, GRAY, MAIN, WHITE, WORSHIP_PERIOD } from '@mokjang/constants';
import { getDateFromDateString } from '@mokjang/utils';
import { RootState } from '@/redux/store';
import { useI18n, useScopedI18n } from '../../../../../locales/client';
import { useWorshipPeriodDropdownItems } from '@/hooks/dropdown/dropdown-items';
import type { AttendanceViewProps } from './attendance-row.view';

const Filters = styled.section`
  display: grid;
  gap: 16px;
  min-width: 0;
  color: ${GRAY.EXTRA_DARK};
  button,
  select,
  input {
    font: inherit;
    font-size: 16px;
    box-sizing: border-box;
  }
  button,
  select {
    cursor: pointer;
  }
  button:focus-visible,
  select:focus-visible,
  input:focus-visible,
  summary:focus-visible {
    outline: 2px solid ${MAIN.DEFAULT};
    outline-offset: 2px;
  }
`;
const Field = styled.label`
  display: grid;
  min-width: 0;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  select,
  input,
  button {
    width: 100%;
    min-width: 0;
    max-width: 100%;
    min-height: 48px;
    padding: 10px 12px;
    border: 1px solid ${GRAY.LIGHT};
    border-radius: 10px;
    background: ${WHITE};
    color: ${GRAY.EXTRA_DARK};
    text-align: left;
    font-weight: 400;
  }
  button {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
  }
  button span:first-child {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  input[type='date'] {
    appearance: none;
    -webkit-appearance: none;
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
`;
const Tools = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  button {
    min-height: 44px;
    padding: 10px 14px;
    border: 1px solid ${GRAY.LIGHT};
    border-radius: 8px;
    background: ${WHITE};
    color: ${GRAY.DARK};
    font-size: 14px;
  }
`;
const Scope = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 12px;
  select {
    text-overflow: ellipsis;
  }
`;
const Dates = styled.details`
  border-bottom: 1px solid ${GRAY.LIGHT};
  padding-bottom: 16px;
  summary {
    cursor: pointer;
    min-height: 44px;
    font-size: 14px;
    color: ${MAIN.DARK};
    line-height: 1.6;
  }
  div {
    display: grid;
    gap: 16px;
    margin-top: 12px;
  }
  p {
    margin: 8px 0 0;
    font-size: 13px;
    line-height: 1.5;
    color: ${GRAY.DARK};
  }
`;

type Props = Pick<
  AttendanceViewProps,
  | 'isStatisticOpened'
  | 'isGroupModalShown'
  | 'worshipPeriod'
  | 'onClickOpenGroupModal'
  | 'onClickWorshipItem'
  | 'onChangeFromDate'
  | 'onChangeToDate'
  | 'onChangeWorshipPeriodDropdown'
  | 'onClickRefreshEnrollments'
  | 'onClickStatisticChevron'
>;

export default function MobileAttendanceFilters(props: Props) {
  const t = useI18n();
  const m = useScopedI18n('mobileAttendance');
  const { worships } = useSelector((state: RootState) => state.worshipFilter);
  const { targetWorship, targetWorshipGroup } = useSelector(
    (state: RootState) => state.targetWorship
  );
  const { worshipEnrollmentFilter: filter } = useSelector(
    (state: RootState) => state.worshipEnrollmentFilter
  );
  const periods = useWorshipPeriodDropdownItems();
  return (
    <Filters aria-label={m('overviewFilters')}>
      <Field>
        {m('worship')}
        <select
          value={targetWorship.id}
          onChange={(event) => props.onClickWorshipItem(event.target.value)}
        >
          {worships.map((worship) => (
            <option key={worship.id} value={worship.id}>
              {worship.title}
            </option>
          ))}
        </select>
      </Field>
      <Scope>
        <Field>
          {m('group')}
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={props.isGroupModalShown}
            onClick={props.onClickOpenGroupModal}
          >
            <span>
              {targetWorshipGroup.id === null
                ? m('noGroup')
                : targetWorshipGroup.id === BLANK
                  ? m('allGroups')
                  : targetWorshipGroup.name}
            </span>
            <span aria-hidden="true">⌄</span>
          </button>
        </Field>
        <Field>
          {t('period')}
          <select
            value={props.worshipPeriod}
            onChange={(event) =>
              props.onChangeWorshipPeriodDropdown(
                event.target.value as WORSHIP_PERIOD
              )
            }
          >
            {periods.map((period) => (
              <option key={period.value} value={period.value}>
                {period.title}
              </option>
            ))}
          </select>
        </Field>
      </Scope>
      <Dates>
        <summary>{m('customDates')}</summary>
        <p>
          {filter.fromSessionDate} — {filter.toSessionDate}
        </p>
        <div>
          <Field>
            {t('startDate')}
            <input
              type="date"
              value={filter.fromSessionDate}
              onChange={(event) => {
                if (event.target.value)
                  props.onChangeFromDate(
                    getDateFromDateString(event.target.value)
                  );
              }}
            />
          </Field>
          <Field>
            {t('endDate')}
            <input
              type="date"
              value={filter.toSessionDate}
              onChange={(event) => {
                if (event.target.value)
                  props.onChangeToDate(
                    getDateFromDateString(event.target.value)
                  );
              }}
            />
          </Field>
        </div>
      </Dates>
      <Tools>
        <button
          type="button"
          aria-expanded={props.isStatisticOpened}
          onClick={props.onClickStatisticChevron}
        >
          {props.isStatisticOpened ? m('hideStatistics') : m('showStatistics')}
        </button>
        <button type="button" onClick={props.onClickRefreshEnrollments}>
          {m('refresh')}
        </button>
      </Tools>
    </Filters>
  );
}
