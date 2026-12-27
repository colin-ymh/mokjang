import styled from 'styled-components';
import { useScopedI18n } from '../../../../../locales/client';
import { GRAY, MAIN, WHITE } from '@mokjang/constants';
import { Svg } from '@mokjang/assets';
import { MainText, SvgIcon } from '@mokjang/components';
import { FAQ } from '@/constants/constant';

const ItemContainer = styled.div`
  display: flex;
  flex-direction: column;
  border-radius: 10px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  background-color: ${WHITE};
  padding: clamp(16px, 3vw, 30px) 0;
  gap: 30px;
  cursor: pointer;
`;

const RowContainer = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding-inline: clamp(12px, 3vw, 30px);
  gap: 12px;

  > svg {
    flex: none;
  }
`;

type FaqItemProps = {
  id: FAQ;
  isOpened: boolean;
  onClick: (id: FAQ) => void;
};

const FaqItem = ({ id, isOpened, onClick }: FaqItemProps) => {
  const t_faq = useScopedI18n(`faq.${id}`);
  return (
    <>
      <ItemContainer onClick={() => onClick(id)}>
        <RowContainer>
          <MainText fontSize={18} fontWeight={600} whiteSpace="normal">
            {t_faq('question')}
          </MainText>
          <SvgIcon
            svg={isOpened ? Svg.Minus : Svg.Plus}
            color={MAIN.DEFAULT}
            width={2}
            size={18}
          />
        </RowContainer>
        {isOpened && (
          <RowContainer>
            <MainText
              fontSize={16}
              fontWeight={400}
              color={GRAY.DARK}
              whiteSpace={'normal'}
              lineHeight={25}
            >
              {t_faq('answer')}
            </MainText>
          </RowContainer>
        )}
      </ItemContainer>
    </>
  );
};

export default FaqItem;
