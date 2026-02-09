"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ArrowUp, ArrowDown, Minus } from "lucide-react"

type TableData = {
  title?: string
  description?: string
  columns: string[]
  rows: Array<{
    [key: string]: string | number | null
  }>
  highlightColumn?: string // Column to apply color highlighting (e.g., for % changes)
}

type DataTableProps = {
  data: TableData
}

export function DataTable({ data }: DataTableProps) {
  const { title = "Data Analysis", description, columns, rows, highlightColumn } = data

  const formatValue = (value: string | number | null, columnName: string) => {
    if (value === null || value === undefined) return "—"

    // Format numbers with appropriate decimals
    if (typeof value === "number") {
      if (columnName.toLowerCase().includes("percent") || columnName.toLowerCase().includes("%")) {
        return `${value.toFixed(2)}%`
      }
      if (columnName.toLowerCase().includes("price") || columnName.toLowerCase().includes("value")) {
        return `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      }
      return value.toLocaleString()
    }

    return value
  }

  const getCellClass = (value: string | number | null, columnName: string) => {
    if (highlightColumn && columnName === highlightColumn && typeof value === "number") {
      if (value > 0) return "text-chart-2 font-medium"
      if (value < 0) return "text-destructive font-medium"
    }
    return ""
  }

  const getIndicatorIcon = (value: string | number | null, columnName: string) => {
    if (highlightColumn && columnName === highlightColumn && typeof value === "number") {
      if (value > 0) return <ArrowUp className="h-3 w-3 inline mr-1" />
      if (value < 0) return <ArrowDown className="h-3 w-3 inline mr-1" />
      return <Minus className="h-3 w-3 inline mr-1" />
    }
    return null
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <div className="relative w-full overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((column) => (
                  <TableHead key={column} className="font-semibold">
                    {column}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row, idx) => (
                <TableRow key={idx}>
                  {columns.map((column) => (
                    <TableCell key={column} className={getCellClass(row[column], column)}>
                      {getIndicatorIcon(row[column], column)}
                      {formatValue(row[column], column)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
