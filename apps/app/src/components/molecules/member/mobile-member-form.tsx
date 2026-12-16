import React, { ChangeEvent } from 'react';
import { useSelector } from 'react-redux';
import KoreanLunarCalendar from 'korean-lunar-calendar';
import {
  BAPTISM,
  BLANK,
  CONCEALED,
  GENDER,
  MARRIAGE,
} from '@mokjang/constants';
import { CustomPopup } from '@mokjang/components';
import {
  getDateFromDateString,
  getDateStringFromDate,
  getFormattedPhone,
  getIsWellFormedPhone,
} from '@mokjang/utils';
import { RootState } from '@/redux/store';
import ProfileImageInput from '@/components/atoms/common/image/profile-image-input';
import SelectGroupHierarchy from '@/components/organisms/group/select-group-hierarchy';
import { getGroup } from '@/utils/group';
import { useI18n, useScopedI18n } from '../../../../locales/client';
import {
  MobileButton,
  MobileField,
  MobileForm,
  MobileGrid,
  MobileHint,
} from '../common/mobile-domain.styles';

export type MobileMemberFormProps = {
  isEdit?: boolean;
  onChangeName: (event: ChangeEvent<HTMLInputElement>) => void;
  onChangeMobilePhone: (event: ChangeEvent<HTMLInputElement>) => void;
  onChangeProfileImage: (
    image: File | null | undefined,
    thumb?: string
  ) => void;
  onChangeBirth: (date: Date | null) => void;
  onChangeIsLunar: (value: boolean) => void;
  onClickIsLeafMonth: (value: boolean) => void;
  onChangeOccupation: (event: ChangeEvent<HTMLInputElement>) => void;
  onChangeDetailAddress: (event: ChangeEvent<HTMLInputElement>) => void;
  onChangeSchool: (event: ChangeEvent<HTMLInputElement>) => void;
  onChangeVehicleNumber: (
    event: ChangeEvent<HTMLInputElement>,
    index: number
  ) => void;
  onChangeMarriage: (value: MARRIAGE) => void;
  onChangeDetailMarriage: (event: ChangeEvent<HTMLInputElement>) => void;
  onChangeGender: (value: GENDER) => void;
  onClickAddress: () => void;
  onChangeBaptism: (baptism: BAPTISM) => void;
  onChangeRegisteredAt: (date: Date | null) => void;
  onChangeOfficer?: (id: string) => void;
  onChangeGroup?: (id: string | null) => void;
  isSelectGroupShown?: boolean;
  onClickGroupOpen?: () => void;
  onClickGroupClose?: () => void;
};

export default function MobileMemberForm(props: MobileMemberFormProps) {
  const t = useI18n();
  const m = useScopedI18n('mobilePeople');
  const { targetMember: member } = useSelector(
    (s: RootState) => s.targetMember
  );
  const { officers, groups } = useSelector((s: RootState) => s.church);
  const dateValue = (value: string) =>
    value && value !== CONCEALED
      ? getDateStringFromDate(getDateFromDateString(value))
      : BLANK;
  const leap = new KoreanLunarCalendar();
  const ordinary = new KoreanLunarCalendar();
  const [year, month, day] = dateValue(member.birth).split('-').map(Number);
  const leapAllowed =
    member.isLunar &&
    Boolean(year && month && day) &&
    leap.setLunarDate(year, month, day, true) &&
    ordinary.setLunarDate(year, month, day, false) &&
    JSON.stringify(leap.getSolarCalendar()) !==
      JSON.stringify(ordinary.getSolarCalendar());
  const hidden = (value: string | undefined) => value === CONCEALED;
  const display = (value: string | undefined) =>
    hidden(value) ? t(CONCEALED) : value || BLANK;
  return (
    <MobileForm>
      <MobileHint>
        {props.isEdit ? m('editIntro') : m('registerIntro')}
      </MobileHint>
      <ProfileImageInput
        width={64}
        height={64}
        value={member.profileImageUrl}
        onChange={props.onChangeProfileImage}
      />
      <section>
        <h2>{t('basicInformation')}</h2>
        <MobileField>
          {t('name')} *
          <input
            required
            autoComplete="name"
            value={member.name}
            onChange={props.onChangeName}
          />
        </MobileField>
        <MobileField>
          {t('mobilePhone')} *
          <input
            required
            type="tel"
            autoComplete="tel"
            value={
              hidden(member.mobilePhone)
                ? t(CONCEALED)
                : getFormattedPhone(member.mobilePhone)
            }
            disabled={hidden(member.mobilePhone)}
            onChange={props.onChangeMobilePhone}
            aria-invalid={Boolean(
              member.mobilePhone &&
                !hidden(member.mobilePhone) &&
                !getIsWellFormedPhone(member.mobilePhone)
            )}
          />
          {member.mobilePhone &&
            !hidden(member.mobilePhone) &&
            !getIsWellFormedPhone(member.mobilePhone) && (
              <small>{m('phoneInvalid')}</small>
            )}
        </MobileField>
        <MobileField>
          {t('birth')}
          <input
            type="date"
            value={dateValue(member.birth)}
            disabled={hidden(member.birth)}
            max={getDateStringFromDate(new Date())}
            onChange={(e) => {
              if (e.target.value)
                props.onChangeBirth(getDateFromDateString(e.target.value));
            }}
          />
        </MobileField>
        <MobileGrid role="group" aria-label={t('lunar')}>
          <MobileButton
            type="button"
            $primary={!member.isLunar}
            aria-pressed={!member.isLunar}
            onClick={() => props.onChangeIsLunar(false)}
          >
            {t('solar')}
          </MobileButton>
          <MobileButton
            type="button"
            $primary={member.isLunar}
            aria-pressed={member.isLunar}
            onClick={() => props.onChangeIsLunar(true)}
          >
            {t('lunar')}
          </MobileButton>
        </MobileGrid>
        {leapAllowed && (
          <label>
            <input
              type="checkbox"
              checked={member.isLeafMonth}
              onChange={(e) => props.onClickIsLeafMonth(e.target.checked)}
            />{' '}
            {t('leafMonth')}
          </label>
        )}
        <MobileField>
          {t('gender')}
          <select
            value={member.gender || BLANK}
            onChange={(e) => props.onChangeGender(e.target.value as GENDER)}
          >
            <option value="" disabled>
              {m('notSelected')}
            </option>
            {Object.values(GENDER).map((value) => (
              <option value={value} key={value}>
                {t(value)}
              </option>
            ))}
          </select>
        </MobileField>
      </section>
      <details open={props.isEdit || undefined}>
        <summary>
          {t('personalInformation')}
          {!props.isEdit && ` · ${m('optional')}`}
        </summary>
        <section>
          <MobileField>
            {t('occupation')}
            <input
              value={display(member.occupation)}
              disabled={hidden(member.occupation)}
              onChange={props.onChangeOccupation}
            />
          </MobileField>
          <MobileField>
            {t('school')}
            <input
              value={display(member.school)}
              disabled={hidden(member.school)}
              onChange={props.onChangeSchool}
            />
          </MobileField>
          <MobileField>
            {t('address')}
            <button
              type="button"
              disabled={hidden(member.address)}
              onClick={props.onClickAddress}
            >
              {display(member.address) || m('findAddress')}
            </button>
          </MobileField>
          <MobileField>
            {t('detailAddress')}
            <input
              value={display(member.detailAddress)}
              disabled={hidden(member.address) || hidden(member.detailAddress)}
              onChange={props.onChangeDetailAddress}
            />
          </MobileField>
          <MobileField>
            {t('marriage')}
            <select
              value={member.marriage || MARRIAGE.NONE}
              disabled={member.marriage === CONCEALED}
              onChange={(e) =>
                props.onChangeMarriage(e.target.value as MARRIAGE)
              }
            >
              {member.marriage === CONCEALED && (
                <option value={CONCEALED}>{t(CONCEALED)}</option>
              )}
              {Object.values(MARRIAGE).map((value) => (
                <option key={value} value={value}>
                  {t(value)}
                </option>
              ))}
            </select>
          </MobileField>
          <MobileField>
            {t('detailMarriage')}
            <input
              value={display(member.detailMarriage)}
              disabled={
                hidden(member.detailMarriage) || member.marriage === CONCEALED
              }
              onChange={props.onChangeDetailMarriage}
            />
          </MobileField>
          {(member.vehicleNumber?.length ? member.vehicleNumber : [BLANK]).map(
            (value, index) => (
              <MobileField key={index}>
                {t('vehicleNumber')} {index + 1}
                <input
                  value={display(value)}
                  disabled={hidden(value)}
                  onChange={(e) => props.onChangeVehicleNumber(e, index)}
                />
              </MobileField>
            )
          )}
        </section>
      </details>
      <details open={props.isEdit || undefined}>
        <summary>
          {t('churchInformation')}
          {!props.isEdit && ` · ${m('optional')}`}
        </summary>
        <section>
          {props.isEdit && (
            <>
              <MobileField>
                {t('officer')}
                <input
                  readOnly
                  value={
                    member.officer?.name ||
                    member.officerHistory?.[0]?.officer?.name ||
                    m('notEntered')
                  }
                />
              </MobileField>
              <MobileField>
                {t('group')}
                <input
                  readOnly
                  value={
                    member.group?.name ||
                    member.groupHistory?.[0]?.group?.name ||
                    t('noGroup')
                  }
                />
              </MobileField>
            </>
          )}
          <MobileHint>
            {props.isEdit ? m('churchHistoryHint') : m('groupAfterRegister')}
          </MobileHint>
          <MobileField>
            {t('baptism')}
            <select
              value={member.baptism || BAPTISM.NONE}
              onChange={(e) => props.onChangeBaptism(e.target.value as BAPTISM)}
            >
              {Object.values(BAPTISM).map((value) => (
                <option key={value} value={value}>
                  {t(value)}
                </option>
              ))}
            </select>
          </MobileField>
          <MobileField>
            {t('registeredAt')}
            <input
              type="date"
              value={dateValue(member.registeredAt)}
              onChange={(e) => {
                if (e.target.value)
                  props.onChangeRegisteredAt(
                    getDateFromDateString(e.target.value)
                  );
              }}
            />
          </MobileField>
        </section>
      </details>
      {props.isSelectGroupShown && props.onClickGroupClose && (
        <CustomPopup
          isShow
          onClickClose={props.onClickGroupClose}
          onClickCancel={props.onClickGroupClose}
          headerTitle={t('group')}
          cancelText={t('button.close')}
          width={420}
          height={600}
        >
          <MobileForm>
            <SelectGroupHierarchy
              isDefaultOpen
              onChange={(id) => props.onChangeGroup?.(id)}
            />
          </MobileForm>
        </CustomPopup>
      )}
    </MobileForm>
  );
}
