import styled from 'styled-components';
import {
  BLACK,
  GRAY,
  MAIN,
  MEDIA_MAX_WIDTH,
  WHITE,
} from '../../../../../../../packages/constants/src';
import React from 'react';
import { SvgIcon } from '../../../../../../../packages/components/src';
import { FUNCTION } from '@/constants/constant';

/* PC에서는 세로 목록의 한 줄, 태블릿 이하에서는 가로 탭의 한 칸이 된다 */
const ItemContainer = styled.div`
  border-top: 1px solid ${MAIN.DEFAULT}33;

  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    display: contents;
  }
`;

const Title = styled.h3`
  margin: 0;

  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    display: flex;
    border-bottom: 1px solid ${MAIN.DEFAULT}33;
  }
`;

const TitleButton = styled.button<{ $isSelected: boolean }>`
  display: flex;
  width: 100%;
  min-height: 96px;
  align-items: center;
  gap: 14px;
  padding: 0;
  border: none;
  background: none;
  color: ${({ $isSelected }) => ($isSelected ? BLACK : GRAY.EXTRA_DARK)};
  font-family: inherit;
  font-size: 26px;
  font-weight: 700;
  line-height: 1.35;
  text-align: left;
  word-break: inherit;
  cursor: pointer;

  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    min-height: 76px;
    justify-content: center;
    gap: 12px;
    margin-bottom: -1px;
    padding-bottom: 12px;
    border-bottom: 3px solid
      ${({ $isSelected }) => ($isSelected ? MAIN.DEFAULT : 'transparent')};
    font-size: 20px;
  }

  @media (max-width: ${MEDIA_MAX_WIDTH.MOBILE}) {
    flex-direction: column;
    justify-content: flex-start;
    gap: 8px;
    font-size: 15px;
    text-align: center;
  }
`;

const IconContainer = styled.span<{ $isSelected: boolean }>`
  display: flex;
  flex: none;
  width: 46px;
  height: 46px;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  background-color: ${({ $isSelected }) =>
    $isSelected ? MAIN.DEFAULT : MAIN.LIGHT};
  transition: background-color 0.2s;

  > svg {
    cursor: pointer;
  }
`;

const Description = styled.p<{ $isSelected: boolean }>`
  display: ${({ $isSelected }) => ($isSelected ? 'block' : 'none')};
  margin: 0;
  padding-bottom: 34px;
  color: ${GRAY.EXTRA_DARK};
  font-size: 18px;
  line-height: 1.7;

  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    /* 탭 아래 한 칸에 설명을 모두 겹쳐, 기능이 바뀌어도 높이가 그대로다 */
    display: block;
    grid-area: 2 / 1 / auto / -1;
    visibility: ${({ $isSelected }) => ($isSelected ? 'visible' : 'hidden')};
    padding: 28px 0 0;
  }

  @media (max-width: ${MEDIA_MAX_WIDTH.MOBILE}) {
    padding-top: 24px;
    font-size: 17px;
  }
`;

export type FunctionItemType = {
  id: FUNCTION;
  title: string;
  descriptions: string[];
  preview: React.ReactNode;
  icon: React.FunctionComponent<React.SVGProps<SVGSVGElement>>;
};

type FunctionItemProps = {
  item: FunctionItemType;
  isSelected: boolean;
  onClick: (id: FUNCTION) => void;
};

const FunctionItem = ({ item, isSelected, onClick }: FunctionItemProps) => {
  const { id, title, descriptions, icon } = item;
  return (
    <ItemContainer>
      <Title>
        <TitleButton
          type="button"
          aria-pressed={isSelected}
          $isSelected={isSelected}
          onClick={() => onClick(id)}
        >
          <IconContainer $isSelected={isSelected}>
            <SvgIcon
              svg={icon}
              color={isSelected ? WHITE : MAIN.DEFAULT}
              width={2}
              size={25}
            />
          </IconContainer>
          {title}
        </TitleButton>
      </Title>
      <Description $isSelected={isSelected}>
        {descriptions.join(' ')}
      </Description>
    </ItemContainer>
  );
};

export default FunctionItem;
