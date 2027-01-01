import styled from 'styled-components';
import {
  BLACK,
  CALENDAR_COLOR,
  GRAY,
  MAIN,
  RED,
  WHITE,
} from '@mokjang/constants';
import { Svg } from '@mokjang/assets';
import { SvgIcon } from '@mokjang/components';
import AppScreen from '@/components/atoms/main/preview/app-screen';
import { Chip } from '@/components/atoms/main/preview/chip';
import { useScopedI18n } from '../../../../../locales/client';

/* 좁은 화면에서는 달력을 줄이지 않고 가로로 스크롤한다 */
const ScrollContainer = styled.div`
  flex: 1;
  min-width: 0;
  padding: 14px;
  background-color: ${GRAY.SUPER_LIGHT};
  overflow-x: auto;
`;

const Calendar = styled.div`
  min-width: 600px;
  border: 1px solid ${GRAY.LIGHT};
  border-radius: 8px;
  background-color: ${WHITE};
  overflow: hidden;
`;

const Month = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 14px;
  border-bottom: 1px solid ${GRAY.LIGHT};
  font-size: 18px;
  font-weight: 700;
  line-height: 1.6;
`;

const Spacer = styled.span`
  flex: 1;
`;

const Row = styled.div`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));

  & + & {
    border-top: 1px solid ${GRAY.LIGHT};
  }
`;

const Week = styled(Row)`
  grid-template-rows: 28px 24px 24px 1fr;
  height: 78px;
`;

const getDayColor = (column: number) => {
  if (column === 1) return RED.DEFAULT;
  if (column === 7) return MAIN.DEFAULT;
  return BLACK;
};

const Day = styled.span<{ $column: number }>`
  padding: 7px 0;
  text-align: center;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.6;
  color: ${({ $column }) => getDayColor($column)};
`;

const DateCell = styled.span<{ $column: number; $isOutside: boolean }>`
  grid-column: ${({ $column }) => $column};
  grid-row: 1 / -1;
  padding: 5px 8px;
  border-left: ${({ $column }) =>
    $column === 1 ? 'none' : `1px solid ${GRAY.LIGHT}`};
  background-color: ${({ $isOutside }) =>
    $isOutside ? GRAY.SUPER_LIGHT : WHITE};
  font-size: 13px;
  line-height: 20px;
  color: ${({ $column, $isOutside }) =>
    $isOutside ? GRAY.DARK : getDayColor($column)};
`;

const Today = styled.span`
  display: inline-flex;
  width: 24px;
  height: 24px;
  margin: -3px 0 0 -5px;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: ${MAIN.DEFAULT};
  color: ${WHITE};
`;

const Event = styled.span<{ $column: string; $row: number; $color: string }>`
  grid-column: ${({ $column }) => $column};
  grid-row: ${({ $row }) => $row};
  margin: 0 1px 2px 0;
  padding: 0 7px;
  overflow: hidden;
  white-space: nowrap;
  background-color: ${({ $color }) => $color};
  font-size: 12.5px;
  line-height: 22px;
  color: ${BLACK};
`;

const DAYS = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
] as const;

const TODAY = 24;
const LAST_DATE = 31;

/** 2027년 3월. day는 달력 첫 칸(2월 28일)을 0으로 센 값이라 3월 날짜와 같다 */
const EVENTS = [
  { id: 'independenceDay', day: 1, color: CALENDAR_COLOR.HOLIDAY },
  { id: 'doyunVisitation', day: 3, color: CALENDAR_COLOR.VISITATION },
  { id: 'firstClass', day: 6, color: CALENDAR_COLOR.EDUCATION_SESSION },
  { id: 'haeunBirthday', day: 9, color: CALENDAR_COLOR.MEMBER },
  { id: 'easterPreparation', day: 11, length: 2, color: CALENDAR_COLOR.TASK },
  { id: 'secondClass', day: 13, color: CALENDAR_COLOR.EDUCATION_SESSION },
  { id: 'meeting', day: 14, color: CALENDAR_COLOR.EVENT },
  { id: 'serinVisitation', day: 16, color: CALENDAR_COLOR.VISITATION },
  { id: 'jeongsikBirthday', day: 18, color: CALENDAR_COLOR.MEMBER },
  { id: 'thirdClass', day: 20, color: CALENDAR_COLOR.EDUCATION_SESSION },
  { id: 'palmSunday', day: 21, color: CALENDAR_COLOR.EVENT },
  { id: 'holyWeek', day: 22, length: 6, color: CALENDAR_COLOR.EVENT },
  { id: 'jiwooVisitation', day: 24, row: 3, color: CALENDAR_COLOR.VISITATION },
  { id: 'easter', day: 28, color: CALENDAR_COLOR.EVENT },
  { id: 'visitationReport', day: 30, color: CALENDAR_COLOR.TASK },
  { id: 'yujinBirthday', day: 32, color: CALENDAR_COLOR.MEMBER },
] as const;

const getDate = (day: number) => {
  if (day === 0) return 28;
  return day > LAST_DATE ? day - LAST_DATE : day;
};

const WEEKS = [0, 1, 2, 3, 4];

const SchedulePreview = () => {
  const t = useScopedI18n('preview.schedule');

  return (
    <AppScreen menu="schedule" label={t('label')}>
      <ScrollContainer>
        <Calendar>
          <Month>
            <SvgIcon svg={Svg.ChevronLeft} color={BLACK} width={2} size={15} />
            {t('month')}
            <SvgIcon svg={Svg.ChevronRight} color={BLACK} width={2} size={15} />
            <Chip>{t('today')}</Chip>
            <Spacer />
            <Chip>
              <SvgIcon svg={Svg.Filter} size={15} />
              {t('filter')}
            </Chip>
            <Chip>{t('add')}</Chip>
          </Month>
          <Row>
            {DAYS.map((day, index) => (
              <Day key={day} $column={index + 1}>
                {t(`day.${day}`)}
              </Day>
            ))}
          </Row>
          {WEEKS.map((week) => (
            <Week key={week}>
              {DAYS.map((_, index) => {
                const day = week * 7 + index;
                const date = getDate(day);
                return (
                  <DateCell
                    key={day}
                    $column={index + 1}
                    $isOutside={day === 0 || day > LAST_DATE}
                  >
                    {day === TODAY ? <Today>{date}</Today> : date}
                  </DateCell>
                );
              })}
              {EVENTS.filter(({ day }) => Math.floor(day / 7) === week).map(
                (event) => (
                  <Event
                    key={event.id}
                    $column={`${(event.day % 7) + 1} / span ${
                      'length' in event ? event.length : 1
                    }`}
                    $row={'row' in event ? event.row : 2}
                    $color={event.color}
                  >
                    {t(`event.${event.id}`)}
                  </Event>
                )
              )}
            </Week>
          ))}
        </Calendar>
      </ScrollContainer>
    </AppScreen>
  );
};

export default SchedulePreview;
