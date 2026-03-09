import React from 'react';
import { MessageSquare, Plus, Trash2, PanelLeftClose, PanelLeft } from 'lucide-react';
import { ChatSession } from '../types';
import { cn } from '../lib/utils';

interface SidebarProps {
  sessions: ChatSession[];
  activeSessionId: string | null;
  onNewChat: () => void;
  onSelectSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  sessions,
  activeSessionId,
  onNewChat,
  onSelectSession,
  onDeleteSession,
  isOpen,
  onToggle
}) => {
  return (
    <>
      <div className={cn(
        "bg-zinc-50 border-r border-zinc-200 flex flex-col transition-all duration-300 ease-in-out",
        isOpen ? "w-64" : "w-0 overflow-hidden border-none"
      )}>
        <div className="p-4 flex items-center justify-between">
          <h1 className="font-bold text-zinc-800 flex items-center gap-2">
            <div className="w-6 h-6 bg-emerald-600 rounded flex items-center justify-center text-white text-[10px]">C</div>
            Chimpu GPT
          </h1>
          <button onClick={onToggle} className="p-1.5 hover:bg-zinc-200 rounded-lg text-zinc-500">
            <PanelLeftClose size={18} />
          </button>
        </div>

        <button
          onClick={onNewChat}
          className="mx-4 mb-4 flex items-center gap-2 px-4 py-2.5 bg-white border border-zinc-200 rounded-xl text-sm font-medium text-zinc-700 hover:bg-zinc-100 transition-colors shadow-sm"
        >
          <Plus size={16} />
          New Chat
        </button>

        <div className="flex-1 overflow-y-auto px-2 space-y-1">
          <div className="px-2 py-2 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
            Recent Chats
          </div>
          {sessions.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-zinc-400 italic">
              No chat history yet
            </div>
          ) : (
            sessions.map((session) => (
              <div
                key={session.id}
                className={cn(
                  "group flex items-center gap-2 px-3 py-2 rounded-xl text-sm cursor-pointer transition-all",
                  activeSessionId === session.id 
                    ? "bg-emerald-50 text-emerald-700 font-medium" 
                    : "text-zinc-600 hover:bg-zinc-200"
                )}
                onClick={() => onSelectSession(session.id)}
              >
                <MessageSquare size={16} className={activeSessionId === session.id ? "text-emerald-600" : "text-zinc-400"} />
                <span className="flex-1 truncate">{session.title}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteSession(session.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:bg-zinc-300 rounded text-zinc-400 hover:text-red-500 transition-all"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="p-4 border-t border-zinc-200">
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-white text-xs">
              U
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-zinc-700 truncate">User Account</p>
              <p className="text-[10px] text-zinc-400 truncate">Free Tier</p>
            </div>
          </div>
        </div>
      </div>
      {!isOpen && (
        <button
          onClick={onToggle}
          className="fixed left-4 top-4 z-50 p-2 bg-white border border-zinc-200 rounded-xl shadow-sm text-zinc-500 hover:bg-zinc-50 transition-all"
        >
          <PanelLeft size={20} />
        </button>
      )}
    </>
  );
};
