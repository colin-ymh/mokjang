import styled from 'styled-components';
import { useScopedI18n } from '../../../../../locales/client';
import { BLACK, GRAY, MAIN, MEDIA_MAX_WIDTH, WHITE } from '@mokjang/constants';
import { Svg } from '@mokjang/assets';
import { SvgIcon } from '@mokjang/components';
import { FAQ } from '@/constants/constant';

const ItemContainer = styled.div`
  border-radius: 10px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
  background-color: ${WHITE};
`;

const Question = styled.h3`
  margin: 0;
`;

const QuestionButton = styled.button`
  display: flex;
  width: 100%;
  min-height: 68px;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px clamp(24px, 3vw, 30px);
  border: none;
  border-radius: 10px;
  background: none;
  color: ${BLACK};
  font-family: inherit;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.45;
  text-align: left;
  word-break: inherit;
  cursor: pointer;

  > svg {
    flex: none;
    cursor: pointer;
  }

  @media (max-width: ${MEDIA_MAX_WIDTH.MOBILE}) {
    min-height: 64px;
    padding-inline: 18px;
    font-size: 17px;
  }
`;

const Answer = styled.p`
  max-width: 680px;
  margin: 0;
  padding: 0 clamp(24px, 3vw, 30px) 26px;
  color: ${GRAY.EXTRA_DARK};
  font-size: 17px;
  line-height: 1.7;

  @media (max-width: ${MEDIA_MAX_WIDTH.MOBILE}) {
    padding: 0 18px 24px;
    font-size: 16px;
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
    <ItemContainer>
      <Question>
        <QuestionButton
          type="button"
          aria-expanded={isOpened}
          onClick={() => onClick(id)}
        >
          {t_faq('question')}
          <SvgIcon
            svg={isOpened ? Svg.Minus : Svg.Plus}
            color={MAIN.DEFAULT}
            width={2}
            size={22}
          />
        </QuestionButton>
      </Question>
      {isOpened && <Answer>{t_faq('answer')}</Answer>}
    </ItemContainer>
  );
};

export default FaqItem;
