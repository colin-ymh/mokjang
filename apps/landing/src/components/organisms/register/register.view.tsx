import { ChangeEvent } from 'react';
import styled from 'styled-components';

import {
  BorderInput,
  Button,
  CheckButton,
  LabelInput,
  MainText,
} from '@mokjang/components';
import { CURSOR, GRAY, GREEN, LOCALE, MAIN, WHITE } from '@mokjang/constants';
import {
  getIsWellFormedName,
  getIsWellFormedPhone,
  getMinuteFromSecond,
  getTranslatedVerifyNumber,
} from '@mokjang/utils';

import { useI18n, useScopedI18n } from '../../../../locales/client';
import { usePathname } from 'next/navigation';

const ListContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: clamp(24px, 5vw, 50px);
  padding: clamp(32px, 8vh, 100px) clamp(12px, 5vw, 24px);
  background-color: ${WHITE};
`;

const HeaderContainer = styled.div`
  display: grid;
  gap: 12px;
  text-align: center;

  ${MainText} {
    white-space: normal;
    line-height: 1.5;
  }
`;

const ContentContainer = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 20px;
  width: min(100%, 400px);
`;

const InputContainer = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 20px;
`;

const VerifyContainer = styled(InputContainer)`
  gap: 10px;
`;

const RowContainer = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;

  > button {
    min-width: 70px;
  }
  align-items: end;
  gap: 8px;
`;

const TimeContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  column-gap: 12px;
  row-gap: 4px;

  ${MainText} {
    white-space: normal;
    overflow-wrap: anywhere;
  }
`;

const ConsentItemContainer = styled.div`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: 12px;
  border-radius: 10px;
  background-color: ${GRAY.SUPER_LIGHT};
  padding: clamp(12px, 4vw, 20px);
`;

type UserRegisterListViewProps = {
  name: string;
  mobilePhone: string;
  verifyNumber: string;
  second: number;
  isRequested: boolean;
  isVerified: boolean;
  isCollectionConsent: boolean;
  isThirdConsent: boolean;
  onChangeName: (name: ChangeEvent<HTMLInputElement>) => void;
  onChangeMobilePhone: (mobilePhone: ChangeEvent<HTMLInputElement>) => void;
  onChangeVerifyNumber: (mobilePhone: ChangeEvent<HTMLInputElement>) => void;
  onClickRequest: () => void;
  onClickVerify: () => void;
  onClickCollectionConsent: () => void;
  onClickThirdConsent: () => void;
  onClickDone: () => void;
  onClickCollectionLink: () => void;
  onClickThirdLink: () => void;
};

const RegisterView = ({
  name,
  mobilePhone,
  verifyNumber,
  second,
  isRequested,
  isVerified,
  isCollectionConsent,
  onChangeName,
  onChangeMobilePhone,
  onChangeVerifyNumber,
  onClickRequest,
  onClickVerify,
  onClickCollectionConsent,
  onClickDone,
  onClickCollectionLink,
}: UserRegisterListViewProps) => {
  const pathname = usePathname();
  const locale = pathname.split('/')[1] as LOCALE;

  const t = useI18n();
  const t_button = useScopedI18n('button');
  const t_register = useScopedI18n('register');
  const t_collection = useScopedI18n('register.consent.collection');

  return (
    <ListContainer>
      {/* 헤더 */}
      <HeaderContainer>
        <MainText fontSize={24} fontWeight={700}>
          {t_register('title')}
        </MainText>
        <MainText fontSize={16} fontWeight={400} color={GRAY.DARK}>
          {t_register('description')}
        </MainText>
      </HeaderContainer>
      {/* 컨텐츠 */}
      <ContentContainer>
        <InputContainer>
          {/* 이름 */}
          <LabelInput
            value={name}
            label={t('name')}
            height={40}
            onChange={onChangeName}
            disabled={isVerified}
          />
          <VerifyContainer>
            {/* 전화번호 */}
            <RowContainer>
              <LabelInput
                value={mobilePhone}
                label={t('mobilePhone')}
                height={40}
                onChange={onChangeMobilePhone}
                disabled={isVerified}
              />
              <Button
                text={isRequested ? t_button('reRequest') : t_button('request')}
                height={44}
                width="auto"
                onClick={onClickRequest}
                backgroundColor={
                  !isVerified &&
                  getIsWellFormedName(name) &&
                  getIsWellFormedPhone(mobilePhone)
                    ? MAIN.DEFAULT
                    : GRAY.SEMI_LIGHT
                }
                disabled={
                  !(
                    !isVerified &&
                    getIsWellFormedName(name) &&
                    getIsWellFormedPhone(mobilePhone)
                  )
                }
              />
            </RowContainer>
            {/* 인증번호 */}
            {second > 0 && !isVerified && (
              <RowContainer>
                <BorderInput
                  value={verifyNumber}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  aria-label={t('verifyNumber')}
                  height={40}
                  onChange={onChangeVerifyNumber}
                  disabled={isVerified}
                />
                <Button
                  text={t_button('confirm')}
                  height={40}
                  width="auto"
                  backgroundColor={
                    !isVerified && isRequested && verifyNumber.length === 6
                      ? MAIN.DEFAULT
                      : GRAY.SEMI_LIGHT
                  }
                  disabled={
                    !(!isVerified && isRequested && verifyNumber.length === 6)
                  }
                  onClick={onClickVerify}
                />
              </RowContainer>
            )}
            {(isVerified || second > 0) && (
              <TimeContainer role="status">
                {isVerified && (
                  <MainText color={GREEN.DEFAULT} fontSize={12}>
                    {t_register('verifyComplete')}
                  </MainText>
                )}
                {!isVerified && isRequested && (
                  <MainText color={GRAY.DARK} fontSize={12}>
                    {getTranslatedVerifyNumber(locale, mobilePhone)}
                  </MainText>
                )}
                {!isVerified && isRequested && (
                  <MainText color={MAIN.DEFAULT} fontSize={12}>
                    {getMinuteFromSecond(second)}
                  </MainText>
                )}
              </TimeContainer>
            )}
          </VerifyContainer>
        </InputContainer>
        <ConsentItemContainer>
          <CheckButton
            value={isCollectionConsent}
            onChange={onClickCollectionConsent}
          />
          <MainText
            fontWeight={500}
            onClick={onClickCollectionLink}
            textDecoration="underline"
            color={MAIN.DEFAULT}
            cursor={CURSOR.POINTER}
            whiteSpace="normal"
          >
            {t_collection('title')}
          </MainText>
        </ConsentItemContainer>
        <Button
          text={t_button('registerDone')}
          height={44}
          backgroundColor={
            isVerified && isCollectionConsent ? MAIN.DEFAULT : GRAY.SEMI_LIGHT
          }
          disabled={!(isVerified && isCollectionConsent)}
          onClick={onClickDone}
        />
      </ContentContainer>
    </ListContainer>
  );
};

export default RegisterView;
