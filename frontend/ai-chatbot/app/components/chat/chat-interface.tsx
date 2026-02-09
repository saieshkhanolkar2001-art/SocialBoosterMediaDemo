"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Send } from "lucide-react"
import { ChatMessage } from "@/components/chat-message"
import {
  createSampleChartResponse,
  createSampleTableResponse,
  createSampleNewsResponse,
  createSamplePieChartResponse,
  createSampleRadialChartResponse,
} from "@/lib/fastapi-adapter"

export type Message = {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
  data?: {
    type: "chart" | "table" | "news" | "text" | "pie" | "radial" | "multi" | "graphs"
    payload?: any
  }
}

interface ChatInterfaceProps {
  chatId: string;
}

export function ChatInterface({ chatId }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content:
        "Hello! I'm your AI financial analyst assistant for comprehensive stock analysis. I can help you with:\n\n• Technical Analysis - Price charts, indicators, and trading signals\n• Fundamental Analysis - Financial metrics, ratios, and valuations\n• Market News - Latest articles and sentiment analysis\n• Portfolio Allocation - Sector allocation charts\n• Asset Performance - Performance comparison charts\n\nTry these example queries to see how I work:",
      timestamp: new Date(),
      data: { type: "text" },
    },
  ])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const isDemoMode = false

  const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000').replace(/\/$/, '')
  const FastApiUrl =
    process.env.NEXT_PUBLIC_CHAT_ASK_ENDPOINT ||
    `${apiBase}/api/v1/chat/ask`;

  const suggestedPrompts = [
    "Show me technical analysis for AAPL",
    "Display fundamental metrics for TSLA",
    "Get latest news for NVDA",
    "Show me a candlestick chart with volume",
    "Compare performance across multiple stocks",
    "Show portfolio sector allocation pie chart",
    "Display revenue growth bar chart",
    "Show price chart with moving averages",
    "Compare P/E ratios across tech companies",
    "Show me technical and fundamental analysis together",
    "Display news and price chart side by side",
    "Show multi-chart dashboard for MSFT",
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
      data: { type: "text" },
    }

    setMessages((prev) => [...prev, userMessage])
    const currentInput = input
    setInput("")
    setIsLoading(true)

    try {
      if (isDemoMode) {
        await new Promise((resolve) => setTimeout(resolve, 1200))

        let demoResponse
        const lowerInput = currentInput.toLowerCase()

        if (
          lowerInput.includes("dashboard") ||
          lowerInput.includes("together") ||
          lowerInput.includes("side by side")
        ) {
          // Multi-chart response
          demoResponse = {
            message:
              "Here's a comprehensive dashboard showing technical analysis, fundamental metrics, and recent news. This gives you a complete picture of the stock's current state and market sentiment.",
            data: { type: "multi", payload: ["chart", "table", "news"] },
          }
        } else if (
          lowerInput.includes("portfolio") ||
          lowerInput.includes("allocation") ||
          lowerInput.includes("sector")
        ) {
          demoResponse = createSamplePieChartResponse()
        } else if (
          lowerInput.includes("performance") ||
          lowerInput.includes("compare") ||
          lowerInput.includes("ytd") ||
          lowerInput.includes("multiple stocks")
        ) {
          demoResponse = createSampleRadialChartResponse()
        } else if (
          lowerInput.includes("chart") ||
          lowerInput.includes("technical") ||
          lowerInput.includes("price") ||
          lowerInput.includes("trend") ||
          lowerInput.includes("candlestick") ||
          lowerInput.includes("moving average")
        ) {
          demoResponse = createSampleChartResponse()
        } else if (
          lowerInput.includes("table") ||
          lowerInput.includes("fundamental") ||
          lowerInput.includes("metric") ||
          lowerInput.includes("ratio") ||
          lowerInput.includes("financial") ||
          lowerInput.includes("revenue") ||
          lowerInput.includes("p/e")
        ) {
          demoResponse = createSampleTableResponse()
        } else if (lowerInput.includes("news") || lowerInput.includes("article") || lowerInput.includes("sentiment")) {
          demoResponse = createSampleNewsResponse()
        } else {
          demoResponse = {
            message:
              "I understand you're asking about stock analysis. In production mode, your FastAPI backend agents will process this query and return:\n\n• Technical charts with indicators\n• Fundamental analysis tables\n• News articles with sentiment\n• Portfolio allocation charts\n• Performance comparisons\n• Multi-chart dashboards\n\nTry the suggested prompts below to see different visualizations.",
            data: { type: "text" },
          }
        }

        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: demoResponse.message,
          timestamp: new Date(),
          // Cast the data to 'any' then to your data interface, 
          // or simply assert the object shape
          data: (demoResponse.data || { type: "text" }) as Message['data'],
        };

        setMessages((prev) => [...prev, assistantMessage])
      } else {

        const response = await fetch(`${FastApiUrl}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
           body: JSON.stringify({question:currentInput, chat_id:chatId}),
        })

        const data = await response.json()

        // Handle graphs array from backend
        let messageData = data.data || { type: "text" }
        
        if (data.graphs && Array.isArray(data.graphs) && data.graphs.length > 0) {
          // Helper function to convert backend graph format to frontend format
          const convertGraph = (graph: any) => {
            if (graph.type === "pie") {
              // Pie chart conversion
              return {
                title: graph.title || "Pie Chart",
                description: graph.description,
                chartType: "pie",
                data: graph.labels.map((label: string, idx: number) => ({
                  name: label,
                  value: graph.values[idx],
                })),
                xAxisKey: "name",
                yAxisKeys: ["value"],
              }
            } else {
              // Line/Bar chart conversion
              return {
                title: graph.title || "Chart",
                description: graph.description,
                chartType: graph.type || "bar",
                data: graph.xValues.map((x: string, idx: number) => ({
                  [graph.xLabel || "x"]: x,
                  [graph.yLabel || "value"]: graph.yValues[idx],
                })),
                xAxisKey: graph.xLabel || "x",
                yAxisKeys: [graph.yLabel || "value"],
              }
            }
          }

          // Convert backend graphs format to frontend format
          if (data.graphs.length === 1) {
            messageData = {
              type: "chart",
              payload: convertGraph(data.graphs[0]),
            }
          } else {
            // Multiple graphs - create multi-chart layout
            messageData = {
              type: "graphs",
              payload: data.graphs.map(convertGraph),
            }
          }
        }

        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: data.answer || data.message,
          timestamp: new Date(),
          data: messageData,
        }

        setMessages((prev) => [...prev, assistantMessage])
      }
    } catch (error) {
      console.error("Error:", error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Sorry, I encountered an error. Please try again.",
        timestamp: new Date(),
        data: { type: "text" },
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleQuickPrompt = (prompt: string) => {
    setInput(prompt)
  }

  return (
    <div className="flex flex-col h-full justify-between relative mx-10">
      {/* Header */}
      {/* <header className="border-b border-border bg-card bg-white/20 backdrop-blur-md border border-white/20">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <TrendingUp className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-card-foreground text-white">Asset Analysis AI</h1>
              <p className="text-sm text-muted-foreground">Technical & Fundamental Analysis</p>
            </div>
          </div>
          {isDemoMode && (
            <div className="flex items-center gap-2 rounded-md bg-secondary px-3 py-1.5">
              <Sparkles className="h-4 w-4 text-secondary-foreground" />
              <span className="text-sm font-medium text-secondary-foreground">Demo Mode</span>
            </div>
          )}
        </div>
      </header> */}

      {/* Chat Messages */}
      <ScrollArea className="flex-1 px-4 py-6 h-80 ml-20">
        <div className="max-w-4xl space-y-6 w-full">
          {messages.map((message) => (
            <ChatMessage key={message.id} message={message} />
          ))}

          {!isLoading && (
            <div className="space-y-3 mb-5">
              <p className="text-sm text-muted-foreground">
                {messages.length === 1 ? "Try these examples:" : "More suggestions:"}
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {suggestedPrompts.map((prompt, idx) => (
                  <Button
                    key={idx}
                    variant="outline"
                    className="
                          h-auto 
                          px-2 py-1
                          text-xs 
                          justify-start 
                          whitespace-normal 
                          text-left 
                          bg-transparent
                          bg-white/[0.03] 
                          backdrop-blur-sm
                          text-white/60 
                          border-white/10 
                          hover:bg-white/[0.08] 
                          hover:text-white 
                          hover:border-white/20
                          transition-all duration-200
                        "
                    onClick={() => handleQuickPrompt(prompt)}
                  >
                    {prompt}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {isLoading && (
            <div className="flex items-center gap-2 text-muted-foreground w-10">
              <div className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]" />
              <div className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]" />
              <div className="h-2 w-2 animate-bounce rounded-full bg-primary" />
              <span className="ml-2 text-sm">Analyzing...</span>
            </div>
          )}
        </div>
      </ScrollArea>


     <div className="relative w-full border-t border-white/10 bg-white/[0.03] backdrop-blur-xl px-4 md:px-10 py-3">
  <form onSubmit={handleSubmit} className="mx-auto max-w-4xl">
    <div className="relative flex items-center group">
      

      <Input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Ask FinSight AI about market trends..."
        className="h-14 w-full bg-white/[0.05] border-green/30 text-white placeholder:text-zinc-500 rounded-2xl focus-visible:ring-primary/50 focus-visible:border-primary/50 transition-all duration-200"
        disabled={isLoading}
      />


      <div className="relative">
        <Button 
          type="submit" 
          disabled={isLoading || !input.trim()}
          size="icon"
          className="h-10 w-10 rounded-xl bg-primary hover:bg-primary/90 transition-transform active:scale-95"
        >
          <Send className="h-4 w-4" />
          <span className="sr-only">Send message</span>
        </Button>
      </div>

    </div>
    
    {/* Subtle branding/disclaimer */}
    <p className="text-[10px] text-center text-zinc-500 mt-2 tracking-wide uppercase">
      Powered by Zero Shot
    </p>
  </form>
</div>
    </div>
  )
}