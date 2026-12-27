import styled from 'styled-components';
import { useSelector } from 'react-redux';
import { RootState } from '@/redux/store';

import {
  CURSOR,
  GRAY,
  MAIN,
  MEDIA_MIN_WIDTH,
  RED,
  WHITE,
} from '@mokjang/constants';
import { SIDE_ID } from '@/constants/layout/header';

import { Svg } from '@mokjang/assets';
import { MainText, ProfileImage, SvgIcon } from '@mokjang/components';
import { useParams } from 'next/navigation';
import ProfileModal from '@/components/atoms/common/modal/profile-modal';
import { Chevron } from '@/components/atoms/common/dropdown/dropdown-chevron';
import NotificationModal from '@/components/organisms/notification/notification-modal';
import { useIsMobile } from '@/hooks/window/window';

const TopContainer = styled.div`
  display: flex;
  flex-direction: row;
  padding-inline: clamp(12px, 3vw, 30px);
  gap: clamp(8px, 2vw, 20px);
  height: 65px;
  flex-shrink: 0;
  justify-content: space-between;
  align-items: center;
  border-bottom: 0.7px solid ${GRAY.LIGHT};
  background-color: ${WHITE};
`;

const TopLeft = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 20px;
`;

const TopRight = styled.div`
  display: flex;
  min-width: 0;
  flex-direction: row;
  gap: clamp(10px, 2vw, 20px);

  > svg {
    flex: none;
  }
  align-items: center;
`;

const NotificationWrapper = styled.div`
  display: flex;
  position: relative;
`;

const NotificationCount = styled.div`
  display: flex;
  position: absolute;
  border-radius: 100%;
  background-color: ${RED.DEFAULT};
  width: 18px;
  height: 18px;
  align-items: center;
  justify-content: center;
  right: -8px;
  top: -8px;
`;

const ProfileWrapper = styled.div`
  display: flex;
  min-width: 0;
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

export type TopViewProps = {
  isNotificationOpened: boolean;
  isProfileOpened: boolean;
  onClickButton: (id: SIDE_ID) => void;
  handleSideShow: () => void;
  onClickNotification: () => void;
  onClickNotificationClose: () => void;
  onClickProfile: () => void;
  onClickProfileClose: () => void;
};

const TopView = ({
  isNotificationOpened,
  isProfileOpened,
  onClickButton,
  handleSideShow,
  onClickNotification,
  onClickNotificationClose,
  onClickProfile,
  onClickProfileClose,
}: TopViewProps) => {
  const slug = useParams().slug as string[] | undefined;
  const sideId = slug?.[0] ?? null;
  const { user } = useSelector((state: RootState) => state.user);
  const { notificationUnreadCount } = useSelector(
    (state: RootState) => state.notification
  );

  const isMobile = useIsMobile();

  return (
    <TopContainer>
      <TopLeft>
        <SvgIcon
          svg={Svg.Burger}
          onClick={handleSideShow}
          size={24}
          width={1.5}
          color={GRAY.DARK}
          bottom={-1.5}
        />
        {!isMobile && (
          <MainText
            color={MAIN.DEFAULT}
            fontSize={24}
            fontWeight={600}
            // cursor={CURSOR.POINTER}
          >
            {'ekkly'}
          </MainText>
        )}
      </TopLeft>
      <TopRight>
        {sideId !== SIDE_ID.NOTIFICATION && (
          <NotificationWrapper>
            <SvgIcon
              svg={Svg.Bell}
              onClick={onClickNotification}
              size={22}
              width={1.5}
              color={GRAY.DARK}
            />
            {notificationUnreadCount > 0 && (
              <NotificationCount>
                <MainText color={WHITE} fontSize={12} fontWeight={700}>
                  {notificationUnreadCount}
                </MainText>
              </NotificationCount>
            )}
            {isNotificationOpened && (
              <NotificationModal onClickClose={onClickNotificationClose} />
            )}
          </NotificationWrapper>
        )}

        {sideId !== SIDE_ID.MAIN && (
          <SvgIcon
            svg={Svg.Home}
            onClick={() => onClickButton(SIDE_ID.MAIN)}
            size={22}
            width={1.5}
            color={GRAY.DARK}
          />
        )}

        {!isMobile && sideId !== SIDE_ID.MANAGEMENT && (
          <SvgIcon
            svg={Svg.Setting}
            onClick={() => onClickButton(SIDE_ID.MANAGEMENT)}
            size={22}
            width={1.5}
            color={GRAY.DARK}
          />
        )}
        {/*{sideId !== SIDE_ID.GUIDE && (*/}
        {/*  <SvgIcon*/}
        {/*    svg={Svg.Question}*/}
        {/*    onClick={() => onClickButton(SIDE_ID.GUIDE)}*/}
        {/*    size={22}*/}
        {/*    width={1.5}*/}
        {/*    color={GRAY.DARK}*/}
        {/*  />*/}
        {/*)}*/}
        <ProfileWrapper>
          <ProfileItem onClick={onClickProfile}>
            <ProfileImage
              value={user.churchUser[0]?.member?.profileImageUrl}
              onClick={onClickProfile}
            />
            <MainText cursor={CURSOR.POINTER} fontWeight={500} ellipsis>
              {user.name}
            </MainText>
            <Chevron $isOpened={isProfileOpened} />
          </ProfileItem>
          {isProfileOpened && (
            <ProfileModal onClickClose={onClickProfileClose} />
          )}
        </ProfileWrapper>
      </TopRight>
    </TopContainer>
  );
};

export default TopView;
