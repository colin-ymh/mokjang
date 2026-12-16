import styled from 'styled-components';
import { BLACK, DESTRUCTIVE, GRAY, MAIN, WHITE } from '@mokjang/constants';

export const MobileDomain = styled.section`
  width: 100%;
  min-width: 0;
  color: ${GRAY.EXTRA_DARK};
  padding: 4px 20px 28px;
  box-sizing: border-box;
  button,
  input,
  select,
  textarea {
    font: inherit;
    box-sizing: border-box;
  }
  button,
  select {
    cursor: pointer;
  }
  button:disabled {
    cursor: wait;
    opacity: 0.6;
  }
  :is(button, input, select, textarea, summary, a):focus-visible {
    outline: 2px solid ${MAIN.DEFAULT};
    outline-offset: 3px;
  }
  h2 {
    font-size: 18px;
    line-height: 1.5;
    margin: 0;
    color: ${BLACK};
  }
  h3 {
    font-size: 16px;
    line-height: 1.5;
    margin: 0;
    color: ${BLACK};
  }
`;

export const MobileForm = styled(MobileDomain)`
  display: grid;
  gap: 24px;
  padding-top: 20px;
  padding-bottom: 40px;
  > section {
    display: grid;
    gap: 20px;
    min-width: 0;
  }
  > details {
    border-top: 1px solid ${GRAY.LIGHT};
    padding-top: 16px;
  }
  summary {
    min-height: 48px;
    font-size: 18px;
    font-weight: 600;
    cursor: pointer;
  }
  details > section {
    display: grid;
    gap: 20px;
    padding: 16px 0;
  }
`;

export const MobileField = styled.label`
  display: grid;
  gap: 8px;
  min-width: 0;
  font-size: 13px;
  font-weight: 600;
  input,
  select,
  textarea,
  button {
    width: 100%;
    min-width: 0;
    max-width: 100%;
    min-height: 48px;
    border: 1px solid ${GRAY.LIGHT};
    border-radius: 10px;
    padding: 11px 12px;
    background: ${WHITE};
    color: ${GRAY.EXTRA_DARK};
    font-size: 16px;
    font-weight: 400;
    text-align: left;
  }
  input[type='date'],
  input[type='time'] {
    appearance: none;
    -webkit-appearance: none;
  }
  input::-webkit-date-and-time-value {
    min-width: 0;
    text-align: left;
  }
  textarea {
    min-height: 140px;
    resize: vertical;
    line-height: 1.6;
  }
  input[aria-invalid='true'] {
    border-color: ${DESTRUCTIVE.DARK};
  }
  small {
    font-size: 13px;
    color: ${DESTRUCTIVE.DARK};
    line-height: 1.5;
  }
`;

export const MobileButton = styled.button<{
  $primary?: boolean;
  $danger?: boolean;
}>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 48px;
  padding: 10px 14px;
  border: 1px solid ${({ $primary }) => ($primary ? MAIN.DEFAULT : GRAY.LIGHT)};
  border-radius: 10px;
  background: ${({ $primary }) => ($primary ? MAIN.DEFAULT : WHITE)};
  color: ${({ $primary, $danger }) =>
    $danger ? DESTRUCTIVE.DARK : $primary ? WHITE : MAIN.DARK};
  font-size: 14px;
  font-weight: 600;
  line-height: 1.5;
`;

export const MobileGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  min-width: 0;
`;
export const MobileToolbar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  min-width: 0;
  margin: 20px 0;
`;
export const MobileHint = styled.p`
  margin: 0;
  color: ${GRAY.DARK};
  font-size: 14px;
  line-height: 1.65;
  overflow-wrap: anywhere;
`;
export const MobileMessage = styled.div<{ $error?: boolean }>`
  display: grid;
  gap: 16px;
  padding: 24px 0;
  color: ${({ $error }) => ($error ? DESTRUCTIVE.DARK : GRAY.DARK)};
  font-size: 14px;
  line-height: 1.65;
  overflow-wrap: anywhere;
`;
export const MobileRecord = styled.button`
  display: flex;
  width: 100%;
  min-width: 0;
  align-items: center;
  gap: 16px;
  border: 0;
  border-top: 1px solid ${GRAY.LIGHT};
  background: ${WHITE};
  padding: 22px 0;
  color: ${GRAY.EXTRA_DARK};
  text-align: left;
  > div {
    flex: 1;
    min-width: 0;
    display: grid;
    gap: 6px;
  }
  strong {
    font-size: 17px;
    line-height: 1.5;
    overflow-wrap: anywhere;
  }
  small {
    font-size: 13px;
    color: ${GRAY.DARK};
    line-height: 1.5;
    overflow-wrap: anywhere;
  }
  span {
    font-size: 14px;
    line-height: 1.5;
    overflow-wrap: anywhere;
  }
`;
export const MobileInfo = styled.dl`
  display: grid;
  gap: 26px;
  margin: 0;
  min-width: 0;
  > div {
    min-width: 0;
    display: grid;
    gap: 8px;
  }
  dt {
    color: ${GRAY.DARK};
    font-size: 13px;
  }
  dd {
    margin: 0;
    font-size: 16px;
    line-height: 1.65;
    overflow-wrap: anywhere;
    white-space: pre-wrap;
  }
  a {
    color: ${MAIN.DARK};
    overflow-wrap: anywhere;
  }
`;
