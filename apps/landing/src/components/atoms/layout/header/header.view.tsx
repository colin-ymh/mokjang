'use client';

import styled from 'styled-components';

import {
  BLACK,
  CURSOR,
  GRAY,
  LOCALE,
  MAIN,
  MEDIA_MAX_WIDTH,
  WHITE,
} from '@mokjang/constants';
import { Button, MainText, ProfileImage } from '@mokjang/components';
import { useScopedI18n } from '../../../../../locales/client';
import { usePathname } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import { CONTENT_ID, MAIN_CONTENT_ID } from '@/constants/constant';
import { Chevron } from '@/components/atoms/dropdown/dropdown-chevron';
import ProfileModal from '../../../atoms/modal/profile-modal';
import Inner from '@/components/atoms/layout/inner/inner';

const HeaderContainer = styled.div`
  display: flex;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 9999;
  height: 65px;
  box-sizing: border-box;
  border-bottom: 1px solid ${GRAY.LIGHT};
  background-color: ${WHITE};
`;

const Content = styled(Inner)`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
`;

const LogoContainer = styled.div`
  display: flex;
  flex-shrink: 0;
  flex-direction: row;
  align-items: center;
  cursor: pointer;
`;

const MenuContainer = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 14px;

  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    gap: 0;
  }

  @media (max-width: ${MEDIA_MAX_WIDTH.MOBILE}) {
    display: none;
  }
`;

const MenuItem = styled.button<{ $isFocused: boolean }>`
  display: flex;
  height: 44px;
  padding: 0 14px;
  border: none;
  background: none;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  border-radius: 10px;
  transition: all 0.2s;

  transform-origin: center;
  will-change: transform;
  backface-visibility: hidden;
  transform: ${({ $isFocused }) => ($isFocused ? 'scale(1.1)' : 'scale(1.00)')}
    translateZ(0);

  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    padding: 0 12px;
  }
`;

const ButtonContainer = styled.div`
  display: flex;
  min-width: 0;
  flex-direction: row;
  align-items: center;
  gap: 6px;
`;

const AuthContainer = styled(ButtonContainer)`
  @media (max-width: ${MEDIA_MAX_WIDTH.MOBILE}) {
    gap: 2px;

    > button {
      padding-inline: 10px;
    }

    ${MainText} {
      font-size: 15px;
    }
  }
`;

const ProfileWrapper = styled.div`
  display: flex;
  min-width: 0;
  max-width: 60vw;

  position: relative;
`;

const ProfileItem = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 10px;
  min-width: 0;

  > :not(span) {
    flex-shrink: 0;
  }
  cursor: pointer;
`;

const ProfileChevron = styled(Chevron)`
  position: static;
  flex-shrink: 0;
  transform: rotate(${({ $isOpened }) => ($isOpened ? '180deg' : '0deg')});
`;

export type HeaderViewProps = {
  focusedContent: MAIN_CONTENT_ID | undefined;
  onClickMenu: (
    id: MAIN_CONTENT_ID.FUNCTION | MAIN_CONTENT_ID.HOME | MAIN_CONTENT_ID.FAQ
  ) => void;
  onClickLogin: () => void;
  onClickContact: () => void;
  onClickLogo: () => void;
  onClickFreeTrial: () => void;
  isProfileOpened: boolean;
  onClickProfile: () => void;
  onClickProfileClose: () => void;
};

const HeaderView = ({
  focusedContent,
  onClickMenu,
  onClickLogin,
  onClickContact,
  onClickLogo,
  onClickFreeTrial,
  isProfileOpened,
  onClickProfile,
  onClickProfileClose,
}: HeaderViewProps) => {
  const pathname = usePathname();
  const locale = pathname.split('/')[1] as LOCALE;
  const content = pathname.split('/')[2] as CONTENT_ID;

  const { user } = useSelector((state: RootState) => state.user);
  const { subscription } = useSelector(
    (state: RootState) => state.subscription
  );

  const t_button = useScopedI18n('button');

  const menuItems = Object.values(MAIN_CONTENT_ID);

  return (
    <HeaderContainer>
      <Content>
        <LogoContainer onClick={onClickLogo}>
          <MainText
            color={MAIN.DEFAULT}
            fontSize={24}
            fontWeight={700}
            cursor={CURSOR.POINTER}
          >
            {'ekkly'}
          </MainText>
        </LogoContainer>
        <MenuContainer>
          {menuItems.map((item) => {
            const isFocused = focusedContent === item;
            return (
              <MenuItem
                key={item}
                type="button"
                $isFocused={isFocused}
                onClick={() =>
                  item === MAIN_CONTENT_ID.CONTACT
                    ? onClickContact()
                    : onClickMenu(
                        item as
                          | MAIN_CONTENT_ID.FUNCTION
                          | MAIN_CONTENT_ID.HOME
                          | MAIN_CONTENT_ID.FAQ
                      )
                }
              >
                <MainText
                  cursor={CURSOR.POINTER}
                  fontSize={16}
                  fontWeight={500}
                  color={isFocused ? MAIN.DEFAULT : BLACK}
                >
                  {t_button(item)}
                </MainText>
              </MenuItem>
            );
          })}
        </MenuContainer>
        {content !== CONTENT_ID.LOGIN && (
          <ButtonContainer>
            {/*{user?.id && subscription?.currentPlan === PLAN.FREE_TRIAL ? (*/}
            {/*  <MainTag*/}
            {/*    svg={Svg.Clock}*/}
            {/*    color={ORANGE.DARK}*/}
            {/*    backgroundColor={ORANGE.EXTRA_LIGHT}*/}
            {/*    title={getTranslatedRestTrialDate(*/}
            {/*      locale,*/}
            {/*      getDateGap(*/}
            {/*        new Date(),*/}
            {/*        getDateFromDateString(subscription.trialEndsAt as string)*/}
            {/*      )*/}
            {/*    )}*/}
            {/*    rowPadding={15}*/}
            {/*    columnPadding={8}*/}
            {/*  />*/}
            {/*) : (*/}
            {/*  <Button*/}
            {/*    text={t_button('free')}*/}
            {/*    fontSize={16}*/}
            {/*    width={100}*/}
            {/*    height={40}*/}
            {/*    backgroundColor={WHITE}*/}
            {/*    borderColor={MAIN.DEFAULT}*/}
            {/*    color={MAIN.DEFAULT}*/}
            {/*    onClick={onClickFreeTrial}*/}
            {/*  />*/}
            {/*)}*/}
            {user?.id ? (
              <ProfileWrapper>
                <ProfileItem onClick={onClickProfile}>
                  <ProfileImage
                    value={user.churchUser[0]?.member?.profileImageUrl}
                  />
                  <MainText cursor={CURSOR.POINTER} fontWeight={500} ellipsis>
                    {user.name}
                  </MainText>
                  <ProfileChevron $isOpened={isProfileOpened} />
                </ProfileItem>
                {isProfileOpened && (
                  <ProfileModal onClickClose={onClickProfileClose} />
                )}
              </ProfileWrapper>
            ) : (
              <AuthContainer>
                <Button
                  text={t_button('login')}
                  fontSize={16}
                  fontWeight={600}
                  width="auto"
                  height={44}
                  columnPadding={12}
                  borderRadius={10}
                  color={GRAY.EXTRA_DARK}
                  backgroundColor={WHITE}
                  onClick={onClickLogin}
                />
                <Button
                  text={t_button('startForFree')}
                  fontSize={16}
                  fontWeight={600}
                  width="auto"
                  height={44}
                  columnPadding={18}
                  borderRadius={10}
                  onClick={onClickLogin}
                />
              </AuthContainer>
            )}
          </ButtonContainer>
        )}
      </Content>
    </HeaderContainer>
  );
};

export default HeaderView;
