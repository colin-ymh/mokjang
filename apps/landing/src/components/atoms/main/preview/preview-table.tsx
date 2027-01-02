import styled from 'styled-components';
import { GRAY } from '@mokjang/constants';

/** 제품 화면 예시 안의 표 */
export const PreviewTable = styled.table`
  width: 100%;
  border: 1px solid ${GRAY.LIGHT};
  border-radius: 8px;
  border-spacing: 0;
  overflow: clip;
  text-align: center;
  white-space: nowrap;
  font-size: 14px;
  line-height: 1.6;

  th,
  td {
    padding: 10px 2px;
    border-bottom: 1px solid ${GRAY.LIGHT};
  }

  th:first-child {
    padding-left: 12px;
    text-align: left;
  }

  thead th {
    padding-block: 9px;
    background-color: ${GRAY.SUPER_LIGHT};
    font-size: 13px;
    font-weight: 600;
    color: ${GRAY.EXTRA_DARK};
  }

  tbody th {
    font-weight: 500;
  }

  tbody tr:last-child > * {
    border-bottom: none;
  }
`;
