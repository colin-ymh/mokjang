'use client';

import Image from 'next/image';
import styled from 'styled-components';
import { useScopedI18n } from '../../../../../locales/client';
import { Button } from '@mokjang/components';
import {
  BLACK,
  GRAY,
  LOCALE,
  MEDIA_MAX_WIDTH,
  WHITE,
} from '@mokjang/constants';
import Inner from '@/components/atoms/layout/inner/inner';

import BackgroundImage from '../../../../../public/png/hero-background.png';
import { useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import {
  getTranslatedHeroDescription,
  getTranslatedHeroTitle,
} from '@/hooks/translate/translate';
import { usePathname } from 'next/navigation';

const HeroContainer = styled.section`
  position: relative;
  display: flex;
  min-height: 600px;
  overflow: hidden;
  align-items: center;
  background-color: ${BLACK};

  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    min-height: 540px;
  }

  @media (max-width: ${MEDIA_MAX_WIDTH.MOBILE}) {
    min-height: 560px;
  }
`;

const Background = styled(Image)`
  object-fit: cover;
  object-position: 60% 50%;
`;

/* 글자가 놓이는 쪽만 어둡게 한다. 색상 뒤 두 자리는 투명도(16진수) */
const Overlay = styled.div`
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    ${BLACK}c7 0%,
    ${BLACK}99 48%,
    ${BLACK}2e 100%
  );

  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    background: linear-gradient(
      90deg,
      ${BLACK}cc 0%,
      ${BLACK}a8 62%,
      ${BLACK}4d 100%
    );
  }

  @media (max-width: ${MEDIA_MAX_WIDTH.MOBILE}) {
    background: linear-gradient(
      180deg,
      ${BLACK}80 0%,
      ${BLACK}b3 45%,
      ${BLACK}c7 100%
    );
  }
`;

const Content = styled(Inner)`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding-block: 64px;
  gap: 24px;

  @media (max-width: ${MEDIA_MAX_WIDTH.MOBILE}) {
    padding-block: 56px;
    gap: 20px;
  }
`;

const Title = styled.h1`
  margin: 0;
  max-width: 760px;
  color: ${WHITE};
  font-size: clamp(50px, 4.8vw, 64px);
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.02em;

  @media (max-width: ${MEDIA_MAX_WIDTH.MOBILE}) {
    font-size: 42px;
  }
`;

const Description = styled.p`
  margin: 0;
  max-width: 26.5em;
  color: ${GRAY.SUPER_LIGHT};
  font-size: clamp(18px, 1.6vw, 21px);
  line-height: 1.65;
`;

const ButtonContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 14px;

  @media (max-width: ${MEDIA_MAX_WIDTH.MOBILE}) {
    flex-direction: column;
    width: 100%;
    gap: 12px;

    > button {
      width: 100%;
      height: 56px;
    }
  }
`;

const primaryButton = {
  width: 'auto',
  height: 60,
  columnPadding: 40,
  borderRadius: 10,
  fontSize: 18,
  fontWeight: 600,
} as const;

const outlineButton = {
  ...primaryButton,
  columnPadding: 30,
  backgroundColor: `${BLACK}40`,
  borderColor: `${WHITE}bf`,
};

export type HeroViewProps = {
  onClickOpenChurch: () => void;
  onClickCreateChurch: () => void;
  onClickJoin: () => void;
  onClickStart: () => void;
  onClickDonate: () => void;
};

const HeroView = ({
  onClickOpenChurch,
  onClickCreateChurch,
  onClickJoin,
  onClickStart,
  onClickDonate,
}: HeroViewProps) => {
  const pathname = usePathname();
  const locale = pathname.split('/')[1] as LOCALE;

  const t_button = useScopedI18n('button');
  const { user } = useSelector((state: RootState) => state.user);

  return (
    <HeroContainer>
      <Background src={BackgroundImage} alt="" fill priority sizes="100vw" />
      <Overlay aria-hidden />
      <Content>
        <Title>{getTranslatedHeroTitle(locale)}</Title>
        <Description>{getTranslatedHeroDescription(locale)}</Description>
        {user?.id ? (
          user.churchUser.length > 0 ? (
            <ButtonContainer>
              <Button
                {...primaryButton}
                text={t_button('openChurch')}
                onClick={onClickOpenChurch}
              />
            </ButtonContainer>
          ) : (
            <ButtonContainer>
              <Button
                {...primaryButton}
                text={t_button('createChurch')}
                onClick={onClickCreateChurch}
              />
              <Button
                {...outlineButton}
                text={t_button('join')}
                onClick={onClickJoin}
              />
            </ButtonContainer>
          )
        ) : (
          <ButtonContainer>
            <Button
              {...primaryButton}
              text={t_button('startForFree')}
              onClick={onClickStart}
            />
            <Button
              {...outlineButton}
              text={t_button('donate')}
              onClick={onClickDonate}
            />
          </ButtonContainer>
        )}
      </Content>
    </HeroContainer>
  );
};

export default HeroView;
