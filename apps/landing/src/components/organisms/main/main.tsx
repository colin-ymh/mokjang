import styled from 'styled-components';
import Hero from '@/components/molecules/main/hero/hero';
import Function from '@/components/molecules/main/function/function';
import Faq from '@/components/molecules/main/faq/faq';
import Cta from '@/components/molecules/main/cta/cta';

const MainWrapper = styled.div`
  display: flex;
  width: 100%;
  flex-direction: column;
  word-break: keep-all;
`;

const Main = () => {
  return (
    <MainWrapper>
      <Hero />
      <Function />
      {/*<Price />*/}
      <Faq />
      <Cta />
    </MainWrapper>
  );
};

export default Main;
