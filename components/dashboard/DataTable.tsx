"use client";

import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { ReactNode } from "react";

interface Column<T> {
  key: keyof T | string;
  label: string;
  render?: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  emptyMessage?: string;
}

export default function DataTable<T extends { _id?: string; id?: string }>({
  columns,
  rows,
  emptyMessage,
}: DataTableProps<T>) {
  return (
    <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
      <Table>
        <TableHead>
          <TableRow>
            {columns.map((column) => (
              <TableCell key={String(column.key)}>
                <Typography variant="subtitle2" fontWeight={700} color="text.secondary">
                  {column.label}
                </Typography>
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length}>
                <Typography variant="body2" color="text.secondary" textAlign="center" py={4}>
                  {emptyMessage || "No records available"}
                </Typography>
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row) => {
              const record = row as Record<string, unknown>;
              const rowKey =
                typeof row._id === "string"
                  ? row._id
                  : typeof record.id === "string"
                    ? (record.id as string)
                    : JSON.stringify(row);

              return (
                <TableRow key={rowKey}>
                  {columns.map((column) => {
                    const key = column.key;
                    let cellValue: ReactNode;

                    if (column.render) {
                      cellValue = column.render(row);
                    } else if (typeof key === "string") {
                      cellValue = (row as Record<string, unknown>)[key] as ReactNode;
                    } else {
                      cellValue = row[key as keyof T] as ReactNode;
                    }

                    return <TableCell key={String(column.key)}>{cellValue}</TableCell>;
                  })}
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
