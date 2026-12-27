import styled from 'styled-components';
import { Button, MainText } from '@mokjang/components';
import { GRAY, GREEN } from '@mokjang/constants';

import { useScopedI18n } from '../../../../../locales/client';
import FaqItem from '@/components/atoms/main/faq/faq-item';
import { FAQ } from '@/constants/constant';

const FAQContainer = styled.div`
  display: flex;
  flex-direction: column;
  padding: clamp(40px, 8vw, 100px) clamp(12px, 5vw, 48px);
  justify-content: flex-start;
  align-items: center;
`;

const HeaderContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  text-align: center;
`;

const FAQList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 30px;
  width: min(100%, 1000px);
  padding-block: clamp(24px, 6vw, 80px) 32px;
`;

const ExtraContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  align-items: center;
  justify-content: space-between;
  text-align: center;
`;

const ButtonContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
`;

export type FaqViewProps = {
  openedQuestion: FAQ | undefined;
  onClickQuestion: (id: FAQ) => void;
  onClickContact: () => void;
  onClickDonate: () => void;
};

const FaqView = ({
  openedQuestion,
  onClickQuestion,
  onClickContact,
  onClickDonate,
}: FaqViewProps) => {
  const t_main = useScopedI18n('main.faq');
  const t_button = useScopedI18n('button');

  return (
    <FAQContainer>
      <HeaderContainer>
        <MainText fontSize={36} fontWeight={700} whiteSpace={'normal'}>
          {t_main('title')}
        </MainText>
        <MainText fontSize={20} color={GRAY.DARK} whiteSpace={'normal'}>
          {t_main('description')}
        </MainText>
      </HeaderContainer>
      <FAQList>
        {Object.values(FAQ).map((item) => (
          <FaqItem
            key={item}
            id={item}
            isOpened={openedQuestion === item}
            onClick={onClickQuestion}
          />
        ))}
      </FAQList>
      <ExtraContainer>
        <MainText fontSize={16} color={GRAY.DARK} whiteSpace="normal">
          {t_main('extra')}
        </MainText>
        <ButtonContainer>
          <Button
            text={t_button('contact')}
            borderRadius={10}
            height={50}
            width={120}
            fontSize={16}
            fontWeight={500}
            onClick={onClickContact}
          />
          <Button
            text={t_button('donate')}
            borderRadius={10}
            height={50}
            width={170}
            fontSize={16}
            fontWeight={500}
            onClick={onClickDonate}
            backgroundColor={GREEN.DEFAULT}
          />
        </ButtonContainer>
      </ExtraContainer>
    </FAQContainer>
  );
};

export default FaqView;
