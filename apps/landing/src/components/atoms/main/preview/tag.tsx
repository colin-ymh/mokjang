import styled from 'styled-components';

/** 제품 화면 예시 안의 직분·상태 표시 */
export const Tag = styled.span<{ $color: string; $backgroundColor: string }>`
  flex: none;
  padding: 4px 6px;
  border-radius: 4px;
  background-color: ${({ $backgroundColor }) => $backgroundColor};
  color: ${({ $color }) => $color};
  font-size: 12px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
`;
