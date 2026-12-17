import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { useDispatch, useSelector } from 'react-redux';
import { usePathname } from 'next/navigation';
import {
  BLANK,
  HEADER_BAR,
  MAIN,
  ORDER_DIRECTION,
  STATUS,
  TASK_STATUS,
  VISITATION,
} from '@mokjang/constants';
import { CustomPopup } from '@mokjang/components';
import { DEFAULT_MEMBER } from '@mokjang/models';
import {
  getDateFromDateString,
  getDateStringFromDate,
  getTimeStringFromDate,
} from '@mokjang/utils';
import { AppDispatch, RootState } from '@/redux/store';
import {
  fetchVisitations,
  INITIAL_VISITATION_FILTER,
  setVisitationFilter,
  setVisitationOrderBy,
  setVisitationOrderDirection,
  setVisitationPage,
} from '@/redux/reducers/filter/visitation-filter-reducer';
import { useI18n, useScopedI18n } from '../../../../locales/client';
import { VisitationTableProps } from './visitation-table';
import MobileMemberPicker from '../common/mobile-member-picker';
import {
  MobileButton,
  MobileDomain,
  MobileField,
  MobilePickerTrigger,
  MobileForm,
  MobileGrid,
  MobileHint,
  MobileMessage,
  MobileRecord,
  MobileToolbar,
} from '../common/mobile-domain.styles';

const Statuses = styled.div`
  display: flex;
  gap: 6px;
  margin: 20px 0;
  flex-wrap: wrap;
  button {
    flex: 1;
    min-width: 52px;
    padding: 10px 6px;
    font-size: 13px;
  }
  button[aria-pressed='true'] {
    color: ${MAIN.DARK};
    background: ${MAIN.EXTRA_LIGHT};
    border-color: ${MAIN.DEFAULT};
  }
`;
const Day = styled.h2`
  padding: 22px 0 16px;
`;

export default function MobileVisitationList({
  onClickVisitationItem,
  loadVisitations,
  headerType,
}: VisitationTableProps & { headerType?: HEADER_BAR }) {
  const t = useI18n();
  const m = useScopedI18n('mobileVisits');
  const locale = usePathname().split('/')[1];
  const dispatch = useDispatch<AppDispatch>();
  const {
    visitations,
    visitationFilter: filter,
    visitationOrderBy,
    visitationOrderDirection,
    loading,
    error,
    hasMore,
  } = useSelector((s: RootState) => s.visitationFilter);
  const titleFilter = filter[VISITATION.TITLE];
  const [search, setSearch] = useState(filter[VISITATION.TITLE]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [managerOpen, setManagerOpen] = useState(false);
  const [draft, setDraft] = useState(filter);
  useEffect(() => {
    setSearch(titleFilter);
  }, [titleFilter]);
  useEffect(() => {
    if (search.trim() === filter[VISITATION.TITLE]) return;
    const timer = setTimeout(
      () =>
        dispatch(
          setVisitationFilter({ ...filter, [VISITATION.TITLE]: search.trim() })
        ),
      400
    );
    return () => clearTimeout(timer);
  }, [search, filter, dispatch]);
  useEffect(() => {
    if (!visitationOrderBy) {
      dispatch(setVisitationOrderBy(VISITATION.DATE));
      dispatch(setVisitationOrderDirection(ORDER_DIRECTION.ASC));
    }
  }, [dispatch, visitationOrderBy]);
  const reset = () => {
    setSearch(BLANK);
    dispatch(setVisitationFilter({ ...INITIAL_VISITATION_FILTER }));
  };
  const byDay = new Map<string, typeof visitations>();
  for (const visit of visitations) {
    const date = getDateStringFromDate(getDateFromDateString(visit.startDate));
    byDay.set(date, [...(byDay.get(date) || []), visit]);
  }
  const dateInvalid = Boolean(
    draft[VISITATION.FROM_DATE] &&
      draft[VISITATION.TO_DATE] &&
      draft[VISITATION.FROM_DATE] > draft[VISITATION.TO_DATE]
  );
  return (
    <MobileDomain aria-label={t('header.visitation')}>
      <MobileHint>{m('listIntro')}</MobileHint>
      <MobileField style={{ marginTop: 20 }}>
        {m('searchLabel')}
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={m('searchPlaceholder')}
        />
      </MobileField>
      <Statuses aria-label={m('statusFilter')}>
        <MobileButton
          type="button"
          aria-pressed={!filter[VISITATION.STATUS].length}
          onClick={() =>
            dispatch(
              setVisitationFilter({ ...filter, [VISITATION.STATUS]: [] })
            )
          }
        >
          {t('all')}
        </MobileButton>
        {(
          [
            STATUS.RESERVE,
            STATUS.IN_PROGRESS,
            STATUS.DONE,
            STATUS.PENDING,
          ] as TASK_STATUS[]
        ).map((status) => (
          <MobileButton
            type="button"
            key={status}
            aria-pressed={filter[VISITATION.STATUS].includes(status)}
            onClick={() =>
              dispatch(
                setVisitationFilter({
                  ...filter,
                  [VISITATION.STATUS]: [status],
                })
              )
            }
          >
            {t(status)}
          </MobileButton>
        ))}
      </Statuses>
      <MobileGrid>
        <MobileField>
          {t('inCharge')}
          <MobilePickerTrigger
            type="button"
            disabled={headerType === HEADER_BAR.MY}
            onClick={() => {
              setDraft(filter);
              setManagerOpen(true);
            }}
          >
            <span>
              {headerType === HEADER_BAR.MY
                ? m('myAssignments')
                : filter[VISITATION.IN_CHARGE]?.name || m('allManagers')}
            </span>
          </MobilePickerTrigger>
        </MobileField>
        <MobileField>
          {t('period')}
          <MobilePickerTrigger
            type="button"
            onClick={() => {
              setDraft(filter);
              setFilterOpen(true);
            }}
          >
            <span>
              {filter[VISITATION.FROM_DATE] || filter[VISITATION.TO_DATE]
                ? m('customPeriod')
                : m('allDates')}
            </span>
          </MobilePickerTrigger>
        </MobileField>
      </MobileGrid>
      <MobileToolbar>
        <MobileButton
          type="button"
          onClick={() => {
            setDraft(filter);
            setFilterOpen(true);
          }}
        >
          {m('filters')}
        </MobileButton>
        <MobileButton
          type="button"
          onClick={() => {
            dispatch(setVisitationOrderBy(VISITATION.DATE));
            dispatch(
              setVisitationOrderDirection(
                visitationOrderDirection === ORDER_DIRECTION.ASC
                  ? ORDER_DIRECTION.DESC
                  : ORDER_DIRECTION.ASC
              )
            );
          }}
        >
          {m('dateOrder')}{' '}
          {visitationOrderDirection === ORDER_DIRECTION.ASC ? '↑' : '↓'}
        </MobileButton>
      </MobileToolbar>
      {error ? (
        <MobileMessage role="alert" $error>
          {m('loadFailed')}
          <MobileButton
            type="button"
            disabled={loading}
            onClick={() => {
              dispatch(setVisitationPage(1));
              dispatch(fetchVisitations({ headerType }));
            }}
          >
            {m('retry')}
          </MobileButton>
        </MobileMessage>
      ) : (
        <>
          {[...byDay.entries()].map(([day, visits]) => (
            <section key={day}>
              <Day>
                {getDateFromDateString(day).toLocaleDateString(locale, {
                  month: 'long',
                  day: 'numeric',
                  weekday: 'long',
                })}
              </Day>
              {visits.map((visit) => (
                <MobileRecord
                  type="button"
                  key={visit.id}
                  onClick={() => onClickVisitationItem(visit.id)}
                >
                  <div>
                    <small>
                      {t(visit.status)} ·{' '}
                      {getTimeStringFromDate(
                        getDateFromDateString(visit.startDate)
                      )}{' '}
                      –{' '}
                      {getTimeStringFromDate(
                        getDateFromDateString(visit.endDate)
                      )}
                    </small>
                    <strong>{visit.title}</strong>
                    <span>
                      {visit.members?.map((member) => member.name).join(' · ')}
                    </span>
                    <small>
                      {t('inCharge')} {visit.inCharge?.name || m('notEntered')}
                    </small>
                  </div>
                  <span aria-hidden="true">›</span>
                </MobileRecord>
              ))}
            </section>
          ))}
          {!loading && !visitations.length && (
            <MobileMessage>
              <h2>{m('noVisits')}</h2>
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
          disabled={loading}
          style={{ width: '100%', marginTop: 20 }}
          onClick={() => void loadVisitations()}
        >
          {m('loadMore')}
        </MobileButton>
      )}
      {filterOpen && (
        <CustomPopup
          isShow
          width={440}
          height={640}
          headerTitle={m('filters')}
          onClickClose={() => setFilterOpen(false)}
          onClickCancel={() => setDraft({ ...INITIAL_VISITATION_FILTER })}
          cancelText={m('reset')}
          doneText={m('applyFilters')}
          doneDisabled={dateInvalid}
          onClickDone={() => {
            dispatch(setVisitationFilter(draft));
            setFilterOpen(false);
          }}
        >
          <MobileForm>
            <MobileField>
              {m('statusFilter')}
              <select
                value={draft[VISITATION.STATUS][0] || BLANK}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    [VISITATION.STATUS]: e.target.value
                      ? [e.target.value as TASK_STATUS]
                      : [],
                  })
                }
              >
                <option value="">{t('all')}</option>
                {(
                  [
                    STATUS.RESERVE,
                    STATUS.IN_PROGRESS,
                    STATUS.DONE,
                    STATUS.PENDING,
                  ] as TASK_STATUS[]
                ).map((status) => (
                  <option key={status} value={status}>
                    {t(status)}
                  </option>
                ))}
              </select>
            </MobileField>
            <MobileField>
              {t('startDate')}
              <input
                type="date"
                value={draft[VISITATION.FROM_DATE]}
                onChange={(e) =>
                  setDraft({ ...draft, [VISITATION.FROM_DATE]: e.target.value })
                }
              />
            </MobileField>
            <MobileField>
              {t('endDate')}
              <input
                type="date"
                value={draft[VISITATION.TO_DATE]}
                min={draft[VISITATION.FROM_DATE] || undefined}
                aria-invalid={dateInvalid}
                onChange={(e) =>
                  setDraft({ ...draft, [VISITATION.TO_DATE]: e.target.value })
                }
              />
              {dateInvalid && <small>{m('invalidPeriod')}</small>}
            </MobileField>
            {headerType !== HEADER_BAR.MY && (
              <MobileField>
                {t('inCharge')}
                <MobilePickerTrigger
                  type="button"
                  onClick={() => setManagerOpen(true)}
                >
                  <span>
                    {draft[VISITATION.IN_CHARGE]?.name || m('allManagers')}
                  </span>
                </MobilePickerTrigger>
              </MobileField>
            )}
          </MobileForm>
        </CustomPopup>
      )}
      {managerOpen && (
        <MobileMemberPicker
          isManager
          title={t('inCharge')}
          selected={
            draft[VISITATION.IN_CHARGE]?.id
              ? [
                  {
                    value: draft[VISITATION.IN_CHARGE].id,
                    title: draft[VISITATION.IN_CHARGE].name,
                  },
                ]
              : []
          }
          onClose={() => setManagerOpen(false)}
          onChange={(values) => {
            const next = {
              ...draft,
              [VISITATION.IN_CHARGE]: values[0]
                ? {
                    ...DEFAULT_MEMBER,
                    id: values[0].value,
                    name: values[0].title,
                  }
                : DEFAULT_MEMBER,
            };
            setDraft(next);
            if (!filterOpen) dispatch(setVisitationFilter(next));
          }}
        />
      )}
    </MobileDomain>
  );
}
