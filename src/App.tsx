import React from 'react';
import { Message, ChatSession } from './types';
import { Sidebar } from './components/Sidebar';
import { MessageList } from './components/MessageList';
import { ChatInput } from './components/ChatInput';
import { streamChat } from './services/gemini';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [sessions, setSessions] = React.useState<ChatSession[]>(() => {
    const saved = localStorage.getItem('chimpu_sessions');
    return saved ? JSON.parse(saved) : [];
  });
  const [activeSessionId, setActiveSessionId] = React.useState<string | null>(null);
  const [isTyping, setIsTyping] = React.useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);

  React.useEffect(() => {
    localStorage.setItem('chimpu_sessions', JSON.stringify(sessions));
  }, [sessions]);

  const activeSession = sessions.find(s => s.id === activeSessionId);

  const handleNewChat = () => {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: 'New Chat',
      messages: [],
      updatedAt: Date.now(),
    };
    setSessions([newSession, ...sessions]);
    setActiveSessionId(newSession.id);
  };

  const handleSendMessage = async (content: string) => {
    let currentSessionId = activeSessionId;
    let currentSessions = [...sessions];

    if (!currentSessionId) {
      const newSession: ChatSession = {
        id: Date.now().toString(),
        title: content.slice(0, 30) + (content.length > 30 ? '...' : ''),
        messages: [],
        updatedAt: Date.now(),
      };
      currentSessions = [newSession, ...currentSessions];
      currentSessionId = newSession.id;
      setSessions(currentSessions);
      setActiveSessionId(currentSessionId);
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: Date.now(),
    };

    const updatedSessions = currentSessions.map(s => {
      if (s.id === currentSessionId) {
        const newMessages = [...s.messages, userMessage];
        return {
          ...s,
          messages: newMessages,
          title: s.title === 'New Chat' ? content.slice(0, 30) + (content.length > 30 ? '...' : '') : s.title,
          updatedAt: Date.now(),
        };
      }
      return s;
    });

    setSessions(updatedSessions);
    setIsTyping(true);

    const session = updatedSessions.find(s => s.id === currentSessionId)!;
    const assistantMessageId = (Date.now() + 1).toString();
    let assistantContent = "";

    try {
      const stream = streamChat(session.messages);
      for await (const chunk of stream) {
        assistantContent += chunk;
        setSessions(prev => prev.map(s => {
          if (s.id === currentSessionId) {
            const lastMsg = s.messages[s.messages.length - 1];
            if (lastMsg && lastMsg.id === assistantMessageId) {
              return {
                ...s,
                messages: [...s.messages.slice(0, -1), { ...lastMsg, content: assistantContent }]
              };
            } else {
              return {
                ...s,
                messages: [...s.messages, {
                  id: assistantMessageId,
                  role: 'assistant',
                  content: assistantContent,
                  timestamp: Date.now()
                }]
              };
            }
          }
          return s;
        }));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsTyping(false);
    }
  };

  const handleDeleteSession = (id: string) => {
    setSessions(sessions.filter(s => s.id !== id));
    if (activeSessionId === id) {
      setActiveSessionId(null);
    }
  };

  return (
    <div className="flex h-screen bg-white font-sans text-zinc-900 overflow-hidden">
      <Sidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        onNewChat={handleNewChat}
        onSelectSession={setActiveSessionId}
        onDeleteSession={handleDeleteSession}
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
      />
      
      <main className="flex-1 flex flex-col relative min-w-0">
        <header className="h-14 border-b border-zinc-100 flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-2">
            {!isSidebarOpen && <div className="w-8" />} {/* Spacer for toggle button */}
            <h2 className="font-semibold text-zinc-800 truncate">
              {activeSession?.title || "Chimpu GPT AI"}
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-[10px] font-medium px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full">
              Gemini 3.1 Pro
            </div>
          </div>
        </header>

        <MessageList 
          messages={activeSession?.messages || []} 
          isTyping={isTyping} 
        />

        <ChatInput 
          onSendMessage={handleSendMessage} 
          disabled={isTyping} 
        />
      </main>
    </div>
  );
}
