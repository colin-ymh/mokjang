// locale 태그를 유지한 채로 페이지 이동하는 함수
import { usePathname, useRouter } from 'next/navigation';
import { LOCALE } from '@mokjang/constants';

export const usePageRouter = () => {
  const router = useRouter();
  const pathname = usePathname();
  const basePath = pathname.split('/')[1]; // 언어 코드 추출

  // basePath가 LOCALE에 포함되어 있는지 확인
  const getIsLocale = (path: string): boolean => {
    return Object.values(LOCALE).includes(path as LOCALE);
  };

  const getRoute = (route: string) => {
    const path = route.replace(/^\/+/, '');
    return getIsLocale(basePath) ? `/${basePath}/${path}` : `/${path}`;
  };

  const push = (route: string) => {
    router.push(getRoute(route));
  };

  const replace = (route: string) => {
    router.replace(getRoute(route));
  };

  return { push, replace };
};

export const routeLandingPage = (page: string) => {
  window.location.href = `${process.env.NEXT_PUBLIC_LANDING_CLIENT_PROTOCOL}://${process.env.NEXT_PUBLIC_LANDING_CLIENT_HOST}${page}`;
};

export const routeAppPage = (page: string) => {
  window.location.href = `${process.env.NEXT_PUBLIC_APP_CLIENT_PROTOCOL}://${process.env.NEXT_PUBLIC_APP_CLIENT_HOST}${page}`;
};
