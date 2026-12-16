import React from 'react';
import styled from 'styled-components';
import { useSelector } from 'react-redux';
import { CONCEALED, GRAY, MAIN } from '@mokjang/constants';
import {
  getDateFromDateString,
  getDateStringFromDate,
  getFormattedPhone,
} from '@mokjang/utils';
import { RootState } from '@/redux/store';
import { useI18n, useScopedI18n } from '../../../../../../locales/client';
import {
  MobileButton,
  MobileDomain,
  MobileInfo,
} from '../../../common/mobile-domain.styles';

const Content = styled(MobileDomain)`
  display: grid;
  gap: 28px;
  padding-top: 28px;
  section {
    display: grid;
    gap: 24px;
    min-width: 0;
  }
  section + section {
    border-top: 1px solid ${GRAY.LIGHT};
    padding-top: 28px;
  }
  dd button {
    color: ${MAIN.DARK};
  }
`;

type Props = {
  onClickGroupOpen?: () => void;
  onClickOfficerOpen?: () => void;
  onClickMinistryOpen?: () => void;
};
export default function MobileMemberPersonalInformation(props: Props) {
  const t = useI18n();
  const m = useScopedI18n('mobilePeople');
  const { targetMember: member } = useSelector(
    (s: RootState) => s.targetMember
  );
  const display = (value?: string) =>
    value === CONCEALED ? t(CONCEALED) : value || m('notEntered');
  const date = (value?: string) =>
    !value || value === CONCEALED
      ? display(value)
      : getDateStringFromDate(getDateFromDateString(value));
  const phone =
    member.mobilePhone && member.mobilePhone !== CONCEALED
      ? member.mobilePhone.replace(/[^\d+]/g, '')
      : '';
  return (
    <Content>
      <section>
        <h2>{t('basicInformation')}</h2>
        <MobileInfo>
          <div>
            <dt>{t('mobilePhone')}</dt>
            <dd>
              {phone ? (
                <a href={`tel:${phone}`}>
                  {getFormattedPhone(member.mobilePhone)}
                </a>
              ) : (
                display(member.mobilePhone)
              )}
            </dd>
          </div>
          <div>
            <dt>{t('birth')}</dt>
            <dd>
              {date(member.birth)}
              {member.birth &&
                member.birth !== CONCEALED &&
                ` · ${t(member.isLunar ? 'lunar' : 'solar')}`}
            </dd>
          </div>
          <div>
            <dt>{t('gender')}</dt>
            <dd>{member.gender ? t(member.gender) : m('notEntered')}</dd>
          </div>
        </MobileInfo>
      </section>
      <section>
        <h2>{t('churchInformation')}</h2>
        <MobileInfo>
          <div>
            <dt>{t('group')}</dt>
            <dd>
              {display(
                member.group?.name || member.groupHistory?.[0]?.group?.name
              )}
            </dd>
            {props.onClickGroupOpen && (
              <MobileButton
                type="button"
                onClick={props.onClickGroupOpen}
                aria-label={m('editGroup')}
              >
                {m('editGroup')}
              </MobileButton>
            )}
          </div>
          <div>
            <dt>{t('officer')}</dt>
            <dd>
              {display(
                member.officer?.name ||
                  member.officerHistory?.[0]?.officer?.name
              )}
            </dd>
            {props.onClickOfficerOpen && (
              <MobileButton type="button" onClick={props.onClickOfficerOpen}>
                {m('editOfficer')}
              </MobileButton>
            )}
          </div>
          <div>
            <dt>{t('baptism')}</dt>
            <dd>{member.baptism ? t(member.baptism) : m('notEntered')}</dd>
          </div>
          <div>
            <dt>{t('registeredAt')}</dt>
            <dd>{date(member.registeredAt)}</dd>
          </div>
          {!!member.ministryGroupHistory?.length && (
            <div>
              <dt>{t('ministries')}</dt>
              <dd>
                {member.ministryGroupHistory
                  .map((h) => h.ministryGroup?.name)
                  .filter(Boolean)
                  .join(' · ')}
              </dd>
              {props.onClickMinistryOpen && (
                <MobileButton type="button" onClick={props.onClickMinistryOpen}>
                  {m('editMinistry')}
                </MobileButton>
              )}
            </div>
          )}
        </MobileInfo>
      </section>
      <section>
        <h2>{t('personalInformation')}</h2>
        <MobileInfo>
          <div>
            <dt>{t('occupation')}</dt>
            <dd>{display(member.occupation)}</dd>
          </div>
          <div>
            <dt>{t('school')}</dt>
            <dd>{display(member.school)}</dd>
          </div>
          <div>
            <dt>{t('address')}</dt>
            <dd>
              {member.address && member.address !== CONCEALED ? (
                <a
                  href={`https://map.kakao.com/link/search/${encodeURIComponent(member.address)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {member.address}
                </a>
              ) : (
                display(member.address)
              )}
            </dd>
          </div>
          <div>
            <dt>{t('detailAddress')}</dt>
            <dd>
              {member.address === CONCEALED
                ? t(CONCEALED)
                : display(member.detailAddress)}
            </dd>
          </div>
          <div>
            <dt>{t('marriage')}</dt>
            <dd>
              {member.marriage === CONCEALED
                ? t(CONCEALED)
                : member.marriage
                  ? t(member.marriage)
                  : m('notEntered')}
            </dd>
          </div>
          <div>
            <dt>{t('detailMarriage')}</dt>
            <dd>
              {member.marriage === CONCEALED
                ? t(CONCEALED)
                : display(member.detailMarriage)}
            </dd>
          </div>
          <div>
            <dt>{t('vehicleNumber')}</dt>
            <dd>
              {member.vehicleNumber?.length
                ? member.vehicleNumber
                    .filter(Boolean)
                    .map(display)
                    .join(' · ') || m('notEntered')
                : m('notEntered')}
            </dd>
          </div>
        </MobileInfo>
      </section>
    </Content>
  );
}
