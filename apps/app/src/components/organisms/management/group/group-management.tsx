import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../../../redux/store';
import GroupManagementView from './group-management.view';
import { DEFAULT_GROUP, Group } from '@mokjang/models';
import { BLANK } from '@mokjang/constants';
import { fetchGroups } from '@/redux/reducers/church-reducer';
import { getGroup } from '@/utils/group';

type GroupManagementProps = {};

const GroupManagement = ({}: GroupManagementProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const { churchId, groups } = useSelector((state: RootState) => state.church);

  // 선택된 그룹
  const [selectedGroup, setSelectedGroup] = useState<Group>(DEFAULT_GROUP);

  // 직분 클릭 이벤트
  const onClickGroup = (group: Group) => {
    setSelectedGroup(group);
  };

  useEffect(() => {
    if (churchId) dispatch(fetchGroups());
  }, [churchId, dispatch]);

  useEffect(() => {
    setSelectedGroup((current) => {
      if (current.id && current.id !== BLANK) {
        const updated = getGroup(current.id, groups);
        if (updated.id === current.id) return updated;
      }
      return groups[0]?.childGroups?.[0] ?? DEFAULT_GROUP;
    });
  }, [groups]);

  const props = {
    selectedGroup,
    onClickGroup,
  };

  return (
    <>
      <GroupManagementView {...props} />
    </>
  );
};

export default GroupManagement;
