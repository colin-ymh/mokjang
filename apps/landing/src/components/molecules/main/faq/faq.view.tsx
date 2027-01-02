import styled from 'styled-components';
import { Button } from '@mokjang/components';
import { BLACK, GRAY, MEDIA_MAX_WIDTH, WHITE } from '@mokjang/constants';

import { useScopedI18n } from '../../../../../locales/client';
import Inner from '@/components/atoms/layout/inner/inner';
import FaqItem from '@/components/atoms/main/faq/faq-item';
import { SectionTitle } from '@/components/atoms/main/section-title';
import { FAQ, MAIN_CONTENT_ID } from '@/constants/constant';

const FAQContainer = styled.section`
  background-color: ${GRAY.SUPER_LIGHT};
`;

const Content = styled(Inner)`
  display: flex;
  flex-direction: column;
  max-width: 900px;
  padding-block: clamp(76px, 7vw, 96px);
  gap: 40px;
  text-align: center;

  @media (max-width: ${MEDIA_MAX_WIDTH.MOBILE}) {
    padding-block: 60px;
    gap: 28px;
  }
`;

const FAQList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 14px;
  text-align: left;

  @media (max-width: ${MEDIA_MAX_WIDTH.MOBILE}) {
    gap: 12px;
  }
`;

const ExtraContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 12px 20px;
  color: ${GRAY.EXTRA_DARK};
  font-size: 17px;
  line-height: 1.6;

  @media (max-width: ${MEDIA_MAX_WIDTH.MOBILE}) {
    flex-direction: column;
    gap: 14px;
    font-size: 16px;
  }
`;

export type FaqViewProps = {
  openedQuestion: FAQ | undefined;
  onClickQuestion: (id: FAQ) => void;
  onClickContact: () => void;
};

const FaqView = ({
  openedQuestion,
  onClickQuestion,
  onClickContact,
}: FaqViewProps) => {
  const t_main = useScopedI18n('main.faq');
  const t_button = useScopedI18n('button');

  return (
    <FAQContainer id={MAIN_CONTENT_ID.FAQ}>
      <Content>
        <SectionTitle>{t_main('title')}</SectionTitle>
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
          {t_main('extra')}
          <Button
            text={t_button('contact')}
            borderRadius={10}
            height={48}
            width="auto"
            columnPadding={24}
            fontSize={16}
            fontWeight={600}
            onClick={onClickContact}
            color={BLACK}
            backgroundColor={WHITE}
            borderColor={GRAY.SEMI_LIGHT}
          />
        </ExtraContainer>
      </Content>
    </FAQContainer>
  );
};

export default FaqView;
