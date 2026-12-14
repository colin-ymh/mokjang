import styled from 'styled-components';

import { MEDIA_MIN_WIDTH } from '@mokjang/constants';

const Header = styled.div`
  flex-shrink: 0;
  // 모바일
  @media (min-width: ${MEDIA_MIN_WIDTH.MOBILE}) {
    display: flex;
    flex-direction: column;
  }

  // 태블릿
  @media (min-width: ${MEDIA_MIN_WIDTH.TABLET}) {
    display: flex;
    flex-direction: column;
  }

  // 데크스탑
  @media (min-width: ${MEDIA_MIN_WIDTH.DESKTOP}) {
    display: flex;
    flex-direction: column;
  }
`;

export default Header;
