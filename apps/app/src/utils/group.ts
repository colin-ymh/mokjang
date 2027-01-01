import { DEFAULT_GROUP, Group } from '@mokjang/models';
import { GroupsApi } from '../api/management/group/groups.api';
import { BLANK } from '@mokjang/constants';

/**
 * 전체 그룹을 한 번에 불러와 계층 구조로 조립하는 함수
 */
export const getOrderedGroups = async (churchId: string) => {
  const response = await new GroupsApi(false).getAllGroups({ churchId });

  const groups: Group[] = response.data.data.map((group: Group) => ({
    ...group,
    childGroups: [],
  }));
  const groupsById = new Map(groups.map((group) => [group.id, group]));

  // 서버가 order 순으로 내려주므로, 차례대로 담으면 각 단계의 순서가 유지된다
  for (const group of groups) {
    if (group.parentGroupId) {
      groupsById.get(group.parentGroupId)?.childGroups?.push(group);
    }
  }

  return groups.filter((group) => !group.parentGroupId);
};

/**
 * 그룹 ID 로 해당 그룹을 찾기
 * @param groupId
 * @param groups
 */
export const getGroup = (groupId: string | null, groups: Group[]) => {
  if (groupId === null) {
    return {
      id: null,
      name: BLANK,
    } as Group;
  }

  const q = [...groups];

  while (q.length > 0) {
    const cur: Group = q.shift()!;

    if (cur.id === groupId) {
      return cur;
    }

    // 하위 그룹들을 큐에 추가
    if (cur.childGroups && cur.childGroups.length > 0) {
      q.push(...cur.childGroups);
    }
  }

  return DEFAULT_GROUP;
};

/**
 * 특정 그룹 ID에 해당하는 그룹을 기준으로,
 * 모든 자식 및 하위 자식 그룹 ID를 반환
 * @param groups 전체 그룹 계층 구조
 * @param group 기준 그룹 (childGroups는 없음)
 */
export const getEveryChildGroups = (
  groups: Group[],
  group: Group
): string[] => {
  const ids: string[] = [];

  // 전체 계층에서 해당 group.id를 가진 그룹을 찾아 반환
  const findGroupById = (list: Group[], id: string): Group | undefined => {
    for (const g of list) {
      if (g.id === id) return g;
      if (g.childGroups) {
        const found = findGroupById(g.childGroups, id);
        if (found) return found;
      }
    }
  };

  // 재귀적으로 자식 ID들을 수집
  const collectChildGroupIds = (group: Group) => {
    if (group.childGroups && group.childGroups.length > 0) {
      for (const child of group.childGroups) {
        if (child.id != null) {
          ids.push(child.id);
          collectChildGroupIds(child);
        }
      }
    }
  };

  const fullGroup = findGroupById(groups, group.id as string);
  if (fullGroup) {
    collectChildGroupIds(fullGroup);
  }

  return ids;
};
