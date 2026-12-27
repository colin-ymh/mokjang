import styled from 'styled-components';
import { BLACK, DESTRUCTIVE, GRAY, MAIN, WHITE } from '@mokjang/constants';

export const MobileDomain = styled.section`
  width: 100%;
  min-width: 0;
  color: ${GRAY.EXTRA_DARK};
  padding: 4px clamp(12px, 4vw, 20px) 28px;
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
  align-content: start;
  gap: 8px;
  min-width: 0;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.5;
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
  input,
  select,
  button {
    height: 48px;
  }
  select {
    appearance: none;
    -webkit-appearance: none;
    padding-right: 36px;
    text-overflow: ellipsis;
    background-image:
      linear-gradient(45deg, transparent 50%, ${GRAY.DARK} 50%),
      linear-gradient(135deg, ${GRAY.DARK} 50%, transparent 50%);
    background-position:
      calc(100% - 17px) center,
      calc(100% - 12px) center;
    background-size: 5px 5px;
    background-repeat: no-repeat;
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

export const MobilePickerTrigger = styled.button`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  > span {
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  &::after {
    content: '';
    width: 7px;
    height: 7px;
    flex: none;
    margin-right: 3px;
    border-right: 1px solid ${GRAY.DARK};
    border-bottom: 1px solid ${GRAY.DARK};
    transform: translateY(-2px) rotate(45deg);
  }
`;

export const MobileButton = styled.button<{
  $primary?: boolean;
  $danger?: boolean;
}>`
  display: inline-flex;
  box-sizing: border-box;
  min-width: 0;
  max-width: 100%;
  overflow-wrap: anywhere;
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
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 132px), 1fr));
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
  box-sizing: border-box;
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
