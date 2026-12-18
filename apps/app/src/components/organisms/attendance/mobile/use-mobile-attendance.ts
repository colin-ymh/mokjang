import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { ORDER_DIRECTION, WORSHIP_ATTENDANCE } from '@mokjang/constants';
import { WORSHIP_ATTENDANCE_STATUS, WorshipAttendance } from '@mokjang/models';
import { RootState } from '@/redux/store';
import { WorshipSessionsApi } from '@/api/worship/worship-sessions.api';
import { WorshipAttendancesApi } from '@/api/worship/worship-attendances.api';

export type AttendanceChange = {
  attendanceStatus?:
    | WORSHIP_ATTENDANCE_STATUS.PRESENT
    | WORSHIP_ATTENDANCE_STATUS.ABSENT;
  note?: string;
};
export type AttendanceSaveState = {
  pending?: boolean;
  saved?: boolean;
  error?: boolean;
  change?: AttendanceChange;
};
type Scope = {
  version: number;
  worshipId: string;
  sessionId: string;
  groupId?: string;
};

// Screen-local state: changing the scope invalidates both reads and save receipts.
export const useMobileAttendance = () => {
  const churchId = useSelector((state: RootState) => state.church.churchId);
  const sessionsApi = useMemo(() => new WorshipSessionsApi(false), []);
  const attendancesApi = useMemo(() => new WorshipAttendancesApi(false), []);
  const version = useRef(0);
  const scope = useRef<Scope>();
  const cursor = useRef<string>();
  const more = useRef(false);
  const pageLoading = useRef(false);
  const records = useRef<WorshipAttendance[]>([]);
  const saves = useRef(new Set<string>());
  const [attendances, setAttendances] = useState<WorshipAttendance[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [sessionError, setSessionError] = useState(false);
  const [rowStates, setRowStates] = useState<
    Record<string, AttendanceSaveState>
  >({});

  const updateRecords = useCallback((next: WorshipAttendance[]) => {
    records.current = next;
    setAttendances(next);
  }, []);
  const reset = useCallback(() => {
    version.current += 1;
    scope.current = undefined;
    cursor.current = undefined;
    more.current = false;
    pageLoading.current = false;
    saves.current = new Set();
    updateRecords([]);
    setHasMore(false);
    setLoading(false);
    setLoadError(false);
    setSessionError(false);
    setRowStates({});
  }, [updateRecords]);
  useEffect(() => {
    reset();
    return () => {
      version.current += 1;
      scope.current = undefined;
    };
  }, [churchId, reset]);

  const loadPage = useCallback(
    async (target: Scope) => {
      if (
        !churchId ||
        target.version !== version.current ||
        pageLoading.current
      )
        return;
      pageLoading.current = true;
      setLoading(true);
      setLoadError(false);
      const requestCursor = cursor.current;
      try {
        const response = await attendancesApi.getWorshipAttendances({
          churchId,
          worshipId: target.worshipId,
          sessionId: target.sessionId,
          groupId: target.groupId,
          cursor: requestCursor,
          sortBy: WORSHIP_ATTENDANCE.GROUP_NAME,
          sortDirection: ORDER_DIRECTION.ASC,
        });
        if (target.version !== version.current) return;
        const data: WorshipAttendance[] = response.data.data;
        if (!Array.isArray(data))
          throw new Error('Invalid attendance response');
        const nextCursor = response.data.nextCursor ?? undefined;
        if (
          response.data.hasMore &&
          (!nextCursor || nextCursor === requestCursor)
        ) {
          throw new Error('Invalid attendance cursor');
        }
        const known = new Set(records.current.map((item) => item.id));
        updateRecords([
          ...records.current,
          ...data.filter((item) => !known.has(item.id)),
        ]);
        cursor.current = nextCursor;
        more.current = Boolean(response.data.hasMore);
        setHasMore(more.current);
      } catch {
        if (target.version === version.current) setLoadError(true);
      } finally {
        if (target.version === version.current) {
          pageLoading.current = false;
          setLoading(false);
        }
      }
    },
    [churchId, attendancesApi, updateRecords]
  );

  const start = useCallback(
    async (worshipId: string, sessionDate: string, groupId?: string) => {
      reset();
      if (!churchId || !worshipId || !sessionDate) return;
      const requestVersion = version.current;
      setLoading(true);
      try {
        const response = await sessionsApi.getWorshipSessionByDate({
          churchId,
          worshipId,
          sessionDate,
        });
        if (requestVersion !== version.current) return;
        const session = response.data?.data ?? response.data;
        if (!session?.id) throw new Error('Invalid session response');
        const target = {
          version: requestVersion,
          worshipId,
          sessionId: session.id,
          groupId,
        };
        scope.current = target;
        await loadPage(target);
      } catch {
        if (requestVersion === version.current) {
          setLoadError(true);
          setSessionError(true);
          setLoading(false);
        }
      }
    },
    [churchId, sessionsApi, loadPage, reset]
  );

  const loadMore = useCallback(() => {
    if (scope.current && more.current) return loadPage(scope.current);
  }, [loadPage]);
  const retryLoad = useCallback(() => {
    if (scope.current) return loadPage(scope.current);
  }, [loadPage]);

  const save = useCallback(
    async (attendanceId: string, change: AttendanceChange) => {
      const target = scope.current;
      const previous = records.current.find((item) => item.id === attendanceId);
      if (!churchId || !target || !previous || saves.current.has(attendanceId))
        return false;
      saves.current.add(attendanceId);
      setRowStates((prev) => ({ ...prev, [attendanceId]: { pending: true } }));
      updateRecords(
        records.current.map((item) =>
          item.id === attendanceId ? { ...item, ...change } : item
        )
      );
      try {
        await attendancesApi.editWorshipAttendance(
          {
            churchId,
            worshipId: target.worshipId,
            sessionId: target.sessionId,
            attendanceId,
          },
          change
        );
        if (target.version !== version.current) return false;
        setRowStates((prev) => ({ ...prev, [attendanceId]: { saved: true } }));
        return true;
      } catch {
        if (target.version !== version.current) return false;
        updateRecords(
          records.current.map((item) =>
            item.id === attendanceId ? previous : item
          )
        );
        setRowStates((prev) => ({
          ...prev,
          [attendanceId]: { error: true, change },
        }));
        return false;
      } finally {
        if (target.version === version.current)
          saves.current.delete(attendanceId);
      }
    },
    [churchId, attendancesApi, updateRecords]
  );

  return {
    attendances,
    loading,
    hasMore,
    loadError,
    sessionError,
    rowStates,
    start,
    reset,
    loadMore,
    retryLoad,
    save,
  };
};
