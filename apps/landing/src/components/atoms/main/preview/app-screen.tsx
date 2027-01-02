import { ReactNode } from 'react';
import styled, { keyframes } from 'styled-components';
import { BLACK, GRAY, MAIN, WHITE } from '@mokjang/constants';
import { Svg } from '@mokjang/assets';
import { SvgIcon } from '@mokjang/components';
import Avatar from '@/components/atoms/main/preview/avatar';
import { useScopedI18n } from '../../../../../locales/client';

const Screen = styled.div`
  display: flex;
  flex-direction: column;
  height: 572px;
  box-sizing: border-box;
  border: 1px solid ${GRAY.LIGHT};
  border-radius: 14px;
  background-color: ${WHITE};
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.1);
  color: ${BLACK};
  overflow: hidden;
`;

const TopBar = styled.div`
  display: flex;
  flex: none;
  height: 48px;
  align-items: center;
  gap: 12px;
  padding: 0 18px;
  border-bottom: 1px solid ${GRAY.LIGHT};
  font-size: 13px;
  font-weight: 600;
`;

const Logo = styled.b`
  flex: 1;
  color: ${MAIN.DEFAULT};
  font-size: 18px;
  font-weight: 700;
`;

const fadeIn = keyframes`
  from {
    opacity: 0;
  }
`;

const Body = styled.div`
  display: flex;
  flex: 1;
  min-height: 0;
  animation: ${fadeIn} 0.4s;
`;

const SideMenu = styled.div`
  display: flex;
  flex: none;
  flex-direction: column;
  width: 122px;
  box-sizing: border-box;
  gap: 20px;
  padding: 14px 0 14px 18px;
  border-right: 1px solid ${GRAY.LIGHT};

  /* 본문 자리가 모자라는 너비에서는 메뉴를 뺀다 */
  @media (max-width: 1279px) {
    display: none;
  }
`;

const MenuItem = styled.span<{ $isSelected: boolean }>`
  display: flex;
  align-items: center;
  gap: 9px;
  color: ${({ $isSelected }) => ($isSelected ? BLACK : GRAY.DARK)};
  font-size: 14px;
  font-weight: ${({ $isSelected }) => ($isSelected ? 600 : 500)};
  line-height: 1.4;
`;

const MENUS = [
  { id: 'home', icon: Svg.Home },
  { id: 'member', icon: Svg.Users },
  { id: 'worship', icon: Svg.Cross },
  { id: 'visitation', icon: Svg.Heart },
  { id: 'task', icon: Svg.Briefcase },
  { id: 'education', icon: Svg.AcademicCap },
  { id: 'schedule', icon: Svg.Calendar },
] as const;

type AppScreenProps = {
  menu: (typeof MENUS)[number]['id'];
  label: string;
  children: ReactNode;
};

/** 상단 바와 왼쪽 메뉴를 갖춘 제품 화면 예시 */
const AppScreen = ({ menu, label, children }: AppScreenProps) => {
  const t = useScopedI18n('preview');

  return (
    <Screen role="img" aria-label={label}>
      <TopBar>
        <SvgIcon svg={Svg.Burger} width={2} size={18} />
        <Logo>{'ekkly'}</Logo>
        <SvgIcon svg={Svg.Bell} size={18} />
        <SvgIcon svg={Svg.Setting} size={18} />
        <Avatar size={26} />
        {t('user')}
      </TopBar>
      <Body>
        <SideMenu>
          {MENUS.map(({ id, icon }) => (
            <MenuItem key={id} $isSelected={id === menu}>
              <SvgIcon svg={icon} size={17} />
              {t(`menu.${id}`)}
            </MenuItem>
          ))}
        </SideMenu>
        {children}
      </Body>
    </Screen>
  );
};

export default AppScreen;
