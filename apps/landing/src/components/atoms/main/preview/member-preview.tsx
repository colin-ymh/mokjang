import styled from 'styled-components';
import {
  BLACK,
  GRAY,
  MAIN,
  MEDIA_MAX_WIDTH,
  PURPLE,
  WHITE,
} from '@mokjang/constants';
import { Svg } from '@mokjang/assets';
import { SvgIcon } from '@mokjang/components';
import AppScreen from '@/components/atoms/main/preview/app-screen';
import Avatar from '@/components/atoms/main/preview/avatar';
import { Chip } from '@/components/atoms/main/preview/chip';
import { PreviewTable } from '@/components/atoms/main/preview/preview-table';
import { Tag } from '@/components/atoms/main/preview/tag';
import { useScopedI18n } from '../../../../../locales/client';

const ListContainer = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  gap: 13px;
  padding: 16px 18px;

  @media (max-width: ${MEDIA_MAX_WIDTH.MOBILE}) {
    display: none;
  }
`;

const ListTitle = styled.b`
  font-size: 18px;
  font-weight: 700;
  line-height: 1.6;
`;

const FilterList = styled.div`
  display: flex;
  gap: 8px;
`;

const SearchChip = styled(Chip)`
  flex: 0 1 190px;
  min-width: 0;
  justify-content: space-between;
  overflow: hidden;
  color: ${GRAY.DARK};
  font-weight: 400;
`;

const MemberTable = styled(PreviewTable)`
  th,
  td {
    padding-block: 7px;
  }
`;

const MemberRow = styled.tr<{ $isSelected: boolean }>`
  background-color: ${({ $isSelected }) =>
    $isSelected ? MAIN.EXTRA_LIGHT : WHITE};
`;

const MemberName = styled.span`
  display: flex;
  align-items: center;
  gap: 9px;
`;

const InfoContainer = styled.div`
  flex: none;
  width: 300px;
  box-sizing: border-box;
  border-left: 1px solid ${GRAY.LIGHT};
  box-shadow: -10px 0 24px rgba(0, 0, 0, 0.06);

  @media (max-width: ${MEDIA_MAX_WIDTH.MOBILE}) {
    flex: 1;
    min-width: 0;
    border-left: none;
  }
`;

const InfoTitle = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 18px 0;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.6;
`;

const Profile = styled.div`
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 16px 18px 12px;
`;

const ProfileName = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  color: ${GRAY.DARK};
  font-size: 13px;
  line-height: 1.45;

  > b {
    color: ${BLACK};
    font-size: 17px;
    font-weight: 700;
  }
`;

const TabList = styled.div`
  display: flex;
  border-bottom: 1px solid ${GRAY.LIGHT};
`;

const Tab = styled.span<{ $isSelected: boolean }>`
  flex: 1 1 auto;
  padding: 10px 2px;
  text-align: center;
  white-space: nowrap;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.6;
  color: ${({ $isSelected }) => ($isSelected ? MAIN.DEFAULT : GRAY.DARK)};
  box-shadow: ${({ $isSelected }) =>
    $isSelected ? `inset 0 -2px 0 ${MAIN.DEFAULT}` : 'none'};
`;

const FieldList = styled.div`
  padding: 2px 18px 8px;
`;

const Field = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 45px;
  font-size: 14px;
  white-space: nowrap;

  & + & {
    border-top: 1px solid ${GRAY.LIGHT};
  }
`;

const FieldName = styled.span`
  display: flex;
  flex: none;
  width: clamp(84px, 27vw, 104px);
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: ${GRAY.DARK};
`;

const SELECTED_ID = 4;

const MEMBERS = [
  { id: 1, gender: 'female', age: 41 },
  { id: 2, gender: 'male', age: 36 },
  { id: 3, gender: 'male', age: 27 },
  { id: 4, gender: 'female', age: 62 },
  { id: 5, gender: 'female', age: 45 },
  { id: 6, gender: 'male', age: 33 },
  { id: 7, gender: 'female', age: 24 },
  { id: 8, gender: 'male', age: 68 },
] as const;

const TABS = [
  'personal',
  'family',
  'visitation',
  'attendance',
  'history',
] as const;

const FIELDS = [
  { id: 'birth', icon: Svg.Cake },
  { id: 'marriage', icon: Svg.Heart },
  { id: 'job', icon: Svg.AcademicCap },
  { id: 'phone', icon: Svg.MobilePhone },
  { id: 'address', icon: Svg.Home },
] as const;

const MemberPreview = () => {
  const t = useScopedI18n('preview.member');
  const t_people = useScopedI18n('preview.people');

  return (
    <AppScreen menu="member" label={t('label')}>
      <ListContainer>
        <ListTitle>{t('title')}</ListTitle>
        <FilterList>
          <SearchChip>
            {t('search')}
            <SvgIcon svg={Svg.Search} size={15} />
          </SearchChip>
          <Chip>
            <SvgIcon svg={Svg.Users} size={15} />
            {t('groupFilter')}
          </Chip>
          <Chip>
            <SvgIcon svg={Svg.Filter} size={15} />
            {t('memberFilter')}
          </Chip>
        </FilterList>
        <MemberTable>
          <thead>
            <tr>
              <th scope="col">{t('name')}</th>
              <th scope="col">{t('gender')}</th>
              <th scope="col">{t('age')}</th>
            </tr>
          </thead>
          <tbody>
            {MEMBERS.map(({ id, gender, age }) => (
              <MemberRow key={id} $isSelected={id === SELECTED_ID}>
                <th scope="row">
                  <MemberName>
                    <Avatar size={28} />
                    {t_people(`${id}.name`)}
                    <Tag $color={MAIN.DARK} $backgroundColor={MAIN.LIGHT}>
                      {t_people(`${id}.position`)}
                    </Tag>
                  </MemberName>
                </th>
                <td>{t(gender)}</td>
                <td>{age}</td>
              </MemberRow>
            ))}
          </tbody>
        </MemberTable>
      </ListContainer>
      <InfoContainer>
        <InfoTitle>
          {t('info')}
          <SvgIcon svg={Svg.Cancel} color={BLACK} width={2} size={18} />
        </InfoTitle>
        <Profile>
          <Avatar size={50} />
          <ProfileName>
            <b>{t_people(`${SELECTED_ID}.name`)}</b>
            {t('group')}
          </ProfileName>
          <Tag $color={PURPLE.DARK} $backgroundColor={PURPLE.LIGHT}>
            {t_people(`${SELECTED_ID}.position`)}
          </Tag>
        </Profile>
        <TabList>
          {TABS.map((tab) => (
            <Tab key={tab} $isSelected={tab === 'personal'}>
              {t(`tab.${tab}`)}
            </Tab>
          ))}
        </TabList>
        <FieldList>
          <Field>
            <FieldName>
              <SvgIcon svg={Svg.User} size={16} />
              {t('name')}
            </FieldName>
            {t_people(`${SELECTED_ID}.name`)}
          </Field>
          {FIELDS.map(({ id, icon }) => (
            <Field key={id}>
              <FieldName>
                <SvgIcon svg={icon} size={16} />
                {t(`field.${id}`)}
              </FieldName>
              {t(`value.${id}`)}
            </Field>
          ))}
        </FieldList>
      </InfoContainer>
    </AppScreen>
  );
};

export default MemberPreview;
