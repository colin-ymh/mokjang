import FunctionView, {
  FunctionViewProps,
} from '@/components/molecules/main/function/function.view';
import { useEffect, useState } from 'react';
import { FUNCTION } from '@/constants/constant';

const ROLLING_INTERVAL = 5000;

const NEXT_FUNCTION = {
  [FUNCTION.MEMBER]: FUNCTION.SCHEDULE,
  [FUNCTION.SCHEDULE]: FUNCTION.STATISTIC,
  [FUNCTION.STATISTIC]: FUNCTION.MEMBER,
};

const Function = () => {
  const [selectedFunction, setSelectedFunction] = useState<FUNCTION>(
    FUNCTION.MEMBER
  );

  const [isPaused, setIsPaused] = useState(false);
  /* 방문자가 직접 고르거나 화면을 옆으로 밀면 그 기능에서 멈춘다 */
  const [isStopped, setIsStopped] = useState(false);

  const isRolling = !isPaused && !isStopped;

  useEffect(() => {
    if (
      !isRolling ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = setInterval(() => {
      setSelectedFunction((prev) => NEXT_FUNCTION[prev]);
    }, ROLLING_INTERVAL);

    return () => clearInterval(timer);
  }, [isRolling]);

  const onClickFunction = (id: FUNCTION) => {
    setSelectedFunction(id);
    setIsStopped(true);
  };

  const props = {
    selectedFunction,
    isRolling,
    onClickFunction,
    onPause: () => setIsPaused(true),
    onResume: () => setIsPaused(false),
    onStop: () => setIsStopped(true),
  } as FunctionViewProps;

  return (
    <>
      <FunctionView {...props} />
    </>
  );
};

export default Function;
