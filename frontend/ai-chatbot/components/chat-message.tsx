
import type { Message } from "@/app/components/chat/chat-interface"
import { Card } from "@/components/ui/card"
import { StockChart } from "@/components/stock-chart"
import { DataTable } from "@/components/data-table"
import { NewsCard } from "@/components/news-card"
import { User } from "lucide-react"
import { createSampleChartResponse, createSampleTableResponse, createSampleNewsResponse } from "@/lib/fastapi-adapter"
import Image from 'next/image';
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

type ChatMessageProps = {
  message: Message
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user"

  return (
    <div className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (

        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-zinc-900 border border-white/10 overflow-hidden">
          <Image
            src="/assets/favicon.ico"
            alt="Zero Shot Logo"
            fill
            className="object-cover" /* Changed to cover to fill the circle nicely */
            priority
          />
        </div>
      )}

      <div className={`flex max-w-[80%] flex-col gap-2 ${isUser ? "items-end" : "items-start"}`}>
        <Card className={`px-4 py-3 ${isUser ? "bg-primary text-primary-foreground" : "bg-[#282a2c] text-white"}`}>
          <ReactMarkdown 
              remarkPlugins={[remarkGfm]}
              components={{
                // Custom styling for tables to make them look good in your UI
                table: ({node, ...props}) => (
                  <div className="overflow-x-auto my-2 border rounded-md border-white/10">
                    <table className="min-w-full divide-y divide-white/10" {...props} />
                  </div>
                ),
                th: ({node, ...props}) => (
                  <th className="px-3 py-2 bg-white/5 text-left font-semibold" {...props} />
                ),
                td: ({node, ...props}) => (
                  <td className="px-3 py-2 border-t border-white/5" {...props} />
                ),
              }}
            >
              {message.content}
            </ReactMarkdown>
        </Card>

        {/* Render data visualizations */}
        {message.data && message.data.type !== "text" && (
          <div className="w-full">
            {message.data.type === "chart" && message.data.payload && <StockChart data={message.data.payload} />}
            {message.data.type === "table" && message.data.payload && <DataTable data={message.data.payload} />}
            {message.data.type === "news" && message.data.payload && (
              <div className="space-y-2">
                {message.data.payload.map((news: any, idx: number) => (
                  <NewsCard key={idx} news={news} />
                ))}
              </div>
            )}
            {message.data.type === "graphs" && message.data.payload && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {message.data.payload.map((graphData: any, idx: number) => (
                  <StockChart key={idx} data={graphData} />
                ))}
              </div>
            )}
            {message.data.type === "multi" && message.data.payload && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {message.data.payload.map((chartType: string, idx: number) => {
                  if (chartType === "chart") {
                    const chartData = createSampleChartResponse()
                    if (chartData.data?.type === "chart" && chartData.data.payload) {
                      return <StockChart key={idx} data={chartData.data.payload} />
                    }
                  }
                  if (chartType === "table") {
                    const tableData = createSampleTableResponse()
                    if (tableData.data?.type === "table" && tableData.data.payload) {
                      return <DataTable key={idx} data={tableData.data.payload} />
                    }
                  }
                  if (chartType === "news") {
                    const newsData = createSampleNewsResponse()
                    if (newsData.data?.type === "news" && newsData.data.payload && Array.isArray(newsData.data.payload)) {
                      return (
                        <div key={idx} className="space-y-2">
                          {newsData.data.payload.slice(0, 3).map((news: any, newsIdx: number) => (
                            <NewsCard key={newsIdx} news={news} />
                          ))}
                        </div>
                      )
                    }
                  }
                  return null
                })}
              </div>
            )}
          </div>
        )}

        <span className="text-xs text-muted-foreground">
          {(() => {
            try {
              const d = new Date(message.timestamp)
              return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false })
            } catch (e) {
              return ''
            }
          })()}
        </span>
      </div>

      {isUser && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary">
          <User className="h-5 w-5 text-secondary-foreground" />
        </div>
      )}
    </div>
  )
}