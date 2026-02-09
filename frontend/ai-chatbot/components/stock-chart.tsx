"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import {
  Line,
  LineChart,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Area,
  AreaChart,
  Bar,
  BarChart,
  ComposedChart,
  Legend,
  PieChart,
  Pie,
  Cell,
  RadialBarChart,
  RadialBar,
} from "recharts"

type ChartData = {
  title?: string
  description?: string
  chartType?: "line" | "area" | "bar" | "candlestick" | "composed" | "pie" | "radial"
  data: Array<{
    [key: string]: string | number
  }>
  xAxisKey: string
  yAxisKeys: string[]
  colors?: string[]
}

type StockChartProps = {
  data: ChartData
}

const CHART_COLORS = [
  "hsl(217, 91%, 60%)", // Blue
  "hsl(142, 76%, 36%)", // Green
  "hsl(38, 92%, 50%)", // Orange
  "hsl(280, 65%, 60%)", // Purple
  "hsl(10, 79%, 58%)", // Red/Coral
]

export function StockChart({ data }: StockChartProps) {
  const { title = "Stock Analysis", description, chartType = "line", data: chartData, xAxisKey, yAxisKeys } = data

  const chartConfig = yAxisKeys.reduce(
    (acc, key, idx) => {
      acc[key] = {
        label: key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, " "),
        color: CHART_COLORS[idx % CHART_COLORS.length],
      }
      return acc
    },
    {} as Record<string, { label: string; color: string }>,
  )

  const formatLegendValue = (value: string) => {
    if (!value || typeof value !== "string") return ""
    return chartConfig[value]?.label || value.charAt(0).toUpperCase() + value.slice(1).replace(/_/g, " ")
  }

  const renderChart = () => {
    switch (chartType) {
      case "area":
        return (
          <AreaChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey={xAxisKey} className="text-xs" />
            <YAxis className="text-xs" />
            <ChartTooltip content={<ChartTooltipContent />} />
            {yAxisKeys.map((key) => (
              <Area
                key={key}
                type="monotone"
                dataKey={key}
                stroke={chartConfig[key].color}
                fill={chartConfig[key].color}
                fillOpacity={0.2}
                strokeWidth={2}
              />
            ))}
          </AreaChart>
        )

      case "bar":
        return (
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey={xAxisKey} className="text-xs" />
            <YAxis className="text-xs" />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Legend formatter={formatLegendValue} />
            {yAxisKeys.map((key) => (
              <Bar key={key} dataKey={key} fill={chartConfig[key].color} radius={[4, 4, 0, 0]} />
            ))}
          </BarChart>
        )

      case "composed":
        return (
          <ComposedChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey={xAxisKey} className="text-xs" />
            <YAxis className="text-xs" />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Legend formatter={formatLegendValue} />
            {yAxisKeys.map((key, idx) =>
              idx === 0 ? (
                <Area
                  key={key}
                  type="monotone"
                  dataKey={key}
                  stroke={chartConfig[key].color}
                  fill={chartConfig[key].color}
                  fillOpacity={0.2}
                />
              ) : (
                <Line key={key} type="monotone" dataKey={key} stroke={chartConfig[key].color} strokeWidth={2} />
              ),
            )}
          </ComposedChart>
        )

      case "pie":
        return (
          <PieChart>
            <Pie
              data={chartData}
              dataKey={yAxisKeys[0]}
              nameKey={xAxisKey}
              cx="50%"
              cy="50%"
              outerRadius={100}
              label={(entry) => entry[xAxisKey]}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
              ))}
            </Pie>
            <ChartTooltip content={<ChartTooltipContent />} />
            <Legend formatter={formatLegendValue} />
          </PieChart>
        )

      case "radial":
        return (
          <RadialBarChart data={chartData} innerRadius="10%" outerRadius="90%">
            <RadialBar dataKey={yAxisKeys[0]} label={{ position: "insideStart", fill: "#fff" }}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
              ))}
            </RadialBar>
            <ChartTooltip content={<ChartTooltipContent />} />
            <Legend formatter={formatLegendValue} />
          </RadialBarChart>
        )

      default: // line
        return (
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey={xAxisKey} className="text-xs" />
            <YAxis className="text-xs" />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Legend formatter={formatLegendValue} />
            {yAxisKeys.map((key) => (
              <Line key={key} type="monotone" dataKey={key} stroke={chartConfig[key].color} strokeWidth={2} />
            ))}
          </LineChart>
        )
    }
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            {renderChart()}
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
