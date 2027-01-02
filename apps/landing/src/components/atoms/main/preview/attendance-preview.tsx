import styled from 'styled-components';
import { GRAY, GREEN, RED } from '@mokjang/constants';
import { Svg } from '@mokjang/assets';
import { SvgIcon } from '@mokjang/components';
import AppScreen from '@/components/atoms/main/preview/app-screen';
import { Chip } from '@/components/atoms/main/preview/chip';
import { PreviewTable } from '@/components/atoms/main/preview/preview-table';
import { useScopedI18n } from '../../../../../locales/client';

/* 좁은 화면에서는 표를 줄이지 않고 가로로 스크롤한다 */
const ScrollContainer = styled.div`
  flex: 1;
  min-width: 0;
  padding: 16px 18px;
  overflow-x: auto;
`;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 600px;
  gap: 13px;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 18px;
  font-weight: 700;
`;

const FilterList = styled.div`
  display: flex;
  gap: 8px;

  > :last-child {
    margin-left: auto;
  }
`;

const AttendanceTable = styled(PreviewTable)`
  /* 날짜 칸 너비를 똑같이 맞춘다 */
  thead th:nth-child(n + 4) {
    width: 8.3%;
  }
`;

const Position = styled.span`
  font-weight: 400;
  color: ${GRAY.DARK};
`;

const Rate = styled.td`
  font-weight: 600;
  color: ${GREEN.DARK};
`;

const Present = styled.span`
  display: inline-block;
  width: 16px;
  height: 16px;
  box-sizing: border-box;
  border: 2.5px solid ${GREEN.DEFAULT};
  border-radius: 50%;
  vertical-align: middle;
`;

const Absent = styled.span`
  display: inline-flex;
  vertical-align: middle;
`;

const DATES = ['2/7', '2/14', '2/21', '2/28', '3/7', '3/14', '3/21'];

const ATTENDANCES = [
  { id: 1, district: '2', rate: 100, absentDate: undefined },
  { id: 2, district: '1', rate: 90, absentDate: '2/7' },
  { id: 3, district: 'youth', rate: 90, absentDate: '2/28' },
  { id: 4, district: '2', rate: 100, absentDate: undefined },
  { id: 5, district: '1', rate: 90, absentDate: undefined },
  { id: 6, district: '2', rate: 90, absentDate: '3/14' },
  { id: 7, district: 'youth', rate: 100, absentDate: undefined },
  { id: 8, district: '1', rate: 90, absentDate: '2/14' },
] as const;

const FILTERS = ['worship', 'all', 'period'] as const;

const AttendancePreview = () => {
  const t = useScopedI18n('preview.attendance');
  const t_people = useScopedI18n('preview.people');

  return (
    <AppScreen menu="worship" label={t('label')}>
      <ScrollContainer>
        <Container>
          <Header>
            {t('title')}
            <Chip $isPrimary>{t('input')}</Chip>
          </Header>
          <FilterList>
            {FILTERS.map((filter) => (
              <Chip key={filter}>
                {t(filter)}
                <SvgIcon svg={Svg.ChevronDown} width={2} size={15} />
              </Chip>
            ))}
          </FilterList>
          <AttendanceTable>
            <thead>
              <tr>
                <th scope="col">{t('name')}</th>
                <th scope="col">{t('group')}</th>
                <th scope="col">{t('rate')}</th>
                {DATES.map((date) => (
                  <th key={date} scope="col">
                    {date}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ATTENDANCES.map(({ id, district, rate, absentDate }) => (
                <tr key={id}>
                  <th scope="row">
                    {t_people(`${id}.name`)}{' '}
                    <Position>{t_people(`${id}.position`)}</Position>
                  </th>
                  <td>{t(`district.${district}`)}</td>
                  <Rate>{rate}%</Rate>
                  {DATES.map((date) => (
                    <td key={date}>
                      {date === absentDate ? (
                        <Absent>
                          <SvgIcon
                            svg={Svg.Cancel}
                            color={RED.DEFAULT}
                            width={3}
                            size={18}
                          />
                        </Absent>
                      ) : (
                        <Present />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </AttendanceTable>
        </Container>
      </ScrollContainer>
    </AppScreen>
  );
};

export default AttendancePreview;
