import HeaderView, { HeaderViewProps } from './header.view';
import { useEffect, useRef, useState } from 'react';
import { usePageRouter } from '@mokjang/utils';
import { usePathname } from 'next/navigation';
import {
  setIsToastShown,
  setToastBackgroundColor,
  setToastText,
} from '@/redux/reducers/toast-popup-reducer';
import { DESTRUCTIVE } from '@mokjang/constants';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/redux/store';
import { SubscriptionApi } from '@/api/subscription/subscription.api';
import { MAIN_CONTENT_ID } from '@/constants/constant';

type HeaderProps = {};

const HEADER_HEIGHT = 65;

const SCROLL_END_DELAY = 100;

const getSectionTop = (id: MAIN_CONTENT_ID) =>
  document.getElementById(id)?.getBoundingClientRect().top;

/** 섹션이 헤더 바로 아래에 오는 스크롤 위치 */
const getSectionY = (id: MAIN_CONTENT_ID) => {
  const top = getSectionTop(id);
  return top === undefined ? 0 : top + window.scrollY - HEADER_HEIGHT;
};

/** 화면 위쪽 40% 지점에 걸친 섹션. 섹션이 없는 페이지에서는 undefined */
const getCurrentContent = () => {
  const functionTop = getSectionTop(MAIN_CONTENT_ID.FUNCTION);
  const faqTop = getSectionTop(MAIN_CONTENT_ID.FAQ);
  if (functionTop === undefined || faqTop === undefined) return undefined;

  const baseline = window.innerHeight * 0.4;
  if (faqTop <= baseline) return MAIN_CONTENT_ID.FAQ;
  if (functionTop <= baseline) return MAIN_CONTENT_ID.FUNCTION;
  return MAIN_CONTENT_ID.HOME;
};

const Header = ({}: HeaderProps) => {
  const dispatch = useDispatch<AppDispatch>();

  const pathname = usePathname();
  const content = pathname.split('/')[2];

  const router = usePageRouter();

  const subscriptionApi = new SubscriptionApi(false);

  const [focusedContent, setFocusedContent] = useState<
    MAIN_CONTENT_ID | undefined
  >(undefined);

  const isAutoScrollingRef = useRef(false);

  const [isProfileOpened, setIsProfileOpened] = useState<boolean>(false);

  const [thrownError, setThrownError] = useState<Error | null>(null);
  // 렌더링 시점(컴포넌트 return)에서 조건부로 에러 발생
  if (thrownError) {
    throw thrownError;
  }

  const onClickLogo = () => {
    router.push('/');
  };

  const onClickMenu = (
    id: MAIN_CONTENT_ID.FUNCTION | MAIN_CONTENT_ID.HOME | MAIN_CONTENT_ID.FAQ
  ) => {
    if (content) {
      router.push('/');

      setTimeout(() => {
        const yOffset = getSectionY(id);
        // 미리 포커스를 고정 (중간 섹션을 지나가도 포커스가 흔들리지 않도록)
        setFocusedContent(id);
        isAutoScrollingRef.current = true;

        window.scrollTo({
          top: yOffset,
          behavior: 'smooth',
        });
      }, 300);
    } else {
      const yOffset = getSectionY(id);
      // 미리 포커스를 고정 (중간 섹션을 지나가도 포커스가 흔들리지 않도록)
      setFocusedContent(id);
      isAutoScrollingRef.current = true;

      window.scrollTo({
        top: yOffset,
        behavior: 'smooth',
      });
    }
  };

  useEffect(() => {
    let scrollEndTimer: ReturnType<typeof setTimeout>;

    const updateFocusedContent = () => {
      isAutoScrollingRef.current = false;
      setFocusedContent(getCurrentContent());
    };

    const onScroll = () => {
      clearTimeout(scrollEndTimer);

      // 메뉴 클릭으로 이동하는 중에는 중간 섹션에 의한 포커스 변경을 막고, 멈추면 다시 판정한다
      if (isAutoScrollingRef.current) {
        scrollEndTimer = setTimeout(updateFocusedContent, SCROLL_END_DELAY);
      } else {
        updateFocusedContent();
      }
    };

    // 이동 중에 사용자가 직접 스크롤하면 바로 현재 위치를 따른다
    const cancelAutoScroll = () => {
      isAutoScrollingRef.current = false;
    };

    updateFocusedContent();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', cancelAutoScroll, { passive: true });
    window.addEventListener('touchstart', cancelAutoScroll, { passive: true });
    return () => {
      clearTimeout(scrollEndTimer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', cancelAutoScroll);
      window.removeEventListener('touchstart', cancelAutoScroll);
    };
  }, []);

  const onClickLogin = () => {
    router.push('/login');
  };
  const onClickContact = () => {
    // router.push('/contact');
    //   https://forms.gle/ABc2SPpYkdpAn5k96 로 이동
    window.open(
      'https://forms.gle/ABc2SPpYkdpAn5k96',
      '_blank',
      'noopener,noreferrer'
    );
  };
  const onClickFreeTrial = async () => {
    try {
      await subscriptionApi.getFreeTrial();
    } catch (error) {
      if (error instanceof Error) {
        dispatch(setToastText(error.message));
        dispatch(setToastBackgroundColor(DESTRUCTIVE.DEFAULT));
        dispatch(setIsToastShown(true));
      } else {
        setThrownError(new Error(String(error)));
      }
    }
  };

  const fetchCurrentSubscription = async () => {
    // // 구독 정보 있음
    // try {
    //   const response = await subscriptionApi.getCurrentSubscription();
    //   const currentSubscription: SubscriptionPlan = response.data;
    //
    //   dispatch(setSubscription(currentSubscription));
    // } catch (error) {
    //   // 현재 구독 정보 없음
    //   dispatch(setSubscription(DEFAULT_SUBSCRIPTION_PLAN));
    // }
  };

  useEffect(() => {
    fetchCurrentSubscription();
  }, []);

  const onClickProfile = () => {
    setIsProfileOpened(true);
  };

  const onClickProfileClose = () => {
    setIsProfileOpened(false);
  };

  const props = {
    focusedContent,
    onClickLogo,
    onClickMenu,
    onClickLogin,
    onClickContact,
    onClickFreeTrial,
    isProfileOpened,
    onClickProfile,
    onClickProfileClose,
  } as HeaderViewProps;

  return (
    <>
      <HeaderView {...props} />
    </>
  );
};

export default Header;
