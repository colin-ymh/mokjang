import React from 'react';
import styled from 'styled-components';
import { useSelector } from 'react-redux';
import { GRAY, TASK_STATUS } from '@mokjang/constants';
import { RootState } from '@/redux/store';
import {
  getDateFromDateString,
  getDateStringFromDate,
  getTimeStringFromDate,
} from '@mokjang/utils';
import { sanitizeHtml } from '@/utils/sanitize';
import { useI18n, useScopedI18n } from '../../../../locales/client';
import MemberProfilePopupButton from '../common/button/member-profile-popup-button';
import { useTaskStatusDropdownItems } from '@/hooks/dropdown/dropdown-items';
import {
  MobileDomain,
  MobileField,
  MobileHint,
  MobileInfo,
} from '../common/mobile-domain.styles';

const Detail = styled(MobileDomain)`
  display: grid;
  gap: 28px;
  padding-top: 24px;
  h1 {
    font-size: 25px;
    line-height: 1.45;
    margin: 0;
    overflow-wrap: anywhere;
  }
  section {
    display: grid;
    gap: 20px;
    border-top: 1px solid ${GRAY.LIGHT};
    padding-top: 24px;
    min-width: 0;
  }
`;
const RichText = styled.div`
  font-size: 16px;
  line-height: 1.7;
  overflow-wrap: anywhere;
  p {
    margin: 0 0 16px;
  }
  img,
  video,
  iframe {
    max-width: 100%;
    height: auto;
  }
  table {
    display: block;
    max-width: 100%;
    overflow-x: auto;
  }
`;
export default function MobileVisitationInformation({
  onChangeStatus,
}: {
  onChangeStatus?: (status: TASK_STATUS) => void;
}) {
  const t = useI18n();
  const m = useScopedI18n('mobileVisits');
  const statuses = useTaskStatusDropdownItems();
  const { targetVisitation: visit } = useSelector(
    (s: RootState) => s.targetVisitation
  );
  const start = visit.startDate ? getDateFromDateString(visit.startDate) : null;
  const end = visit.endDate ? getDateFromDateString(visit.endDate) : null;
  const content = visit.visitationDetails?.[0]?.visitationContent;
  const prayer = visit.visitationDetails?.[0]?.visitationPray;
  return (
    <Detail>
      <MobileHint>{t(visit.status)}</MobileHint>
      <h1>{visit.title}</h1>
      <MobileHint>
        {start && getDateStringFromDate(start)} ·{' '}
        {start && getTimeStringFromDate(start)} –{' '}
        {end && getTimeStringFromDate(end)}
      </MobileHint>
      <section>
        <h2>{t('visitedMember')}</h2>
        {visit.members?.map((member) => (
          <MemberProfilePopupButton member={member} key={member.id} />
        ))}
        <MobileInfo>
          <div>
            <dt>{t('inCharge')}</dt>
            <dd>{visit.inCharge?.name || m('notEntered')}</dd>
          </div>
          <div>
            <dt>{t('receiver')}</dt>
            <dd>
              {visit.reports
                ?.map((report) => report.receiver.name)
                .join(' · ') || m('notEntered')}
            </dd>
          </div>
        </MobileInfo>
      </section>
      <section>
        <h2>{t('visitationContent')}</h2>
        {content && content.replace(/<[^>]*>/g, '').trim() ? (
          <RichText
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(content) }}
          />
        ) : (
          <MobileHint>{m('noContent')}</MobileHint>
        )}
      </section>
      <section>
        <h2>{t('visitationPray')}</h2>
        {prayer && prayer.replace(/<[^>]*>/g, '').trim() ? (
          <RichText
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(prayer) }}
          />
        ) : (
          <MobileHint>{m('noPrayer')}</MobileHint>
        )}
      </section>
      {onChangeStatus && (
        <MobileField>
          {m('statusFilter')}
          <select
            value={visit.status}
            onChange={(e) => onChangeStatus(e.target.value as TASK_STATUS)}
          >
            {statuses.map((status) => (
              <option key={status.value} value={status.value}>
                {status.title}
              </option>
            ))}
          </select>
        </MobileField>
      )}
    </Detail>
  );
}
