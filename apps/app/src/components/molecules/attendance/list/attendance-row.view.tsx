import styled from 'styled-components';
import FakeDropdownButton from '../../../atoms/common/button/fake-dropdown-button';
import { Group } from '@mokjang/models';
import { useI18n, useScopedI18n } from '../../../../../locales/client';
import { Button, CustomPopup, MainText, SvgIcon } from '@mokjang/components';
import SelectGroupHierarchy from '../../../organisms/group/select-group-hierarchy';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../redux/store';
import Dropdown from '../../../atoms/common/dropdown/dropdown';
import {
  BLANK,
  CURSOR,
  DAY,
  GRAY,
  LOCALE,
  MEDIA_MAX_WIDTH,
  REPEAT_PERIOD,
  SIZE,
  WHITE,
  WORSHIP_PERIOD,
} from '@mokjang/constants';
import CustomDatePicker from '../../../../vendor/date-picker/custom-date-picker';
import {
  getDateFromDateString,
  getDateStringFromDate,
  getDayConstantByIndex,
  getTranslatedDateFromDateString,
  getTranslatedMemberCount,
  getWeekRepeatConstant,
  getWorshipSessionDates,
} from '@mokjang/utils';
import React from 'react';
import { useWorshipPeriodDropdownItems } from '../../../../hooks/dropdown/dropdown-items';

import { usePathname } from 'next/navigation';

import { Svg } from '@mokjang/assets';
import { getWorshipAttendanceRateColor } from '@/utils/color';
import { useIsMobile } from '@/hooks/window/window';
import MobileAttendanceFilters from './mobile-attendance-filters';

const AttendanceContainer = styled.div`
  display: flex;
  flex-direction: column;
  border-radius: 10px;
  min-width: 0;
  gap: 20px;
`;

const HeaderContainer = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: space-between;
  align-items: center;
`;

const LeftContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
`;

const RightContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
`;

const DateField = styled.div`
  flex: 0 0 120px;
`;

const DataContainer = styled.div<{ $isShown: boolean }>`
  flex-wrap: wrap;
  display: ${({ $isShown }) => ($isShown ? 'flex' : 'none')};
  flex-direction: row;
  gap: 10px;
`;

const BoxContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 5px;
  flex: 1;
  min-width: 120px;
  padding: 15px;
  border: 1px solid ${GRAY.LIGHT};
  border-radius: 10px;
  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    box-sizing: border-box;
    min-width: 0;
    flex-basis: calc(50% - 5px);
    overflow-wrap: anywhere;
    span {
      white-space: normal;
    }
  }
`;

const GroupContainer = styled.div`
  display: flex;
  flex-direction: column;
  padding: 10px;
  width: 100%;
  overflow-y: auto;
`;

const Chevron = styled(Svg.ChevronDown)<{
  $isOpened: boolean;
}>`
  width: 20px;
  height: 20px;
  stroke: ${GRAY.DARK};
  stroke-width: 2px;
  transform: rotate(${({ $isOpened }) => ($isOpened ? '180deg' : '0deg')});
  transition: transform 0.2s ease;
`;

export type AttendanceViewProps = {
  isGroupModalShown: boolean;
  isStatisticOpened: boolean;
  topLevelGroup: Group;
  worshipPeriod: WORSHIP_PERIOD;
  onClickStatisticChevron: () => void;
  onClickGroupItem: (id: string | null) => void;
  onClickWorshipItem: (id: string) => void;
  onClickOpenGroupModal: () => void;
  onClickCloseGroupModal: () => void;
  onChangeFromDate: (date: Date | null) => void;
  onChangeToDate: (date: Date | null) => void;
  onChangeWorshipPeriodDropdown: (value: WORSHIP_PERIOD) => void;
  onClickRefreshEnrollments: () => void;
};

const AttendanceRow = ({
  isGroupModalShown,
  isStatisticOpened,
  topLevelGroup,
  worshipPeriod,
  onClickStatisticChevron,
  onClickGroupItem,
  onClickWorshipItem,
  onClickOpenGroupModal,
  onClickCloseGroupModal,
  onChangeFromDate,
  onChangeToDate,
  onChangeWorshipPeriodDropdown,
  onClickRefreshEnrollments,
}: AttendanceViewProps) => {
  const t = useI18n();
  const isMobile = useIsMobile();
  const t_button = useScopedI18n('button');
  const pathname = usePathname();
  const basePath = pathname.split('/')[1] as LOCALE;

  const { worshipEnrollmentFilter } = useSelector(
    (state: RootState) => state.worshipEnrollmentFilter
  );

  const { worships } = useSelector((state: RootState) => state.worshipFilter);
  const { targetWorship, targetWorshipGroup, targetWorshipStatistic } =
    useSelector((state: RootState) => state.targetWorship);

  const worshipDropdownItems = worships.map((worship) => {
    return {
      value: worship.id,
      title: worship.title,
    };
  });

  const worshipPeriodDropdownItems = useWorshipPeriodDropdownItems();

  const sessionDates = getWorshipSessionDates(
    getDateFromDateString(worshipEnrollmentFilter.fromSessionDate),
    getDateFromDateString(worshipEnrollmentFilter.toSessionDate),
    targetWorship.worshipDay,
    targetWorship.repeatPeriod
  );

  return (
    <>
      <AttendanceContainer>
        {isMobile ? (
          <MobileAttendanceFilters
            {...{
              isStatisticOpened,
              isGroupModalShown,
              worshipPeriod,
              onClickOpenGroupModal,
              onClickWorshipItem,
              onChangeFromDate,
              onChangeToDate,
              onChangeWorshipPeriodDropdown,
              onClickRefreshEnrollments,
              onClickStatisticChevron,
            }}
          />
        ) : (
          <HeaderContainer>
            <LeftContainer>
              <Button
                onClick={onClickRefreshEnrollments}
                icon={
                  <SvgIcon
                    cursor={CURSOR.POINTER}
                    svg={Svg.ArrowPath}
                    width={2}
                    size={20}
                    color={GRAY.DARK}
                    bottom={0.1}
                  />
                }
                width={40}
                height={40}
                borderColor={GRAY.LIGHT}
                backgroundColor={WHITE}
              />
              {/* 예배 설정 */}
              <Dropdown
                value={targetWorship.id}
                items={worshipDropdownItems}
                onChangeItem={onClickWorshipItem}
                width={120}
              />
              {/* 그룹 범위 설정*/}
              <FakeDropdownButton
                title={
                  targetWorshipGroup.id === null
                    ? t('none')
                    : targetWorshipGroup.id === BLANK
                      ? t('all')
                      : targetWorshipGroup.name
                }
                isOpened={isGroupModalShown}
                onClick={onClickOpenGroupModal}
                width={120}
                height={40}
              />
            </LeftContainer>
            <RightContainer>
              {/* 시작 날짜 */}
              <DateField>
                <CustomDatePicker
                  selected={
                    worshipEnrollmentFilter.fromSessionDate
                      ? getDateFromDateString(
                          worshipEnrollmentFilter.fromSessionDate
                        )
                      : null
                  }
                  onChange={onChangeFromDate}
                  placeholderText={t('startDate')}
                  height={40}
                />
              </DateField>

              {/* 종료 날짜 */}
              <DateField>
                <CustomDatePicker
                  selected={
                    worshipEnrollmentFilter.toSessionDate
                      ? getDateFromDateString(
                          worshipEnrollmentFilter.toSessionDate
                        )
                      : null
                  }
                  onChange={onChangeToDate}
                  placeholderText={t('endDate')}
                  height={40}
                />
              </DateField>

              {/* 기간 드롭다운 */}
              <Dropdown
                value={worshipPeriod}
                items={worshipPeriodDropdownItems}
                onChangeItem={onChangeWorshipPeriodDropdown}
                width={100}
              />
              <Button
                icon={<Chevron $isOpened={isStatisticOpened} />}
                onClick={onClickStatisticChevron}
                width={40}
                height={40}
                backgroundColor={WHITE}
                borderColor={GRAY.LIGHT}
              />
            </RightContainer>
          </HeaderContainer>
        )}
        <DataContainer $isShown={isStatisticOpened}>
          {/* 예배 정보 */}
          <BoxContainer>
            <MainText size={SIZE.SMALL} color={GRAY.SEMI_DARK}>
              {t('worshipInformation')}
            </MainText>
            <MainText size={SIZE.LARGE} fontWeight={600}>
              {targetWorship.title}
            </MainText>
            <MainText
              size={SIZE.SMALL}
              color={GRAY.SEMI_DARK}
            >{`${targetWorshipGroup.name || t('all')} · ${t(getWeekRepeatConstant(targetWorship.repeatPeriod) as REPEAT_PERIOD)} ${t(getDayConstantByIndex(targetWorship.worshipDay) as DAY)}`}</MainText>
          </BoxContainer>
          {/* 선택 그룹 */}
          <BoxContainer>
            <MainText color={GRAY.SEMI_DARK} size={SIZE.SMALL}>
              {t('worshipSelectedGroup')}
            </MainText>
            <MainText size={SIZE.LARGE} fontWeight={600}>
              {targetWorshipGroup.name || t('all')}
            </MainText>
            <MainText color={GRAY.SEMI_DARK} size={SIZE.SMALL}>
              {getTranslatedMemberCount(
                basePath,
                targetWorshipStatistic.memberCount
              )}
            </MainText>
          </BoxContainer>
          {/* 평균 출석률 */}
          <BoxContainer>
            <MainText color={GRAY.SEMI_DARK} size={SIZE.SMALL}>
              {t('worshipAverageAttendanceRate')}
            </MainText>
            <MainText
              color={getWorshipAttendanceRateColor(
                targetWorshipStatistic.attendanceRate.period
              )}
              size={SIZE.LARGE}
              fontWeight={600}
            >
              {`${targetWorshipStatistic.attendanceRate.period}%`}
            </MainText>
            <MainText color={GRAY.SEMI_DARK} size={SIZE.SMALL}>
              {`${getTranslatedDateFromDateString(basePath, worshipEnrollmentFilter.fromSessionDate)} - ${getTranslatedDateFromDateString(basePath, worshipEnrollmentFilter.toSessionDate)}`}
            </MainText>
          </BoxContainer>
          {/* 최근 예배일 */}
          <BoxContainer>
            <MainText color={GRAY.SEMI_DARK} size={SIZE.SMALL}>
              {t('worshipLastDate')}
            </MainText>
            <MainText size={SIZE.LARGE} fontWeight={600}>
              {sessionDates?.length > 0 &&
                getTranslatedDateFromDateString(
                  basePath,
                  getDateStringFromDate(sessionDates[sessionDates.length - 1])
                )}
            </MainText>
          </BoxContainer>
        </DataContainer>
      </AttendanceContainer>

      {/* 그룹 선택 모달 */}
      <CustomPopup
        isShow={isGroupModalShown}
        onClickClose={onClickCloseGroupModal}
        onClickCancel={onClickCloseGroupModal}
        width={400}
        height={600}
        isHeaderShown={false}
        cancelText={t_button('close')}
      >
        <GroupContainer>
          <SelectGroupHierarchy
            onChange={onClickGroupItem}
            topLevelGroupId={topLevelGroup.id}
            isNullable={true}
            prevSelectedGroupId={worshipEnrollmentFilter.group}
          />
        </GroupContainer>
      </CustomPopup>
    </>
  );
};

export default AttendanceRow;
