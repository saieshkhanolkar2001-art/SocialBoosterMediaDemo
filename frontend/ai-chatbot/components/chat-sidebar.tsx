"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Menu, MessageSquare, PenSquare, ChevronLeft, ChevronRight } from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils" // Shadcn utility for cleaner class merging

type ChatSession = {
  id: string
  title: string
}

export function ChatSidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [width, setWidth] = useState(300)
  const [isResizing, setIsResizing] = useState(false)
  
  const chatSessions: ChatSession[] = [
    { id: "1", title: "AAPL Stock Analysis" },
    { id: "2", title: "Tech Sector Overview" },
    { id: "3", title: "Portfolio Review" },
  ]

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    setIsResizing(true)
  }

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing || isCollapsed) return
      if (e.clientX >= 160 && e.clientX <= 450) {
        setWidth(e.clientX)
      }
    }
    const handleMouseUp = () => setIsResizing(false)

    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)
    }
    return () => {
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
    }
  }, [isResizing, isCollapsed])

  return (
    <aside
      style={{ width: isCollapsed ? "60px" : `${width}px` }}
      className={cn(
        "relative h-screen bg-zinc-950 border-r border-zinc-800 flex flex-col transition-[width] duration-300 ease-in-out group",
        isResizing ? "transition-none" : "" // Disable transition while dragging
      )}
    >
      {/* Header Area */}
      <div className="p-3 flex items-center justify-between overflow-hidden h-14">
        {!isCollapsed && (
          <span className="font-semibold text-white px-2 truncate">History</span>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-zinc-400 hover:text-white shrink-0"
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </Button>
      </div>

      {/* New Chat Button */}
      <div className="px-3 py-2">
        <Link href="/">
          <Button 
            variant="secondary" 
            className={cn(
              "w-full justify-start bg-zinc-800 hover:bg-zinc-700 text-white transition-all",
              isCollapsed ? "px-0 justify-center" : "px-4"
            )}
          >
            <PenSquare className={cn("h-4 w-4", !isCollapsed && "mr-2")} />
            {!isCollapsed && <span>New Chat</span>}
          </Button>
        </Link>
      </div>

      {/* Scrollable History */}
      <ScrollArea className="flex-1 mt-2">
        <div className="px-3 space-y-1">
          {chatSessions.map((session) => (
            <Link key={session.id} href={`/chat/${session.id}`}>
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start text-zinc-400 hover:text-white hover:bg-zinc-900 group/item",
                  isCollapsed ? "px-0 justify-center" : "px-3"
                )}
              >
                <MessageSquare className={cn("h-4 w-4 shrink-0", !isCollapsed && "mr-3")} />
                {!isCollapsed && <span className="truncate text-sm">{session.title}</span>}
              </Button>
            </Link>
          ))}
        </div>
      </ScrollArea>

      {/* Resize Handle (Invisible but functional) */}
      {!isCollapsed && (
        <div
          onMouseDown={handleMouseDown}
          className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-blue-600 transition-colors"
        />
      )}
    </aside>
  )
}