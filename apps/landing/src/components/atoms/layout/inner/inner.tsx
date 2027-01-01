import styled from 'styled-components';
import { MEDIA_MAX_WIDTH } from '@mokjang/constants';

/** 콘텐츠 최대 너비 1260px + 좌우 여백 24px */
const Inner = styled.div`
  width: 100%;
  max-width: 1308px;
  margin: 0 auto;
  padding-inline: 24px;
  box-sizing: border-box;

  @media (max-width: ${MEDIA_MAX_WIDTH.MOBILE}) {
    padding-inline: 20px;
  }
`;

export default Inner;
