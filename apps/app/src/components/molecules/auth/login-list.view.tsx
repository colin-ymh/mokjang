import { ChangeEvent } from 'react';
import styled from 'styled-components';

import { AUTH } from '../../../api/auth/auth.api';

import { MainText } from '@mokjang/components';
import { BLACK, DESTRUCTIVE, GRAY } from '@mokjang/constants';
import { SIZE } from '@mokjang/constants';
import { LabelInput } from '@mokjang/components';
import { Button } from '@mokjang/components';

const ListContainer = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;

  gap: 10px;
  padding: 10px;
  width: 80%;
`;

const TextContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const InputContainer = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 100%;
  gap: 10px;
`;

const OAuthItem = styled.div`
  cursor: pointer;
  display: flex;
  border-radius: 5px;
  border: 1px solid ${GRAY.SEMI_LIGHT};
  height: 40px;
  width: 100%;
  justify-content: center;
  align-items: center;
`;

type LoginListViewProps = {
  errorMessage: string;
  isLoading: boolean;
  name: string;
  phone: string;
  onChangeName: (event: ChangeEvent<HTMLInputElement>) => void;
  onChangePhone: (event: ChangeEvent<HTMLInputElement>) => void;
  onClickItem: (provider?: AUTH) => void;
};

const LoginListView = ({
  errorMessage,
  isLoading,
  name,
  phone,
  onChangeName,
  onChangePhone,
  onClickItem,
}: LoginListViewProps) => {
  return (
    <ListContainer>
      <TextContainer>
        <MainText size={SIZE.LARGE}>{'목장 테스트 로그인'}</MainText>
        <MainText size={SIZE.MEDIUM} color={GRAY.DEFAULT}>
          {'테스트용 로그인을 위한 화면입니다.'}
        </MainText>
        <MainText size={SIZE.MEDIUM} color={GRAY.DEFAULT}>
          {'이름과 전화번호가 아이디와 비밀번호로 사용됩니다.'}
        </MainText>
      </TextContainer>
      <InputContainer>
        <LabelInput label={'이름'} value={name} onChange={onChangeName} />
        <LabelInput label={'전화번호'} value={phone} onChange={onChangePhone} />
      </InputContainer>
      {errorMessage && (
        <div role="alert">
          <MainText color={DESTRUCTIVE.DEFAULT}>{errorMessage}</MainText>
        </div>
      )}
      <Button
        text={'로그인'}
        onClick={() => onClickItem()}
        height={40}
        disabled={isLoading || !name.trim() || !phone.trim()}
      />

      <OAuthItem onClick={() => onClickItem(AUTH.NAVER)}>
        <MainText color={BLACK}>{'네이버'}</MainText>
      </OAuthItem>
      <OAuthItem onClick={() => onClickItem(AUTH.GOOGLE)}>
        <MainText color={BLACK}>{'구글'}</MainText>
      </OAuthItem>
      <OAuthItem onClick={() => onClickItem(AUTH.KAKAO)}>
        <MainText color={BLACK}>{'카카오'}</MainText>
      </OAuthItem>
      <OAuthItem>
        <MainText color={BLACK}>{'애플'}</MainText>
      </OAuthItem>
    </ListContainer>
  );
};

export default LoginListView;
