import React from 'react';
import styled from 'styled-components';
import { useSelector } from 'react-redux';
import { ProfileImage } from '@mokjang/components';
import { CONCEALED, GRAY, MAIN } from '@mokjang/constants';
import { RootState } from '@/redux/store';
import { useI18n, useScopedI18n } from '../../../../../../locales/client';
import { MobileDomain, MobileHint } from '../../../common/mobile-domain.styles';

const Header = styled(MobileDomain)`
  padding-top: 24px;
  padding-bottom: 20px;
  > div:first-child {
    display: flex;
    align-items: center;
    gap: 16px;
    min-width: 0;
  }
  h2 {
    font-size: 24px;
    overflow-wrap: anywhere;
  }
  nav {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    margin-top: 24px;
  }
  a,
  nav span {
    display: flex;
    min-height: 48px;
    align-items: center;
    justify-content: center;
    border: 1px solid ${GRAY.LIGHT};
    border-radius: 10px;
    text-decoration: none;
    color: ${MAIN.DARK};
    font-weight: 600;
    font-size: 14px;
  }
  nav span {
    color: ${GRAY.DARK};
  }
`;
export default function MobileMemberProfileHeader() {
  const t = useI18n();
  const m = useScopedI18n('mobilePeople');
  const { targetMember: member } = useSelector(
    (s: RootState) => s.targetMember
  );
  const phone =
    member.mobilePhone && member.mobilePhone !== CONCEALED
      ? member.mobilePhone.replace(/[^\d+]/g, '')
      : '';
  return (
    <Header>
      <div>
        <ProfileImage value={member.profileImageUrl} width={64} height={64} />
        <div>
          <h2>{member.name}</h2>
          <MobileHint>
            {[
              member.officer?.name || member.officerHistory?.[0]?.officer?.name,
              member.group?.name ||
                member.groupHistory?.[0]?.group?.name ||
                t('noGroup'),
            ]
              .filter(Boolean)
              .join(' · ')}
          </MobileHint>
        </div>
      </div>
      <nav aria-label={m('contactActions')}>
        {phone ? (
          <>
            <a href={`tel:${phone}`}>{m('call')}</a>
            <a href={`sms:${phone}`}>{m('message')}</a>
          </>
        ) : (
          <span>{m('noContact')}</span>
        )}
      </nav>
    </Header>
  );
}
