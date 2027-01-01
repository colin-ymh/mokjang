import styled from 'styled-components';
import { GRAY, MAIN, WHITE } from '@mokjang/constants';

/** 제품 화면 예시 안의 작은 버튼 모양 */
export const Chip = styled.span<{ $isPrimary?: boolean }>`
  display: flex;
  height: 32px;
  align-items: center;
  gap: 6px;
  padding: 0 10px;
  box-sizing: border-box;
  border: 1px solid
    ${({ $isPrimary }) => ($isPrimary ? MAIN.DEFAULT : GRAY.LIGHT)};
  border-radius: 6px;
  background-color: ${({ $isPrimary }) => ($isPrimary ? MAIN.DEFAULT : WHITE)};
  color: ${({ $isPrimary }) => ($isPrimary ? WHITE : GRAY.EXTRA_DARK)};
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
`;
