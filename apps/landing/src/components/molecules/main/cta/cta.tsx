import CtaView from '@/components/molecules/main/cta/cta.view';
import { usePageRouter } from '@mokjang/utils';
import { useSelector } from 'react-redux';
import { RootState } from '@/redux/store';

const Cta = () => {
  const router = usePageRouter();
  const { user } = useSelector((state: RootState) => state.user);

  const onClickStart = () => {
    router.push('/login');
  };

  // 이미 로그인한 사용자에게는 가입을 권하지 않는다
  if (user?.id) return null;

  return <CtaView onClickStart={onClickStart} />;
};

export default Cta;
