import styled from 'styled-components';
import { MainText, SvgIcon } from '@mokjang/components';
import { BLACK, GRAY, GREEN, WHITE } from '@mokjang/constants';
import { useScopedI18n } from '../../../../locales/client';
import { Svg } from '@mokjang/assets';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: clamp(24px, 5vw, 50px);
  padding: clamp(32px, 8vh, 100px) clamp(12px, 5vw, 24px);
  background-color: ${WHITE};
`;

const HeaderContainer = styled.div`
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: 16px;
  text-align: center;
`;

const ButtonList = styled.div`
  width: min(100%, 500px);
  display: flex;
  flex-direction: column;
  gap: 20px;

  min-width: 0;
`;

const IconContainer = styled.div`
  display: flex;
  width: 80px;
  height: 80px;
  align-items: center;
  justify-content: center;
  background-color: ${GREEN.LIGHT};
  border-radius: 100%;
`;

const ButtonItem = styled.button<{
  $backgroundColor: string;
  $borderColor: string;
}>`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  border-radius: 10px;
  gap: 12px;
  min-height: 80px;
  padding: clamp(12px, 4vw, 20px);
  text-align: start;
  background-color: ${({ $backgroundColor }) => $backgroundColor};
  border: ${({ $borderColor }) => `2px solid ${$borderColor}`};
  cursor: pointer;

  > svg {
    flex: none;
  }
`;

const ButtonContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;

  ${MainText} {
    white-space: normal;
    overflow-wrap: anywhere;
  }

  min-width: 0;
`;

export type RegisterCompleteViewProps = {
  onClickCreateChurch: () => void;
  onClickJoin: () => void;
};

const RegisterCompleteView = ({
  onClickCreateChurch,
  onClickJoin,
}: RegisterCompleteViewProps) => {
  const t_register = useScopedI18n('register-complete');
  return (
    <>
      <Container>
        <HeaderContainer>
          <IconContainer>
            <SvgIcon
              svg={Svg.Check}
              color={GREEN.DEFAULT}
              width={3}
              size={25}
            />
          </IconContainer>
          <MainText fontSize={24} fontWeight={700} whiteSpace={'normal'}>
            {t_register('title')}
          </MainText>
          <MainText
            fontSize={16}
            fontWeight={400}
            color={GRAY.DARK}
            whiteSpace={'normal'}
          >
            {t_register('description')}
          </MainText>
        </HeaderContainer>
        <ButtonList>
          {/*<ButtonItem*/}
          {/*  $backgroundColor={MAIN.DEFAULT}*/}
          {/*  $borderColor={MAIN.DEFAULT}*/}
          {/*>*/}
          {/*  <ButtonContent>*/}
          {/*    <MainText fontSize={18} fontWeight={600} color={WHITE}>*/}
          {/*      {t_register('freeTrial.title')}*/}
          {/*    </MainText>*/}
          {/*    <MainText fontSize={14} fontWeight={600} color={MAIN.LIGHT}>*/}
          {/*      {t_register('freeTrial.description')}*/}
          {/*    </MainText>*/}
          {/*  </ButtonContent>*/}
          {/*  <SvgIcon svg={Svg.ArrowRight} color={WHITE} width={2} size={18} />*/}
          {/*</ButtonItem>*/}
          <ButtonItem
            $backgroundColor={WHITE}
            $borderColor={GRAY.LIGHT}
            onClick={onClickCreateChurch}
          >
            <ButtonContent>
              <MainText fontSize={18} fontWeight={600}>
                {t_register('createChurch.title')}
              </MainText>
              <MainText fontSize={14} fontWeight={600} color={GRAY.DARK}>
                {t_register('createChurch.description')}
              </MainText>
            </ButtonContent>
            <SvgIcon svg={Svg.ArrowRight} color={BLACK} width={2} size={18} />
          </ButtonItem>
          <ButtonItem
            $backgroundColor={WHITE}
            $borderColor={GRAY.LIGHT}
            onClick={onClickJoin}
          >
            <ButtonContent>
              <MainText fontSize={18} fontWeight={600}>
                {t_register('registerAdmin.title')}
              </MainText>
              <MainText fontSize={14} fontWeight={600} color={GRAY.DARK}>
                {t_register('registerAdmin.description')}
              </MainText>
            </ButtonContent>
            <SvgIcon svg={Svg.ArrowRight} color={BLACK} width={2} size={18} />
          </ButtonItem>
        </ButtonList>
      </Container>
    </>
  );
};

export default RegisterCompleteView;
