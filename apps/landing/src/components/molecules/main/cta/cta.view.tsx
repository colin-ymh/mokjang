import styled from 'styled-components';
import { Button } from '@mokjang/components';
import { MAIN, MEDIA_MAX_WIDTH } from '@mokjang/constants';

import { useScopedI18n } from '../../../../../locales/client';
import Inner from '@/components/atoms/layout/inner/inner';
import { SectionTitle } from '@/components/atoms/main/section-title';

const CtaContainer = styled.section`
  background-color: ${MAIN.LIGHT};
`;

const Content = styled(Inner)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding-block: clamp(52px, 5vw, 68px);

  @media (max-width: ${MEDIA_MAX_WIDTH.MOBILE}) {
    flex-direction: column;
    align-items: stretch;
    padding-block: 48px;
    text-align: center;

    > button {
      width: 100%;
      height: 56px;
    }
  }
`;

type CtaViewProps = {
  onClickStart: () => void;
};

const CtaView = ({ onClickStart }: CtaViewProps) => {
  const t_main = useScopedI18n('main.cta');
  const t_button = useScopedI18n('button');

  return (
    <CtaContainer>
      <Content>
        <SectionTitle>{t_main('title')}</SectionTitle>
        <Button
          text={t_button('startForFree')}
          width="auto"
          height={60}
          columnPadding={40}
          borderRadius={10}
          fontSize={18}
          fontWeight={600}
          onClick={onClickStart}
        />
      </Content>
    </CtaContainer>
  );
};

export default CtaView;
