import { useMemo, useCallback } from "react";
import { Table as BTable, Container, Row } from 'react-bootstrap';
import { type CellProps, useTable } from 'react-table';
import type { Column } from 'react-table';
import { useKeycloak } from '@react-keycloak/web';
import { useSearchParams } from 'react-router-dom';

import config from "../../../../../service/config";
import Util from "../../../../../Util";
import PaginationFooter from "../../../../common/PaginationFooter";
import TableNoData from "../../../../common/TableNoData";
import LoadingView from "../../../../common/LoadingView";
import ErrorView from "../../../../common/ErrorView";
import NoDataView from "../../../../common/NoDataView";
import SingleDataType from "../../../../../model/SingleDataType";
import { useGetHistoryPageQuery } from "../../../../../service/api/history-api";


interface TableComponentProps<TData extends object> {

  columns: Array<Column<TData>>;
  data: Array<TData>;
}

function TableComponent({ columns, data }: TableComponentProps<any>): JSX.Element {
  // Use the state and functions returned from useTable to build your UI
  const { getTableProps, headerGroups, rows, prepareRow } = useTable({
    columns,
    data,
  }
  );

  // Render the UI for your table
  return (
    <BTable striped bordered hover size="sm" {...getTableProps()}>
      <thead>
        {headerGroups.map(headerGroup => {
          const { key, ...restHeaderGroupProps } = headerGroup.getHeaderGroupProps();
          return <tr key={key} {...restHeaderGroupProps}>
            {headerGroup.headers.map(column => {
              const { key, ...restHeaderProps } = column.getHeaderProps();
              return <th key={key} {...restHeaderProps}>
                {column.render('Header')}
              </th>;
            }
            )}
          </tr>
        }
        )}
      </thead>
      <tbody>
        {
          (rows.length > 0 && rows.map((row) => {
            prepareRow(row);
            const { key, ...restRowProps } = row.getRowProps();
            return (
              <tr key={`tr-${Math.random().toString(16).slice(2)}`} {...restRowProps}>
                {row.cells.map(cell => {
                  const { key, ...restCellProps } = cell.getCellProps();
                  return (
                    <td key={`tr-${Math.random().toString(16).slice(2)}`} {...restCellProps}>
                      {cell.render('Cell')}
                    </td>
                  )
                })}
              </tr>
            )
          })
          ) || <TableNoData colSpan={columns.length} message="No history data available"></TableNoData>
        }
      </tbody>
    </BTable>
  )
}

interface HistoryViewProps {
  keycloakReady: boolean;
  singleDataId: string;
  singleDataType: SingleDataType;
}


function HistoryView({ keycloakReady, singleDataId, singleDataType }: HistoryViewProps) {
  let { keycloak } = useKeycloak();
  const [searchParams, setSearchParams] = useSearchParams("");


  const updSearchParams = useCallback((params: Object) => Util.updSearchParams(params, searchParams, setSearchParams),
    [searchParams, setSearchParams]);
  const skip = searchParams.get("skip") ? Number(searchParams.get("skip")) : 0;
  const limit = searchParams.get("limit") ? Number(searchParams.get("limit")) : config.defaultLimitTraces;
  const onSkipChange = useCallback((skip: number) => {
    updSearchParams({ skip: skip === 0 ? null : skip });
  }, [skip, limit, updSearchParams, searchParams, setSearchParams]);


  const { data, error, isError, isLoading, isFetching } = useGetHistoryPageQuery({
    token: keycloak.token, singleDataId, singleDataType,
    qParams: {
      skip, limit
    }
  },
    {
      skip: !keycloakReady || !keycloak.authenticated
    });

  const columns: Column<any>[] = useMemo(
    () => [
      {
        Header: 'ID',
        accessor: 'id' as const
      },
      {
        Header: 'Creation Time',
        accessor: "",
        Cell: (propsC: CellProps<any>) => (
          new Intl.DateTimeFormat('en-GB', { dateStyle: 'short', timeStyle: 'long' })
            .format(Date.parse(propsC.row.original["creationTime"]))
        )
      },
      {
        Header: 'User',
        accessor: 'userUid' as const
      },
      {
        Header: 'Action',
        accessor: 'action' as const
      },
      {
        Header: 'Details',
        accessor: 'details' as const
      }
    ], []);
  if (isLoading || isFetching) {
    return <LoadingView what={`${Util.singleDataClassName(singleDataType)} history`} />;
  } else {
    if (isError) {
      return <ErrorView message={error?.title + ": " + error?.text} />
    } else {
      if (data) {
        return (
          <Container fluid>
            <Row>
              <TableComponent columns={columns} data={data.list} />
              <div className="d-flex flex-row justify-content-center w-100" >
                <PaginationFooter skip={skip} limit={limit} total={data.total} onSkipChange={onSkipChange} />
              </div>
            </Row>
          </Container>
        );
      } else {
        return <NoDataView />;
      }
    }
  }

}

export default HistoryView;
