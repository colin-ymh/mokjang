import React from 'react';
import styled from 'styled-components';

import { GRAY, MAIN, MEDIA_MAX_WIDTH, WHITE } from '@mokjang/constants';
import { Button } from '../button';

const FooterContainer = styled.header`
  display: flex;
  height: 60px;
  flex-shrink: 0;
  width: 100%;
  background-color: ${WHITE};
  border-top: 1px solid ${GRAY.EXTRA_LIGHT};
  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    height: auto;
    min-height: 80px;
    padding: 16px 20px calc(16px + env(safe-area-inset-bottom));
    box-sizing: border-box;
  }
`;

const FooterLeft = styled.div`
  display: flex;
  flex: 1;
  padding-left: 10px;
  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    display: none;
  }
  justify-content: flex-start;
  align-items: center;
`;

const FooterRight = styled.div`
  display: flex;
  flex: 1;
  padding-right: 10px;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    padding-right: 0;
    gap: 12px;
    > button {
      min-height: 48px;
      height: 48px;
      border-radius: 10px;
    }
    > button:last-child {
      flex: 1;
      width: auto;
      min-width: 0;
    }
  }
`;

type PopupFooterViewProps = {
  onClickCancel?: () => void;
  onClickDone?: () => void;
  cancelText: string;
  doneText: string;
  cancelBackgroundColor?: string;
  doneBackgroundColor?: string;
  doneDisabled?: boolean;
};

export const PopupFooterView = ({
  onClickCancel,
  onClickDone,
  cancelText,
  doneText,
  cancelBackgroundColor,
  doneBackgroundColor,
  doneDisabled,
}: PopupFooterViewProps) => {
  return (
    <FooterContainer>
      <FooterLeft></FooterLeft>

      <FooterRight>
        {onClickCancel && (
          <Button
            text={cancelText}
            onClick={onClickCancel}
            width={80}
            height={35}
            color={GRAY.DARK}
            backgroundColor={cancelBackgroundColor || WHITE}
            borderColor={GRAY.SEMI_LIGHT}
          />
        )}
        {onClickDone && (
          <Button
            text={doneText}
            onClick={onClickDone}
            backgroundColor={
              doneDisabled
                ? GRAY.SEMI_LIGHT
                : doneBackgroundColor || MAIN.DEFAULT
            }
            width={80}
            height={35}
            disabled={doneDisabled}
          />
        )}
      </FooterRight>
    </FooterContainer>
  );
};
