import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Message } from '../types';
import { cn } from '../lib/utils';
import { User, Bot } from 'lucide-react';

interface MessageListProps {
  messages: Message[];
  isTyping: boolean;
}

export const MessageList: React.FC<MessageListProps> = ({ messages, isTyping }) => {
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  return (
    <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth">
      {messages.length === 0 && (
        <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50">
          <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center">
            <Bot size={32} className="text-zinc-400" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-zinc-800">Welcome to Chimpu GPT AI</h2>
            <p className="text-sm text-zinc-500 max-w-xs mx-auto">
              How can I help you today? Ask me anything!
            </p>
          </div>
        </div>
      )}
      {messages.map((message) => (
        <div
          key={message.id}
          className={cn(
            "flex w-full max-w-3xl mx-auto gap-4",
            message.role === 'user' ? "flex-row-reverse" : "flex-row"
          )}
        >
          <div className={cn(
            "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
            message.role === 'user' ? "bg-zinc-800 text-white" : "bg-emerald-100 text-emerald-600"
          )}>
            {message.role === 'user' ? <User size={18} /> : <Bot size={18} />}
          </div>
          <div className={cn(
            "flex flex-col space-y-1 max-w-[85%]",
            message.role === 'user' ? "items-end" : "items-start"
          )}>
            <div className={cn(
              "px-4 py-2 rounded-2xl text-sm leading-relaxed",
              message.role === 'user' 
                ? "bg-zinc-800 text-white rounded-tr-none" 
                : "bg-zinc-100 text-zinc-800 rounded-tl-none"
            )}>
              <div className="markdown-body prose prose-sm max-w-none">
                <ReactMarkdown>{message.content}</ReactMarkdown>
              </div>
            </div>
            <span className="text-[10px] text-zinc-400 px-1">
              {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        </div>
      ))}
      {isTyping && (
        <div className="flex w-full max-w-3xl mx-auto gap-4">
          <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <Bot size={18} />
          </div>
          <div className="bg-zinc-100 px-4 py-3 rounded-2xl rounded-tl-none flex space-x-1 items-center">
            <div className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        </div>
      )}
    </div>
  );
};
