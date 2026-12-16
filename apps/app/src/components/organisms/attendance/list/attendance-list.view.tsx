import styled from 'styled-components';
import React from 'react';
import AttendanceTable, {
  AttendanceTableProps,
} from '../../../molecules/attendance/list/attendance-table';
import AttendanceRow from '../../../molecules/attendance/list/attendance-row';
import { GRAY, MEDIA_MAX_WIDTH, WHITE } from '@mokjang/constants';

const AttendanceListContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  min-width: 0;
  box-sizing: border-box;
  overflow-y: auto;
  background-color: ${WHITE};
  padding: 20px;
`;

const ListContent = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 20px;
`;

const TableContainer = styled.div`
  display: flex;
  border: 1px solid ${GRAY.LIGHT};
  border-radius: 10px;
  overflow: hidden;
  @media (max-width: ${MEDIA_MAX_WIDTH.TABLET}) {
    display: block;
    border: 0;
    border-radius: 0;
  }
`;

type AttendanceListViewProps = {
  list: AttendanceTableProps;
  information: {};
};

const AttendanceListView = (props: AttendanceListViewProps) => {
  return (
    <AttendanceListContainer>
      <ListContent>
        <AttendanceRow {...props.list} />
        <TableContainer>
          <AttendanceTable {...props.list} />
        </TableContainer>
      </ListContent>
    </AttendanceListContainer>
  );
};

export default AttendanceListView;
