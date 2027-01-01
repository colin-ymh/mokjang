import styled from 'styled-components';
import { GRAY, MAIN, MEDIA_MAX_WIDTH } from '@mokjang/constants';
import FunctionItem, {
  FunctionItemType,
} from '@/components/atoms/main/fuction/fuction-item';
import { useScopedI18n } from '../../../../../locales/client';

import { Svg } from '@mokjang/assets';
import Inner from '@/components/atoms/layout/inner/inner';
import MemberPreview from '@/components/atoms/main/preview/member-preview';
import SchedulePreview from '@/components/atoms/main/preview/schedule-preview';
import AttendancePreview from '@/components/atoms/main/preview/attendance-preview';
import { SectionTitle } from '@/components/atoms/main/section-title';
import { FUNCTION, MAIN_CONTENT_ID } from '@/constants/constant';

const FunctionContainer = styled.section`
  background-color: ${MAIN.EXTRA_LIGHT};
`;

const Content = styled(Inner)`
  display: flex;
  flex-direction: column;
  padding-block: clamp(76px, 7vw, 100px);
  gap: clamp(36px, 4vw, 52px);

  @media (max-width: ${MEDIA_MAX_WIDTH.MOBILE}) {
    padding-block: 60px;
    gap: 32px;
  }
`;

const HeaderContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Description = styled.p`
  margin: 0;
  color: ${GRAY.EXTRA_DARK};
  font-size: 19px;
  line-height: 1.6;

  @media (max-width: ${MEDIA_MAX_WIDTH.MOBILE}) {
    font-size: 17px;
  }
`;

const FunctionGrid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 2.25fr);
  align-items: start;
  gap: 48px;

  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    grid-template-columns: minmax(0, 1fr);
    gap: 28px;
  }

  @media (max-width: ${MEDIA_MAX_WIDTH.MOBILE}) {
    gap: 24px;
  }
`;

const FunctionList = styled.div`
  border-bottom: 1px solid ${MAIN.DEFAULT}33;

  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    border-bottom: none;
  }
`;

export type FunctionViewProps = {
  selectedFunction: FUNCTION;
  isRolling: boolean;
  onClickFunction: (id: FUNCTION) => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
};

const FunctionView = ({
  selectedFunction,
  isRolling,
  onClickFunction,
  onPause,
  onResume,
  onStop,
}: FunctionViewProps) => {
  const t_main = useScopedI18n('main.function');
  const t_function = useScopedI18n('function');

  const functionItems: FunctionItemType[] = [
    {
      id: FUNCTION.MEMBER,
      title: t_function('member.title'),
      descriptions: [
        t_function('member.description.1'),
        t_function('member.description.2'),
      ],
      preview: <MemberPreview />,
      icon: Svg.Users,
    },
    {
      id: FUNCTION.SCHEDULE,
      title: t_function('schedule.title'),
      descriptions: [
        t_function('schedule.description.1'),
        t_function('schedule.description.2'),
      ],
      preview: <SchedulePreview />,
      icon: Svg.Calendar,
    },
    {
      id: FUNCTION.STATISTIC,
      title: t_function('statistic.title'),
      descriptions: [t_function('statistic.description.1')],
      preview: <AttendancePreview />,
      icon: Svg.ChartBar,
    },
  ];

  return (
    <FunctionContainer id={MAIN_CONTENT_ID.FUNCTION}>
      <Content>
        <HeaderContainer>
          <SectionTitle>{t_main('title')}</SectionTitle>
          <Description>{t_main('description')}</Description>
        </HeaderContainer>
        <FunctionGrid>
          <FunctionList
            onMouseEnter={onPause}
            onMouseLeave={onResume}
            onFocus={onPause}
            onBlur={onResume}
          >
            {functionItems.map((item) => (
              <FunctionItem
                key={item.id}
                item={item}
                isSelected={item.id === selectedFunction}
                onClick={onClickFunction}
              />
            ))}
          </FunctionList>
          <div
            aria-live={isRolling ? 'off' : 'polite'}
            onScrollCapture={onStop}
          >
            {functionItems.find(({ id }) => id === selectedFunction)?.preview}
          </div>
        </FunctionGrid>
      </Content>
    </FunctionContainer>
  );
};

export default FunctionView;
