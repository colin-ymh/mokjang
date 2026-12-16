import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  BLANK,
  DESTRUCTIVE,
  HEADER_BAR,
  ORDER_DIRECTION,
  TASK_STATUS,
  VISITATION,
} from '@mokjang/constants';
import {
  DEFAULT_MEMBER,
  Member,
  Visitation,
  VisitationReport,
} from '@mokjang/models';
import { RootState } from '../../store';
import { VisitationsApi } from '../../../api/visitations/visitations.api';
import { VisitationReportsApi } from '../../../api/reports/visitation-reports.api';
import {
  setIsToastShown,
  setToastBackgroundColor,
  setToastText,
} from '@/redux/reducers/toast-popup-reducer';
import axios from 'axios';
import { getDateFromDateString, getDateStringFromDate } from '@mokjang/utils';

type VISITATION_FILTER = {
  [VISITATION.STATUS]: TASK_STATUS[];
  [VISITATION.DATE]: string;
  [VISITATION.TITLE]: string;
  [VISITATION.IN_CHARGE]: Member;
  [VISITATION.FROM_DATE]: string;
  [VISITATION.TO_DATE]: string;
};

type VisitationFilterState = {
  visitations: Visitation[];
  visitationFilter: VISITATION_FILTER;
  visitationOrderBy?: VISITATION;
  visitationOrderDirection: ORDER_DIRECTION;
  visitationTableHeaderItemList: VISITATION_TABLE_HEADER_ITEM[];
  visitationPage: number;
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  requestId?: string;
};

export const INITIAL_VISITATION_FILTER: VISITATION_FILTER = {
  [VISITATION.STATUS]: [],
  [VISITATION.DATE]: BLANK,
  [VISITATION.TITLE]: BLANK,
  [VISITATION.IN_CHARGE]: DEFAULT_MEMBER,
  [VISITATION.FROM_DATE]: BLANK,
  [VISITATION.TO_DATE]: BLANK,
};

export type VISITATION_TABLE_HEADER_ITEM = {
  id: VISITATION;
  isShown: boolean;
  isSortable: boolean;
  isFilterable: boolean;
  isFixed?: boolean;
  isDate?: boolean;
};

/* -------------------- LocalStorage Persist -------------------- */
const STORAGE_KEY = 'visitationFilterState';

// 저장된 상태 불러오기
function loadPersistedState(): Partial<VisitationFilterState> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<VisitationFilterState>;
  } catch {
    return {};
  }
}

// 필요한 상태만 저장
function savePersistedState(state: VisitationFilterState) {
  if (typeof window === 'undefined') return;
  const toSave = {
    visitationFilter: state.visitationFilter,
    visitationOrderBy: state.visitationOrderBy,
    visitationOrderDirection: state.visitationOrderDirection,
    visitationTableHeaderItemList: state.visitationTableHeaderItemList,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
}

const persisted = loadPersistedState();

export const INITIAL_VISITATION_TABLE_HEADER_LIST: VISITATION_TABLE_HEADER_ITEM[] =
  [
    {
      id: VISITATION.TITLE,
      isShown: true,
      isSortable: false,
      isFilterable: true,
      isFixed: true,
      isDate: false,
    },
    {
      id: VISITATION.VISITED,
      isShown: true,
      isSortable: false,
      isFilterable: true,
      isFixed: true,
      isDate: false,
    },
    {
      id: VISITATION.IN_CHARGE,
      isShown: true,
      isSortable: false,
      isFilterable: true,
      isFixed: true,
      isDate: false,
    },
    {
      id: VISITATION.DATE,
      isShown: true,
      isSortable: true,
      isFilterable: true,
      isFixed: true,
      isDate: false,
    },
    {
      id: VISITATION.STATUS,
      isShown: true,
      isSortable: false,
      isFilterable: true,
      isFixed: true,
      isDate: false,
    },
  ];

const initialState: VisitationFilterState = {
  visitations: [],
  visitationFilter: persisted.visitationFilter ?? INITIAL_VISITATION_FILTER,
  visitationOrderDirection:
    persisted.visitationOrderDirection ?? ORDER_DIRECTION.ASC,
  visitationTableHeaderItemList:
    persisted.visitationTableHeaderItemList ??
    INITIAL_VISITATION_TABLE_HEADER_LIST,
  visitationPage: 1,
  loading: false,
  error: null,
  hasMore: false,
};

export const fetchVisitations = createAsyncThunk<
  Visitation[],
  { headerType?: HEADER_BAR },
  { state: RootState }
>(
  'visitations/fetchVisitations',
  async ({ headerType }, { getState, dispatch, rejectWithValue, signal }) => {
    const state = getState().visitationFilter;
    const {
      visitationPage,
      visitationOrderBy,
      visitationOrderDirection,
      visitations,
      visitationFilter,
    } = state;
    const churchId = getState().church.churchId;
    const user = getState().user.user;
    const visitationsApi = new VisitationsApi(false);
    const visitationReportsApi = new VisitationReportsApi(false);

    try {
      if (headerType === HEADER_BAR.MY && !user.churchUser[0]?.memberId)
        return [];
      if (headerType === HEADER_BAR.REPORTED) {
        const response = await visitationReportsApi.getVisitationReports({});

        const reports: VisitationReport[] = response.data.data;
        const newVisitations = reports
          .map((report) => report.visitation)
          .filter((visit) => {
            const date = getDateStringFromDate(
              getDateFromDateString(visit.startDate)
            );
            return (
              (!visitationFilter[VISITATION.TITLE] ||
                visit.title
                  .toLowerCase()
                  .includes(
                    visitationFilter[VISITATION.TITLE].toLowerCase()
                  )) &&
              (!visitationFilter[VISITATION.STATUS].length ||
                visitationFilter[VISITATION.STATUS].includes(visit.status)) &&
              (!visitationFilter[VISITATION.IN_CHARGE].id ||
                visit.inChargeId ===
                  visitationFilter[VISITATION.IN_CHARGE].id) &&
              (!visitationFilter[VISITATION.FROM_DATE] ||
                date >= visitationFilter[VISITATION.FROM_DATE]) &&
              (!visitationFilter[VISITATION.TO_DATE] ||
                date <= visitationFilter[VISITATION.TO_DATE])
            );
          })
          .sort((a, b) => {
            const delta =
              getDateFromDateString(a.startDate).getTime() -
              getDateFromDateString(b.startDate).getTime();
            return visitationOrderDirection === ORDER_DIRECTION.ASC
              ? delta
              : -delta;
          });
        const existingIds = new Set(
          visitations.map((visitation) => visitation.id)
        );

        const filteredNewVisitations = newVisitations.filter(
          (visitation) => !existingIds.has(visitation.id)
        );

        const updatedVisitations =
          visitationPage === 1
            ? newVisitations
            : [...visitations, ...filteredNewVisitations];

        return updatedVisitations;
      } else {
        const response = await visitationsApi.getVisitations({
          churchId,
          page: visitationPage,
          take: 30, // 무한 스크롤 최적화
          order: visitationOrderBy || undefined,
          orderDirection: visitationOrderDirection,
          fromStartDate: visitationFilter[VISITATION.FROM_DATE],
          toStartDate: visitationFilter[VISITATION.TO_DATE],
          inChargeId:
            headerType === HEADER_BAR.MY
              ? user.churchUser[0]?.memberId
              : visitationFilter[VISITATION.IN_CHARGE].id,
          title: visitationFilter[VISITATION.TITLE],
          status: visitationFilter[VISITATION.STATUS],
        });

        const newVisitations: Visitation[] = response.data.data;
        const existingIds = new Set(
          visitations.map((visitation) => visitation.id)
        );
        const filteredNewVisitations = newVisitations.filter(
          (visitation) => !existingIds.has(visitation.id)
        );

        const updatedVisitations =
          visitationPage === 1
            ? newVisitations
            : [...visitations, ...filteredNewVisitations];

        return updatedVisitations;
      }
    } catch (error) {
      if (signal.aborted) return rejectWithValue(BLANK);
      if (axios.isAxiosError(error)) {
        const data = error.response?.data as any;
        const status = data?.statusCode ?? error.response?.status;
        const message =
          data?.message ||
          (error instanceof Error ? error.message : String(error));

        dispatch(setToastText(message));
        dispatch(setToastBackgroundColor(DESTRUCTIVE.DEFAULT));
        dispatch(setIsToastShown(true));

        return rejectWithValue(message);
      }

      if (error instanceof Error) {
        dispatch(setToastText(error.message));
        dispatch(setToastBackgroundColor(DESTRUCTIVE.DEFAULT));
        dispatch(setIsToastShown(true));
        return rejectWithValue(error.message);
      }

      return rejectWithValue(
        '심방 목록을 불러오는 중 알 수 없는 오류가 발생했습니다.'
      );
    }
  }
);

const VisitationFilterSlice = createSlice({
  name: 'visitationFilter',
  initialState,
  reducers: {
    setVisitations: (state, action: PayloadAction<Visitation[]>) => {
      state.visitations = action.payload;
    },
    setVisitationFilter: (state, action: PayloadAction<VISITATION_FILTER>) => {
      state.visitationFilter = action.payload;
      savePersistedState(state);
    },
    setVisitationOrderBy(state, action: PayloadAction<VISITATION>) {
      state.visitationOrderBy = action.payload;
      savePersistedState(state);
    },
    setVisitationOrderDirection(state, action: PayloadAction<ORDER_DIRECTION>) {
      state.visitationOrderDirection = action.payload;
      savePersistedState(state);
    },
    setVisitationTableHeaderItemList(
      state,
      action: PayloadAction<VISITATION_TABLE_HEADER_ITEM[]>
    ) {
      state.visitationTableHeaderItemList = action.payload;
      savePersistedState(state);
    },
    setVisitationPage: (state, action: PayloadAction<number>) => {
      state.visitationPage = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVisitations.pending, (state, action) => {
        state.requestId = action.meta.requestId;
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVisitations.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.requestId = undefined;
        state.loading = false;
        const previousCount =
          state.visitationPage === 1 ? 0 : state.visitations.length;
        state.hasMore =
          action.meta.arg.headerType !== HEADER_BAR.REPORTED &&
          action.payload.length - previousCount >= 30;
        state.visitations = action.payload;
      })
      .addCase(fetchVisitations.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.requestId = undefined;
        state.loading = false;
        if (!action.meta.aborted)
          state.error = String(action.payload || action.error.message || '');
      });
  },
});

export const {
  setVisitations,
  setVisitationFilter,
  setVisitationOrderBy,
  setVisitationOrderDirection,
  setVisitationTableHeaderItemList,
  setVisitationPage,
} = VisitationFilterSlice.actions;
export default VisitationFilterSlice.reducer;
