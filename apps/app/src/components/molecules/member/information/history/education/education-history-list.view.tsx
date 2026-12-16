import React, { RefObject } from 'react';
import { EducationHistory } from '@mokjang/models';
import styled from 'styled-components';
import { MEDIA_MAX_WIDTH } from '@mokjang/constants';
import { useIsMobile } from '@/hooks/window/window';
import { useScopedI18n } from '../../../../../../../locales/client';
import {
  MobileButton,
  MobileHint,
} from '../../../../common/mobile-domain.styles';
import EducationHistoryItem from '../../../../../atoms/member/history/education-history-item';
import useWindowSize from '../../../../../../hooks/window/window';
import EmptyList from '@/components/atoms/common/image/empty-list';

const HistoryList = styled.div<{ height: number }>`
  display: flex;
  flex-direction: column;
  gap: 10px;
  height: ${({ height }) => height}px;
  overflow-y: auto;
  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    height: auto;
    overflow: visible;
    min-width: 0;
  }
`;

type EducationHistoryListViewProps = {
  scrollRef: RefObject<HTMLDivElement>;
  isLoading: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  histories: EducationHistory[];
};

const EducationHistoryListView = ({
  scrollRef,
  isLoading,
  hasMore,
  onLoadMore,
  histories,
}: EducationHistoryListViewProps) => {
  const { height } = useWindowSize();
  const isMobile = useIsMobile();
  const m = useScopedI18n('mobilePeople');

  return (
    <HistoryList ref={scrollRef} height={height - 400}>
      {histories.length > 0 ? (
        histories.map((history) => (
          <EducationHistoryItem key={history.id} history={history} />
        ))
      ) : isMobile ? (
        <MobileHint>{isLoading ? m('loading') : m('noHistory')}</MobileHint>
      ) : (
        <EmptyList size={50} />
      )}
      {isMobile && hasMore && (
        <MobileButton type="button" disabled={isLoading} onClick={onLoadMore}>
          {m('moreRecords')}
        </MobileButton>
      )}
    </HistoryList>
  );
};

export default EducationHistoryListView;
