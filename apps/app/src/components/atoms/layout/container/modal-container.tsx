import styled from 'styled-components';
import { WHITE } from '@mokjang/constants';

const BackgroundContainer = styled.div`
  flex: 1;
  overflow: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  min-width: 0;
  background-color: ${WHITE};
`;

export default BackgroundContainer;
