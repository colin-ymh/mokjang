import styled from 'styled-components';
import React from 'react';
import WorshipTable, {
  WorshipTableProps,
} from '../../../molecules/worship/worship-table';
import { WHITE } from '@mokjang/constants';

const WorshipListContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  overflow-y: auto;
  background-color: ${WHITE};
`;

type WorshipListViewProps = {
  list: WorshipTableProps;
};

const WorshipListView = (props: WorshipListViewProps) => {
  return (
    <WorshipListContainer>
      <WorshipTable {...props.list} />
    </WorshipListContainer>
  );
};

export default WorshipListView;
