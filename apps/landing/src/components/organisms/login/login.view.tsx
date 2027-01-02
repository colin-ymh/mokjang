import styled from 'styled-components';

import { AUTH } from '@/api/auth/auth.api';

import {
  BLACK,
  GRAY,
  LOCALE,
  MEDIA_MAX_WIDTH,
  WHITE,
} from '@mokjang/constants';
import { useScopedI18n } from '../../../../locales/client';
import {
  getGoogleLoginText,
  getKakaoLoginText,
  getNaverLoginText,
  GOOGLE_BACKGROUND_COLOR,
  GOOGLE_BORDER_COLOR,
  GOOGLE_BORDER_OPACITY,
  KAKAO_BACKGROUND_COLOR,
  KAKAO_BORDER_COLOR,
  KAKAO_BORDER_OPACITY,
  KAKAO_BORDER_RADIUS,
  NAVER_BACKGROUND_COLOR,
} from '@/constants/auth';
import { usePathname } from 'next/navigation';
import Image from 'next/image';

import Kakao from '../../../../public/png/kakao-logo.png';
import Naver from '../../../../public/png/naver-logo.png';
import Google from '../../../../public/png/google-logo.png';

const LoginContainer = styled.div`
  display: flex;
  flex: 1;
  min-height: 600px;
  justify-content: center;
  align-items: center;
  padding: 64px 24px;
  box-sizing: border-box;
  background-color: ${GRAY.SUPER_LIGHT};
  word-break: keep-all;

  @media (max-width: ${MEDIA_MAX_WIDTH.MOBILE}) {
    padding: 56px 20px;
    background-color: ${WHITE};
  }
`;

const LoginCard = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 480px;
  box-sizing: border-box;
  padding: 44px 40px 40px;
  gap: 32px;
  border-radius: 20px;
  box-shadow: 0 1px 10px rgba(0, 0, 0, 0.12);
  background-color: ${WHITE};
  text-align: center;

  @media (max-width: ${MEDIA_MAX_WIDTH.MOBILE}) {
    padding: 0;
    box-shadow: none;
  }
`;

const HeaderContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const LoginTitle = styled.h1`
  margin: 0;
  color: ${BLACK};
  font-size: 28px;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: -0.02em;

  @media (max-width: ${MEDIA_MAX_WIDTH.MOBILE}) {
    font-size: 26px;
  }
`;

const Description = styled.p<{ $fontSize: number }>`
  margin: 0;
  color: ${GRAY.DARK};
  font-size: ${({ $fontSize }) => $fontSize}px;
  line-height: 1.6;
  text-wrap: balance;
`;

const OAuthList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const OAuthItem = styled.button<{
  $borderColor?: string;
  $backgroundColor?: string;
  $borderRadius?: number;
  $borderOpacity?: number;
}>`
  cursor: pointer;
  position: relative;
  display: flex;
  width: 100%;
  height: 56px;
  padding: 0 20px;
  font-family: inherit;

  justify-content: center;
  align-items: center;
  background-color: ${({ $backgroundColor }) => $backgroundColor};
  border-radius: ${({ $borderRadius }) => $borderRadius || 12}px;
  border: ${({ $borderColor, $borderOpacity }) =>
    $borderColor
      ? `1px solid rgba(${parseInt($borderColor.slice(1, 3), 16)}, ${parseInt(
          $borderColor.slice(3, 5),
          16
        )}, ${parseInt($borderColor.slice(5, 7), 16)}, ${$borderOpacity ?? 1})`
      : 'none'};

  > img {
    position: absolute;
    left: 20px;
  }
`;

const Title = styled.span<{ $fontSize: number; color?: string }>`
  font-size: ${({ $fontSize }) => $fontSize}px;
  font-weight: 600;
  color: ${({ color }) => color || 'black'};
`;

type LoginListViewProps = {
  onClickItem: (provider?: AUTH) => void;
};

const LoginListView = ({ onClickItem }: LoginListViewProps) => {
  const pathname = usePathname();
  const locale = pathname.split('/')[1] as LOCALE;

  const t_login = useScopedI18n('login');

  return (
    <LoginContainer>
      <LoginCard>
        <HeaderContainer>
          <LoginTitle>{t_login('title')}</LoginTitle>
          <Description $fontSize={16}>{t_login('description')}</Description>
        </HeaderContainer>
        <OAuthList>
          {/* 카카오 */}
          <OAuthItem
            type="button"
            onClick={() => onClickItem(AUTH.KAKAO)}
            $backgroundColor={KAKAO_BACKGROUND_COLOR}
            $borderColor={KAKAO_BORDER_COLOR}
            $borderOpacity={KAKAO_BORDER_OPACITY}
            $borderRadius={KAKAO_BORDER_RADIUS}
          >
            <Image src={Kakao} alt={'kakao'} width={18} height={18} />
            <Title $fontSize={18}>{getKakaoLoginText(locale)}</Title>
          </OAuthItem>
          {/* 네이버 */}
          <OAuthItem
            type="button"
            onClick={() => onClickItem(AUTH.NAVER)}
            $backgroundColor={NAVER_BACKGROUND_COLOR}
          >
            <Image src={Naver} alt={'naver'} width={18} height={18} />
            <Title $fontSize={18} color={WHITE}>
              {getNaverLoginText(locale)}
            </Title>
          </OAuthItem>
          {/* 구글 */}
          <OAuthItem
            type="button"
            onClick={() => onClickItem(AUTH.GOOGLE)}
            $backgroundColor={GOOGLE_BACKGROUND_COLOR}
            $borderColor={GOOGLE_BORDER_COLOR}
            $borderOpacity={GOOGLE_BORDER_OPACITY}
          >
            <Image src={Google} alt={'google'} width={18} height={18} />
            <Title $fontSize={18} color={BLACK}>
              {getGoogleLoginText(locale)}
            </Title>
          </OAuthItem>
        </OAuthList>
        <Description $fontSize={15}>{t_login('signup')}</Description>
      </LoginCard>
    </LoginContainer>
  );
};

export default LoginListView;
