import { Fragment } from 'react';
import styled from 'styled-components';
import { BLACK, GRAY, MEDIA_MAX_WIDTH, WHITE } from '@mokjang/constants';
import { useScopedI18n } from '../../../../../locales/client';
import Inner from '@/components/atoms/layout/inner/inner';

const FooterContainer = styled.footer`
  flex-shrink: 0;
  background-color: ${BLACK};
  color: ${WHITE};
  font-size: 14px;
  line-height: 1.6;
  word-break: keep-all;
  overflow-wrap: break-word;
`;

const Content = styled(Inner)`
  display: flex;
  flex-direction: column;
  padding-block: clamp(44px, 5vw, 56px) 28px;
  gap: 28px;

  @media (max-width: ${MEDIA_MAX_WIDTH.MOBILE}) {
    padding-block: 36px 28px;
  }
`;

const CompanyContainer = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 28px 32px;

  > * {
    flex: 0 1 560px;
    min-width: 0;
  }

  @media (max-width: ${MEDIA_MAX_WIDTH.MOBILE}) {
    flex-direction: column;

    > * {
      flex: none;
    }
  }
`;

const Title = styled.strong`
  display: block;
  margin-bottom: 8px;
  color: ${WHITE};
  font-size: 22px;
  font-weight: 600;
`;

const Description = styled.div`
  color: ${GRAY.LIGHT};
`;

const InfoList = styled.dl`
  display: grid;
  grid-template-columns: 104px minmax(0, 1fr);
  gap: 8px 12px;
  margin: 0;

  dt {
    color: ${GRAY.DEFAULT};
  }

  dd {
    margin: 0;
  }
`;

const BottomContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 4px 28px;
  padding-top: 14px;
  border-top: 1px solid ${GRAY.EXTRA_DARK};
  color: ${GRAY.DEFAULT};
`;

const LinkList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0 28px;

  @media (max-width: ${MEDIA_MAX_WIDTH.MOBILE}) {
    column-gap: 14px;
  }
`;

const LinkButton = styled.button`
  min-height: 44px;
  padding: 0;
  border: none;
  background: none;
  color: ${WHITE};
  font-family: inherit;
  font-size: 14px;
  cursor: pointer;
`;

const INFOS = [
  'company',
  'representative',
  'identifyNumber',
  'address',
] as const;

export type FooterViewProps = {
  onClickCollectionLink: () => void;
  onClickTermLink: () => void;
  onClickDonate: () => void;
};

const FooterView = ({
  onClickCollectionLink,
  onClickTermLink,
  onClickDonate,
}: FooterViewProps) => {
  const t_footer = useScopedI18n('footer');
  const t_button = useScopedI18n('button');

  return (
    <FooterContainer>
      <Content>
        <CompanyContainer>
          <Description>
            <Title>{t_footer('title')}</Title>
            {t_footer('description')}
          </Description>
          <InfoList>
            {INFOS.map((info) => (
              <Fragment key={info}>
                <dt>{t_footer(`${info}.title`)}</dt>
                <dd>{t_footer(`${info}.description`)}</dd>
              </Fragment>
            ))}
          </InfoList>
        </CompanyContainer>
        <BottomContainer>
          <LinkList>
            <LinkButton type="button" onClick={onClickCollectionLink}>
              {t_footer('privacyPolicy')}
            </LinkButton>
            <LinkButton type="button" onClick={onClickTermLink}>
              {t_footer('termsOfService')}
            </LinkButton>
            <LinkButton type="button" onClick={onClickDonate}>
              {t_button('donate')}
            </LinkButton>
          </LinkList>
          {t_footer('right')}
        </BottomContainer>
      </Content>
    </FooterContainer>
  );
};

export default FooterView;
