import styled from 'styled-components';

export const PopupContent = styled.div`
  display: flex;
  min-height: 0;
  min-width: 0;
  flex: 1; /* 남은 공간 전부 차지 */
  overflow-y: auto; /* 이 부분만 스크롤 */
`;
