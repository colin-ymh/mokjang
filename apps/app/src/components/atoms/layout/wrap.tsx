import styled from 'styled-components';
import { MEDIA_MIN_WIDTH } from '@mokjang/constants';

const Wrap = styled.div`
  display: flex;
  flex-direction: column;
  height: 100vh;
  height: 100dvh;
  width: 100%;
  overflow: hidden;

  // @media (min-width: ${MEDIA_MIN_WIDTH.DESKTOP}) {
  //   flex-direction: row;
  // }
`;

export default Wrap;
