import React, { useState } from 'react';
import styled from 'styled-components';
import { useSelector } from 'react-redux';
import {
  getDateFromDateString,
  getDateStringFromDate,
  getTimeStringFromDate,
} from '@mokjang/utils';
import { RootState } from '@/redux/store';
import Quill from '@/components/atoms/common/input/quill';
import MobileMemberPicker from '../common/mobile-member-picker';
import {
  MobileButton,
  MobileField,
  MobilePickerTrigger,
  MobileForm,
  MobileGrid,
  MobileHint,
} from '../common/mobile-domain.styles';
import { useI18n, useScopedI18n } from '../../../../locales/client';
import type { AddVisitationViewProps } from '@/components/organisms/visitation/add/add-visitation.view';

const Form = styled(MobileForm)`
  .ql-editor {
    font-size: 16px;
    min-height: 140px;
    line-height: 1.65;
  }
  .ql-toolbar {
    height: auto;
    min-height: 44px;
  }
  .ql-toolbar button {
    min-height: 28px;
  }
`;

export default function MobileVisitationForm(props: AddVisitationViewProps) {
  const t = useI18n();
  const m = useScopedI18n('mobileVisits');
  const { targetVisitation: visit } = useSelector(
    (s: RootState) => s.targetVisitation
  );
  const [pickingMembers, setPickingMembers] = useState(false);
  const [pickingManager, setPickingManager] = useState(false);
  const [pickingReceivers, setPickingReceivers] = useState(false);
  const toMinutes = (value: string) => {
    const [hour, minute] = value.split(':').map(Number);
    return hour * 60 + minute;
  };
  return (
    <Form>
      <MobileHint>
        {props.isEdit ? m('editIntro') : m('registerIntro')}
      </MobileHint>
      <MobileField>
        {t('title')} *
        <input
          required
          value={visit.title}
          onChange={props.onChangeTitle}
          maxLength={100}
        />
      </MobileField>
      <MobileField>
        {t('visitedMember')} *
        <MobilePickerTrigger
          type="button"
          aria-haspopup="dialog"
          onClick={() => setPickingMembers(true)}
        >
          <span>
            {props.visitedMembers.map((member) => member.title).join(' · ') ||
              m('chooseMembers')}
          </span>
        </MobilePickerTrigger>
      </MobileField>
      {props.visitedMembers.length > 0 && (
        <div>
          {props.visitedMembers.map((member) => (
            <MobileButton
              type="button"
              key={member.value}
              aria-label={m('removePerson', { name: member.title })}
              onClick={() => props.onClickDeleteVisitedMember(member.value)}
            >
              {member.title} ×
            </MobileButton>
          ))}
        </div>
      )}
      <MobileHint>{m('multipleHint')}</MobileHint>
      <MobileField>
        {t('date')} *
        <input
          type="date"
          required
          value={
            visit.startDate
              ? getDateStringFromDate(getDateFromDateString(visit.startDate))
              : ''
          }
          onChange={(e) => {
            if (e.target.value)
              props.onChangeStartDate(getDateFromDateString(e.target.value));
          }}
        />
      </MobileField>
      <MobileGrid>
        <MobileField>
          {m('startTime')} *
          <input
            type="time"
            required
            disabled={!visit.startDate}
            value={
              visit.startDate
                ? getTimeStringFromDate(getDateFromDateString(visit.startDate))
                : ''
            }
            onChange={(e) => {
              if (e.target.value)
                props.onChangeStartTime(toMinutes(e.target.value));
            }}
          />
        </MobileField>
        <MobileField>
          {m('endTime')} *
          <input
            type="time"
            required
            disabled={!visit.endDate}
            value={
              visit.endDate
                ? getTimeStringFromDate(getDateFromDateString(visit.endDate))
                : ''
            }
            onChange={(e) => {
              if (e.target.value)
                props.onChangeEndTime(toMinutes(e.target.value));
            }}
          />
        </MobileField>
      </MobileGrid>
      <MobileField>
        {t('inCharge')} *
        <MobilePickerTrigger
          type="button"
          aria-haspopup="dialog"
          onClick={() => setPickingManager(true)}
        >
          <span>
            {props.inCharge.map((member) => member.title).join(' · ') ||
              m('chooseManager')}
          </span>
        </MobilePickerTrigger>
      </MobileField>
      <MobileField>
        {t('receiver')}
        <MobilePickerTrigger
          type="button"
          aria-haspopup="dialog"
          onClick={() => setPickingReceivers(true)}
        >
          <span>
            {props.receivers.map((member) => member.title).join(' · ') ||
              m('chooseReceivers')}
          </span>
        </MobilePickerTrigger>
      </MobileField>
      <MobileHint>{m('optionalReceivers')}</MobileHint>
      <section>
        <h2>{t('visitationContent')}</h2>
        <Quill
          value={visit.visitationDetails?.[0]?.visitationContent || ''}
          onChange={props.onChangeContent}
          minHeight={180}
          placeholder={t('placeholder.visitationContent')}
        />
      </section>
      <section>
        <h2>{t('visitationPray')}</h2>
        <Quill
          value={visit.visitationDetails?.[0]?.visitationPray || ''}
          onChange={props.onChangePray}
          minHeight={180}
          placeholder={t('placeholder.visitationPray')}
        />
      </section>
      {pickingMembers && (
        <MobileMemberPicker
          multiple
          title={t('visitedMember')}
          selected={props.visitedMembers}
          onChange={props.onChangeVisitedMembers}
          onClose={() => setPickingMembers(false)}
        />
      )}
      {pickingManager && (
        <MobileMemberPicker
          isManager
          title={t('inCharge')}
          selected={props.inCharge}
          onChange={props.onChangeInCharge}
          onClose={() => setPickingManager(false)}
        />
      )}
      {pickingReceivers && (
        <MobileMemberPicker
          isManager
          multiple
          title={t('receiver')}
          selected={props.receivers}
          onChange={props.onChangeReceivers}
          onClose={() => setPickingReceivers(false)}
        />
      )}
    </Form>
  );
}
