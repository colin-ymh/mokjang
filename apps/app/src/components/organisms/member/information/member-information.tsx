import { useEffect, useId, useState } from 'react';
import styled from 'styled-components';
import { GRAY, MAIN, MEDIA_MAX_WIDTH, WHITE } from '@mokjang/constants';
import { useIsMobile } from '@/hooks/window/window';
import { useScopedI18n } from '../../../../../locales/client';

import { MEMBER_INFORMATION_HEADER_ID } from '@/constants/layout/header';
import MemberInformationHeader from '../../../molecules/member/information/header/member-information-header';
import { getMemberInformationContent } from '@/hooks/layout/render-layout';
import { PopupHeaderBar } from '@mokjang/components';
import { useMemberInformationHeaderBarItems } from '@/hooks/layout/header-bar-items';
import { useSelector } from 'react-redux';
import { RootState } from '@/redux/store';

const InformationContainer = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  overflow: hidden;
  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    height: auto;
    min-height: 100%;
    overflow: visible;
  }
`;

const ContentContainer = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    overflow: visible;
    flex: none;
    min-width: 0;
  }
`;

const MobileTabs = styled.div`
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  margin: 0 20px;
  border-bottom: 1px solid ${GRAY.LIGHT};
  background: ${WHITE};
  button {
    min-height: 48px;
    border: 0;
    border-bottom: 2px solid transparent;
    background: ${WHITE};
    color: ${GRAY.DARK};
    font-size: 14px;
    cursor: pointer;
    padding: 8px 2px;
  }
  button[aria-selected='true'] {
    color: ${MAIN.DEFAULT};
    border-bottom-color: ${MAIN.DEFAULT};
    font-weight: 600;
  }
  button:focus-visible {
    outline: 2px solid ${MAIN.DEFAULT};
    outline-offset: -2px;
  }
`;

type MemberInformationProps = {
  isPopup?: boolean;
};

const MemberInformation = ({ isPopup }: MemberInformationProps) => {
  const isMobile = useIsMobile();
  const panelId = useId();
  const m = useScopedI18n('mobilePeople');
  const { targetMember } = useSelector(
    (state: RootState) => state.targetMember
  );
  const headerBarItems = useMemberInformationHeaderBarItems();

  const [memberContentId, setMemberContentId] = useState<string>(
    MEMBER_INFORMATION_HEADER_ID.PERSONAL_INFORMATION
  );

  const onClickHeaderBarItem = (id: string) => {
    setMemberContentId(id);
  };

  useEffect(() => {
    setMemberContentId(MEMBER_INFORMATION_HEADER_ID.PERSONAL_INFORMATION);
  }, [targetMember.id]);

  return (
    <InformationContainer>
      {/* 기본 정보 */}
      <MemberInformationHeader />

      {/* 개인정보, 가족 등의 탭 바*/}
      {isMobile ? (
        <MobileTabs role="tablist" aria-label={m('profileTabs')}>
          {[
            [MEMBER_INFORMATION_HEADER_ID.PERSONAL_INFORMATION, m('infoTab')],
            [MEMBER_INFORMATION_HEADER_ID.FAMILY_INFORMATION, m('familyTab')],
            [MEMBER_INFORMATION_HEADER_ID.ATTENDANCE, m('attendanceTab')],
            [MEMBER_INFORMATION_HEADER_ID.VISITATION, m('visitationTab')],
            [MEMBER_INFORMATION_HEADER_ID.HISTORY, m('historyTab')],
          ].map(([id, title]) => (
            <button
              type="button"
              role="tab"
              id={`${panelId}-tab-${id}`}
              key={id}
              aria-selected={memberContentId === id}
              aria-controls={panelId}
              onClick={() => onClickHeaderBarItem(id)}
            >
              {title}
            </button>
          ))}
        </MobileTabs>
      ) : (
        <PopupHeaderBar
          value={memberContentId}
          items={headerBarItems}
          onClick={onClickHeaderBarItem}
        />
      )}

      {/* 콘텐츠 */}
      <ContentContainer
        id={panelId}
        role={isMobile ? 'tabpanel' : undefined}
        aria-labelledby={
          isMobile ? `${panelId}-tab-${memberContentId}` : undefined
        }
      >
        {getMemberInformationContent(
          memberContentId,
          setMemberContentId,
          isPopup
        )}
      </ContentContainer>
    </InformationContainer>
  );
};

export default MemberInformation;
