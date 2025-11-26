import React, { useEffect, useMemo, useState } from 'react'
import {
    ColumnDef,
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    Row,
    SortingState,
    useReactTable
} from '@tanstack/react-table'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from './ShadcnTable'

export type FetchParams = {
    pageIndex: number
    pageSize: number
    sorting?: SortingState
    filters?: Record<string, any>
}

export type FetchResult<T> = {
    data: T[]
    total: number
}

export interface ReusableDataTableProps<T extends object = object> {
    columns: ColumnDef<T, any>[]
    // If `fetchData` is provided, table will operate in server-side mode
    fetchData?: (params: FetchParams) => Promise<FetchResult<T>>
    // If `data` provided and no fetchData -> client-side mode
    data?: T[]
    initialPageSize?: number
    pageSizeOptions?: number[]
    className?: string
    // Optional render for empty state
    renderEmpty?: React.ReactNode
}

function defaultPageSizeOptions() {
    return [10, 20, 50]
}

export function ReusableDataTable<T extends object = object>({
    columns,
    fetchData,
    data = [],
    initialPageSize = 10,
    pageSizeOptions = defaultPageSizeOptions(),
    className,
    renderEmpty
}: ReusableDataTableProps<T>) {
    const [tableData, setTableData] = useState<T[]>(data)
    const [total, setTotal] = useState<number>(data?.length ?? 0)
    const [loading, setLoading] = useState(false)

    const [pageIndex, setPageIndex] = useState(0)
    const [pageSize, setPageSize] = useState(initialPageSize)
    const [sorting, setSorting] = useState<SortingState>([])
    const [columnFilters, setColumnFilters] = useState<Record<string, any>>({})

    // When client-side data prop changes, update local state
    useEffect(() => {
        if (!fetchData) {
            setTableData(data || [])
            setTotal(data?.length ?? 0)
        }
    }, [data, fetchData])

    // Fetch server-side when fetchData is provided and any dependency changes
    useEffect(() => {
        let mounted = true
        if (!fetchData) return
        setLoading(true)
        const params: FetchParams = {
            pageIndex,
            pageSize,
            sorting,
            filters: columnFilters
        }
        fetchData(params)
            .then((res) => {
                if (!mounted) return
                setTableData(res.data || [])
                setTotal(res.total ?? res.data.length ?? 0)
            })
            .catch((err) => {
                // swallow or add logger
                console.error('ReusableDataTable fetchData error', err)
                if (!mounted) return
                setTableData([])
                setTotal(0)
            })
            .finally(() => mounted && setLoading(false))
        return () => {
            mounted = false
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fetchData, pageIndex, pageSize, JSON.stringify(sorting), JSON.stringify(columnFilters)])

    const table = useReactTable({
        data: tableData,
        columns: columns as ColumnDef<T, any>[],
        state: {
            sorting,
            pagination: { pageIndex, pageSize }
        },
        onSortingChange: setSorting,
        onPaginationChange: (updater) => {
            // react-table may provide either value or updater fn
            if (typeof updater === 'function') {
                const next = updater({ pageIndex, pageSize })
                setPageIndex(next.pageIndex)
                setPageSize(next.pageSize)
            } else {
                setPageIndex(updater.pageIndex)
                setPageSize(updater.pageSize)
            }
        },
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        manualPagination: !!fetchData,
        manualSorting: !!fetchData,
        debugTable: false
    })

    const header = table.getHeaderGroups()
    const rows = table.getRowModel().rows

    return (
        <div className={className}>
            <div style={{ marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>{/* toolbar slot if needed */}</div>
                <div style={{ fontSize: 12, color: '#6b7280' }}>{loading ? 'Loading...' : `Total: ${total}`}</div>
            </div>

            <Table style={{ overflowX: 'auto' }}>
                <TableHeader>
                    {header.map((headerGroup) => (
                        <TableRow key={headerGroup.id}>
                            {headerGroup.headers.map((header) => (
                                <TableHead
                                    key={header.id}
                                    style={{
                                        textAlign: 'left',
                                        padding: '8px 12px',
                                        borderBottom: '1px solid #e5e7eb',
                                        cursor: header.column.getCanSort() ? 'pointer' : 'default'
                                    }}
                                    onClick={() => header.column.getToggleSortingHandler?.()}
                                >
                                    {flexRender(header.column.columnDef.header, header.getContext())}
                                    <span style={{ marginLeft: 8 }}>
                                        {header.column.getIsSorted() === 'asc' ? '▲' : header.column.getIsSorted() === 'desc' ? '▼' : ''}
                                    </span>
                                </TableHead>
                            ))}
                        </TableRow>
                    ))}
                </TableHeader>

                <TableBody>
                    {rows.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={columns.length} style={{ padding: 20, textAlign: 'center' }}>
                                {renderEmpty ?? (loading ? 'Loading...' : 'No data')}
                            </TableCell>
                        </TableRow>
                    ) : (
                        rows.map((row: Row<T>) => (
                            <TableRow key={row.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                                {row.getVisibleCells().map((cell) => (
                                    <TableCell key={cell.id} style={{ padding: '8px 12px', verticalAlign: 'middle' }}>
                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <button
                        onClick={() => table.previousPage()}
                        disabled={!table.getCanPreviousPage()}
                        style={{ padding: '6px 10px' }}
                    >
                        Prev
                    </button>
                    <button
                        onClick={() => table.nextPage()}
                        disabled={!table.getCanNextPage()}
                        style={{ padding: '6px 10px' }}
                    >
                        Next
                    </button>
                    <span style={{ marginLeft: 8 }}>
                        Page <strong>{table.getState().pagination.pageIndex + 1}</strong> of {table.getPageCount()}
                    </span>
                </div>

                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <label style={{ fontSize: 13, color: '#374151' }}>Rows per page:</label>
                    <select
                        value={table.getState().pagination.pageSize}
                        onChange={(e) => table.setPageSize(Number(e.target.value))}
                        style={{ padding: 6 }}
                    >
                        {pageSizeOptions.map((opt) => (
                            <option key={opt} value={opt}>
                                {opt}
                            </option>
                        ))}
                    </select>
                </div>
            </div>
        </div>
    )
}

export default ReusableDataTable
