'use client';

import React from 'react';
import styled from 'styled-components';
import { useMainSideBarItems } from '../../../../../hooks/layout/side-bar-items';
import SideButton from '../../../../atoms/layout/side/side-button';
import { useIsMobile } from '../../../../../hooks/window/window';

const ButtonContainer = styled.div`
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  justify-content: flex-start;
  padding: 20px 15px;
  gap: 10px;
`;

type SideBarViewProps = {};

const MainSideButtonList = ({}: SideBarViewProps) => {
  const buttonList = useMainSideBarItems();
  const isMobile = useIsMobile();

  return (
    <ButtonContainer>
      {buttonList
        .filter((button) => !isMobile || button.isMobile === true)
        .map((button) => (
          <SideButton key={button.id} {...button} />
        ))}
    </ButtonContainer>
  );
};

export default MainSideButtonList;
