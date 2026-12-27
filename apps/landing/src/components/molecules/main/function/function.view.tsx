import styled from 'styled-components';
import { MainText } from '@mokjang/components';
import { GRAY } from '@mokjang/constants';
import FunctionItem, {
  FunctionItemType,
} from '@/components/atoms/main/fuction/fuction-item';
import { useScopedI18n } from '../../../../../locales/client';

import { Svg } from '@mokjang/assets';
import FunctionMemberImage from '../../../../../public/png/function-member.png';
import FunctionScheduleImage from '../../../../../public/png/function-schedule.png';
import FunctionStatisticImage from '../../../../../public/png/function-statistic.png';
import { FUNCTION } from '@/constants/constant';

const FunctionContainer = styled.div`
  display: flex;
  flex-direction: column;
  padding: clamp(40px, 8vw, 120px) clamp(12px, 5vw, 48px);
  justify-content: center;
  align-items: center;
  gap: clamp(24px, 5vw, 80px);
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

const FunctionList = styled.div`
  display: grid;
  width: 100%;
  max-width: 1260px;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
  gap: clamp(16px, 3vw, 30px);
`;

export type FunctionViewProps = {
  backgroundUrl?: string;
  title?: string;
  description?: string;
};

const FunctionView = ({}: FunctionViewProps) => {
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
      image: FunctionMemberImage,
      icon: Svg.Users,
    },
    {
      id: FUNCTION.SCHEDULE,
      title: t_function('schedule.title'),
      descriptions: [
        t_function('schedule.description.1'),
        t_function('schedule.description.2'),
      ],
      image: FunctionScheduleImage,
      icon: Svg.Calendar,
    },
    {
      id: FUNCTION.STATISTIC,
      title: t_function('statistic.title'),
      descriptions: [t_function('statistic.description.1')],
      image: FunctionStatisticImage,
      icon: Svg.ChartBar,
    },
  ];

  return (
    <FunctionContainer>
      <HeaderContainer>
        <MainText fontSize={36} fontWeight={700} whiteSpace={'normal'}>
          {t_main('title')}
        </MainText>
        <MainText fontSize={20} color={GRAY.DARK} whiteSpace={'normal'}>
          {t_main('description')}
        </MainText>
      </HeaderContainer>
      <FunctionList>
        {functionItems.map((item) => (
          <FunctionItem key={item.id} item={item} />
        ))}
      </FunctionList>
    </FunctionContainer>
  );
};

export default FunctionView;
