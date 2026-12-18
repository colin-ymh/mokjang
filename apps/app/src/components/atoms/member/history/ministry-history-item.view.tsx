import styled from 'styled-components';
import { MEDIA_MAX_WIDTH } from '@mokjang/constants';
import { GRAY, LOCALE, MAIN, SIZE, WHITE } from '@mokjang/constants';
import { MinistryDetailHistory, MinistryHistory } from '@mokjang/models';
import { Button, MainText, SvgIcon } from '@mokjang/components';
import { useI18n, useScopedI18n } from '../../../../../locales/client';
import { getTranslatedDateFromDateString } from '@mokjang/utils';
import React from 'react';
import { Chevron } from '../../common/dropdown/dropdown-chevron';
import { Svg } from '@mokjang/assets';
import { usePathname } from 'next/navigation';

const HistoryItemContainer = styled.div`
  display: flex;
  flex-direction: column;
  padding: 20px;
  border-radius: 10px;
  gap: 20px;
  border: 1px solid ${GRAY.LIGHT};
  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    border: 0;
    border-top: 1px solid ${GRAY.LIGHT};
    border-radius: 0;
    padding: 24px 0;
    min-width: 0;
    button {
      min-height: 44px;
    }
  }
`;

const RowContainer = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  position: relative;
  gap: 15px;
  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    gap: 8px;
    min-width: 0;
    flex-wrap: wrap;
  }
`;

const DetailContainer = styled.div`
  display: flex;
  gap: 20px;
  flex-direction: column;
`;

const RowLine = styled.div`
  display: flex;
  width: 100%;
  height: 0.6px;
  background-color: ${GRAY.LIGHT};
`;

const DetailItem = styled.div`
  display: flex;
  flex-direction: row;
  gap: 20px;
  align-items: center;
  padding: 20px;
  border-radius: 10px;
  background-color: ${GRAY.SUPER_LIGHT};
  position: relative;
  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    gap: 8px;
    min-width: 0;
    padding: 12px;
    flex-wrap: wrap;
  }
`;

const DetailContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
`;

const EditButtonContainer = styled.div`
  display: flex;
  cursor: pointer;
  border-radius: 5px;
  padding: 5px;
  position: absolute;
  right: 30px;
  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    position: static;
    flex: none;
    padding: 0;
    button {
      min-width: 48px;
      white-space: nowrap;
    }
  }
`;

const HistoryToggle = styled.button`
  position: absolute;
  right: 0;
  width: 32px;
  height: 32px;
  border: 0;
  background: transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  > svg {
    position: static;
    transform: rotate(0deg);
  }
  &[aria-expanded='true'] > svg {
    transform: rotate(180deg);
  }
  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    position: static;
    flex: 0 0 44px;
    width: 44px;
    height: 44px;
  }
`;

const ColumnContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  justify-content: center;
  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    min-width: 0;
    flex: 1;
    > div {
      white-space: normal;
      overflow-wrap: anywhere;
    }
  }
`;

type MinistryHistoryItemProps = {
  history: MinistryHistory;
  isOpened: boolean;
  onClickDetail: () => void;
  details: MinistryDetailHistory[] | undefined;
  onClickMinistryOpen: (history: MinistryHistory) => void;
  onClickDetailOpen: (
    history: MinistryDetailHistory,
    group: MinistryHistory
  ) => void;
};

const MinistryHistoryItem = ({
  history,
  isOpened,
  onClickDetail,
  details,
  onClickMinistryOpen,
  onClickDetailOpen,
}: MinistryHistoryItemProps) => {
  const t = useI18n();
  const t_button = useScopedI18n('button');

  const pathname = usePathname();
  const locale = pathname.split('/')[1] as LOCALE;

  return (
    <HistoryItemContainer>
      <RowContainer>
        <ColumnContainer>
          <MainText size={SIZE.LARGE} fontWeight={600}>
            {history.ministryGroupSnapShot}
          </MainText>
          <MainText color={GRAY.SEMI_DARK}>
            {`${getTranslatedDateFromDateString(locale, history.startDate)} - ${
              history.endDate
                ? getTranslatedDateFromDateString(locale, history.endDate)
                : t('current')
            }`}
          </MainText>
        </ColumnContainer>

        {history.endDate && (
          <EditButtonContainer>
            <Button
              width={'auto'}
              text={t_button('edit')}
              borderColor={MAIN.LIGHT}
              backgroundColor={WHITE}
              color={MAIN.DEFAULT}
              height={30}
              onClick={() => onClickMinistryOpen(history)}
            />
          </EditButtonContainer>
        )}
        <HistoryToggle
          type="button"
          aria-expanded={isOpened}
          aria-label={t('ministryDetailHistory')}
          onClick={onClickDetail}
        >
          <Chevron $isOpened={isOpened} aria-hidden="true" />
        </HistoryToggle>
      </RowContainer>

      <RowContainer>
        <SvgIcon svg={Svg.Calendar} color={GRAY.SEMI_DARK} />
        <MainText color={GRAY.SEMI_DARK}>{t('period')}</MainText>
        <MainText>
          {getTranslatedDateFromDateString(locale, history.startDate)}
        </MainText>
        <MainText>-</MainText>
        <MainText>
          {history.endDate
            ? getTranslatedDateFromDateString(locale, history.endDate)
            : t('current')}
        </MainText>
      </RowContainer>

      {isOpened && details && details?.length > 0 && (
        <DetailContainer>
          <RowLine />
          <MainText color={GRAY.SEMI_DARK}>
            {t('ministryDetailHistory')}
          </MainText>
          {details.map((detail) => (
            <DetailItem key={detail.id}>
              <DetailContent>
                <MainText>{t('ministryGroupLeader')}</MainText>
                <MainText color={GRAY.SEMI_DARK}>
                  {`${getTranslatedDateFromDateString(locale, detail.startDate)} - ${
                    detail.endDate
                      ? getTranslatedDateFromDateString(locale, detail.endDate)
                      : t('current')
                  }`}
                </MainText>
              </DetailContent>

              {detail.endDate && (
                <EditButtonContainer>
                  <Button
                    width={'auto'}
                    text={t_button('edit')}
                    borderColor={MAIN.LIGHT}
                    backgroundColor={WHITE}
                    color={MAIN.DEFAULT}
                    height={30}
                    onClick={() => onClickDetailOpen(detail, history)}
                  />
                </EditButtonContainer>
              )}
            </DetailItem>
          ))}
        </DetailContainer>
      )}
    </HistoryItemContainer>
  );
};

export default MinistryHistoryItem;
