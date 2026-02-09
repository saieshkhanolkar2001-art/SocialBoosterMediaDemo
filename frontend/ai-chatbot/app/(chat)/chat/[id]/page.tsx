// app/chat/[id]/page.tsx
import ChatWindowHeader from "@/app/components/chatWindowHeader";
import { ChatInterface } from "@/app/components/chat/chat-interface";

import { ChatSidebar } from "@/components/chat-sidebar"

export default async function ChatSession({ 
  params 
}: { 
  params: Promise<{ id: string }> 
}) {

 const { id } = await params;
    return (
        <div className="h-screen overflow-hidden flex">
            {/* Chat History Sidebar */}
            

            {/* Main Content Area */}
            <div className="flex-1 bg-black text-white md:p-2 md:pb-0 font-sans flex flex-col overflow-hidden">
                {/* Header: Fixed at the top */}
                <div className="flex items-center justify-between border-b border-white/10 pb-4 flex-shrink-0">
                    <ChatWindowHeader />

                    {/* <div className="text-right">
                        <p className="text-[9px] text-zinc-500 uppercase tracking-[0.2em]">Session_ID</p>
                        <p className="text-[11px] font-mono text-white/60">{params.id}</p>
                    </div> */}
                </div>

                {/* Main Layout Area: Distributed Space */}
                <div className="flex flex-row flex-1 w-full overflow-hidden h-full mt-4">

                    <ChatSidebar />
                    
                    {/* Chat Interface - Center */}
                    <div className="flex-[2] flex flex-col relative h-full w-50">
                        <ChatInterface chatId={id}/>
                    </div>

                    {/* Right Side Sidebar */}
                    {/* <div className="hidden lg:flex flex-1 items-center justify-center border-l border-white/5 bg-zinc-900/20">
                        <p className="text-zinc-500 text-xs">Right Sidebar/Info</p>
                    </div> */}

                </div>
            </div>
        </div>
    );
}