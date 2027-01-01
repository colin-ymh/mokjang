import {
  GRAY,
  GREEN,
  LOCALE,
  MAIN,
} from '../../../../../packages/constants/src';
import { MainText } from '../../../../../packages/components/src';
import styled from 'styled-components';

const PriceContainer = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 10px;
`;

export const getTranslatedMonthlySubscriptionPriceComponent = (
  basePath: LOCALE,
  price: number
) => {
  const formattedPrice = price.toLocaleString();

  if (basePath === LOCALE.EN) {
    return (
      <PriceContainer>
        <MainText fontSize={18} fontWeight={400} color={GRAY.DARK}>
          {'￦'}
        </MainText>
        <MainText fontSize={30} fontWeight={700} color={MAIN.DEFAULT}>
          {formattedPrice}
        </MainText>
        <MainText fontSize={18} fontWeight={400} color={GRAY.DARK}>
          {'per month'}
        </MainText>
      </PriceContainer>
    );
  } else {
    return (
      <PriceContainer>
        <MainText fontSize={18} fontWeight={400} color={GRAY.DARK}>
          {'월'}
        </MainText>
        <MainText fontSize={30} fontWeight={700} color={MAIN.DEFAULT}>
          {formattedPrice}
        </MainText>
        <MainText fontSize={18} fontWeight={400} color={GRAY.DARK}>
          {'원'}
        </MainText>
      </PriceContainer>
    );
  }
};

export const getTranslatedYearlySubscriptionPriceComponent = (
  basePath: LOCALE,
  price: number
) => {
  const formattedPrice = price.toLocaleString();

  if (basePath === LOCALE.EN) {
    return (
      <PriceContainer>
        <MainText fontSize={18} fontWeight={400} color={GRAY.DARK}>
          {'￦'}
        </MainText>
        <MainText fontSize={30} fontWeight={700} color={MAIN.DEFAULT}>
          {formattedPrice}
        </MainText>
        <MainText fontSize={18} fontWeight={400} color={GRAY.DARK}>
          {'per year'}
        </MainText>
      </PriceContainer>
    );
  } else {
    return (
      <PriceContainer>
        <MainText fontSize={18} fontWeight={400} color={GRAY.DARK}>
          {'연'}
        </MainText>
        <MainText fontSize={30} fontWeight={700} color={MAIN.DEFAULT}>
          {formattedPrice}
        </MainText>
        <MainText fontSize={18} fontWeight={400} color={GRAY.DARK}>
          {'원'}
        </MainText>
      </PriceContainer>
    );
  }
};

const TitlePart = styled.span`
  display: inline-block;
  white-space: pre-wrap;
`;

export const getTranslatedHeroTitle = (basePath: LOCALE) => {
  if (basePath === LOCALE.EN) {
    return (
      <>
        <TitlePart>{'A New Beginning '}</TitlePart>
        <TitlePart>{'for Church Management'}</TitlePart>
      </>
    );
  } else {
    return (
      <>
        <TitlePart>{'교회 관리의 '}</TitlePart>
        <TitlePart>{'새로운 시작'}</TitlePart>
      </>
    );
  }
};

const FreeText = styled.strong`
  color: ${GREEN.LIGHT};
  font-weight: 700;
  white-space: nowrap;
`;

export const getTranslatedHeroDescription = (basePath: LOCALE) => {
  if (basePath === LOCALE.EN) {
    return (
      <>
        Manage all church tasks from membership records to attendance in one
        platform, <FreeText>completely free</FreeText>
      </>
    );
  } else {
    return (
      <>
        교적부부터 출석관리까지 모든 교회 업무를 하나의 플랫폼에서{' '}
        <FreeText>완전 무료로</FreeText> 관리하세요
      </>
    );
  }
};
