import React from 'react'

// Lightweight local implementation that mirrors shadcn/ui Table primitives
// This allows swapping to real `shadcn/ui` components later with minimal changes.

export const Table: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, ...props }) => (
    <div {...props} style={{ width: '100%', overflowX: 'auto', ...(props.style || {}) }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>{children}</table>
    </div>
)

export const TableHeader: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({ children, ...props }) => (
    <thead {...props}>{children}</thead>
)

export const TableBody: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({ children, ...props }) => (
    <tbody {...props}>{children}</tbody>
)

export const TableRow: React.FC<React.HTMLAttributes<HTMLTableRowElement>> = ({ children, ...props }) => (
    <tr {...props}>{children}</tr>
)

export const TableHead: React.FC<React.ThHTMLAttributes<HTMLTableCellElement>> = ({ children, ...props }) => (
    <th {...props}>{children}</th>
)

export const TableCell: React.FC<React.TdHTMLAttributes<HTMLTableCellElement>> = ({ children, ...props }) => (
    <td {...props}>{children}</td>
)

export default {
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableHead,
    TableCell
}
