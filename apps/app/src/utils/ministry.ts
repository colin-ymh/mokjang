import { DEFAULT_MINISTRY_GROUP, MinistryGroup } from '@mokjang/models';
import { MinistryGroupsApi } from '../api/management/ministry/ministry-groups.api';

/**
 * 전체 그룹을 한 번에 불러와 계층 구조로 조립하는 함수
 */
export const getOrderedMinistryGroups = async (churchId: string) => {
  const response = await new MinistryGroupsApi(false).getAllMinistryGroups({
    churchId,
  });

  const ministryGroups: MinistryGroup[] = response.data.data.map(
    (group: MinistryGroup) => ({
      ...group,
      childMinistryGroups: [],
    })
  );
  const groupsById = new Map(ministryGroups.map((group) => [group.id, group]));

  // 서버가 order 순으로 내려주므로, 차례대로 담으면 각 단계의 순서가 유지된다
  for (const group of ministryGroups) {
    if (group.parentMinistryGroupId) {
      groupsById
        .get(group.parentMinistryGroupId)
        ?.childMinistryGroups?.push(group);
    }
  }

  return ministryGroups.filter((group) => !group.parentMinistryGroupId);
};

/**
 * 그룹 ID 로 해당 그룹을 찾기
 * @param ministryGroupId
 * @param ministryGroups
 */
export const getMinistryGroup = (
  ministryGroupId: string | null,
  ministryGroups: MinistryGroup[]
) => {
  if (ministryGroupId === null) {
    return DEFAULT_MINISTRY_GROUP;
  }

  const q = [...ministryGroups];

  while (q.length > 0) {
    const cur: MinistryGroup = q.shift()!;

    if (cur.id === ministryGroupId) {
      return cur;
    }

    // 하위 그룹들을 큐에 추가
    if (cur.childMinistryGroups && cur.childMinistryGroups.length > 0) {
      q.push(...cur.childMinistryGroups);
    }
  }

  return DEFAULT_MINISTRY_GROUP;
};
