import React, { MutableRefObject } from 'react';
import styled from 'styled-components';
import {
  DAY,
  GRAY,
  MAIN,
  ORDER_DIRECTION,
  REPEAT_PERIOD,
  WHITE,
  WORSHIP,
} from '@mokjang/constants';
import { Worship } from '@mokjang/models';
import { getDayConstantByIndex, getWeekRepeatConstant } from '@mokjang/utils';
import { useI18n, useScopedI18n } from '../../../../locales/client';
import { useSelector } from 'react-redux';
import { RootState } from '@/redux/store';

const List = styled.div`
  height: 100%;
  min-height: 0;
  overflow-y: auto;
  padding: 4px 16px 24px;
  box-sizing: border-box;
  color: ${GRAY.EXTRA_DARK};
  button {
    font: inherit;
    cursor: pointer;
  }
  button:focus-visible {
    outline: 2px solid ${MAIN.DEFAULT};
    outline-offset: 3px;
  }
`;
const Intro = styled.p`
  margin: 4px 0 20px;
  color: ${GRAY.DARK};
  font-size: 14px;
  line-height: 1.6;
`;
const Sort = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
  button {
    min-height: 44px;
    padding: 8px 12px;
    border: 1px solid ${GRAY.LIGHT};
    border-radius: 8px;
    background: ${WHITE};
    color: ${GRAY.DARK};
    font-size: 13px;
  }
  button[aria-pressed='true'] {
    border-color: ${MAIN.DEFAULT};
    color: ${MAIN.DARK};
    background: ${MAIN.EXTRA_LIGHT};
  }
`;
const Card = styled.article`
  margin-bottom: 12px;
  border: 1px solid ${GRAY.LIGHT};
  border-radius: 12px;
  overflow: hidden;
  background: ${WHITE};
`;
const Open = styled.button`
  display: block;
  width: 100%;
  padding: 20px 16px 16px;
  border: 0;
  background: ${WHITE};
  text-align: left;
  color: inherit;
  h2 {
    margin: 0;
    font-size: 18px;
    line-height: 1.5;
    overflow-wrap: anywhere;
  }
  p {
    margin: 6px 0 14px;
    color: ${GRAY.DARK};
    font-size: 14px;
    line-height: 1.6;
    overflow-wrap: anywhere;
  }
`;
const Metadata = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  margin-top: 12px;
  font-size: 13px;
  line-height: 1.6;
  color: ${GRAY.DARK};
  span {
    overflow-wrap: anywhere;
  }
`;
const Actions = styled.div`
  display: flex;
  border-top: 1px solid ${GRAY.LIGHT};
  button {
    min-height: 44px;
    padding: 10px 16px;
    border: 0;
    background: ${WHITE};
    color: ${MAIN.DARK};
    font-size: 14px;
  }
  button:first-child {
    flex: 1;
    text-align: left;
    font-weight: 600;
  }
  button:last-child {
    color: ${GRAY.DARK};
  }
`;

type Props = {
  worships: Worship[];
  scrollRef: MutableRefObject<HTMLDivElement | null>;
  onScroll: () => void;
  onClickHeader: (id: WORSHIP) => void;
  onClickWorshipItem: (worship: Worship) => void;
  onClickEditWorship: (worship: Worship) => void;
};

export default function MobileWorshipList(props: Props) {
  const t = useI18n();
  const m = useScopedI18n('mobileAttendance');
  const button = useScopedI18n('button');
  const { worshipOrderBy, worshipOrderDirection } = useSelector(
    (state: RootState) => state.worshipFilter
  );
  const arrow = worshipOrderDirection === ORDER_DIRECTION.ASC ? ' ↑' : ' ↓';
  return (
    <List ref={props.scrollRef} onScroll={props.onScroll}>
      <Intro>{m('chooseServiceIntro')}</Intro>
      <Sort aria-label={m('sortServices')}>
        <button
          type="button"
          onClick={() => props.onClickHeader(WORSHIP.TITLE)}
          aria-pressed={worshipOrderBy === WORSHIP.TITLE}
        >
          {m('sortByTitle')}
          {worshipOrderBy === WORSHIP.TITLE && arrow}
        </button>
        <button
          type="button"
          onClick={() => props.onClickHeader(WORSHIP.WORSHIP_DAY)}
          aria-pressed={worshipOrderBy === WORSHIP.WORSHIP_DAY}
        >
          {m('sortByDay')}
          {worshipOrderBy === WORSHIP.WORSHIP_DAY && arrow}
        </button>
      </Sort>
      {props.worships.map((worship) => (
        <Card key={worship.id}>
          <Open type="button" onClick={() => props.onClickWorshipItem(worship)}>
            <h2>{worship.title}</h2>
            {worship.description && <p>{worship.description}</p>}
            <Metadata>
              <span>
                {t(
                  getWeekRepeatConstant(worship.repeatPeriod) as REPEAT_PERIOD
                )}{' '}
                {t(getDayConstantByIndex(worship.worshipDay) as DAY)}
              </span>
              <span>
                {worship.worshipTargetGroups.length
                  ? worship.worshipTargetGroups
                      .map((target) => target.group.name)
                      .join(', ')
                  : m('allGroups')}
              </span>
            </Metadata>
          </Open>
          <Actions>
            <button
              type="button"
              onClick={() => props.onClickWorshipItem(worship)}
            >
              {m('viewAttendance')}
            </button>
            <button
              type="button"
              onClick={() => props.onClickEditWorship(worship)}
              aria-label={`${worship.title} ${button('edit')}`}
            >
              {button('edit')}
            </button>
          </Actions>
        </Card>
      ))}
      {!props.worships.length && <Intro>{m('noServices')}</Intro>}
    </List>
  );
}
