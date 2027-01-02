import styled from 'styled-components';
import { BLACK, MEDIA_MAX_WIDTH } from '@mokjang/constants';

export const SectionTitle = styled.h2`
  margin: 0;
  color: ${BLACK};
  font-size: clamp(32px, 3.2vw, 40px);
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: -0.02em;
  text-wrap: balance;

  @media (max-width: ${MEDIA_MAX_WIDTH.MOBILE}) {
    font-size: 27px;
    white-space: pre-line; /* 번역 문구의 줄바꿈을 모바일에서만 살린다 */
  }
`;
