import { useState, useEffect, useRef, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { AnimatePresence } from 'framer-motion';
import MessageBubble from '@/components/chat/MessageBubble';
import ChatInput from '@/components/chat/ChatInput';
import WelcomeScreen from '@/components/chat/WelcomeScreen';
import TypingIndicator from '@/components/chat/TypingIndicator';
import ConversationList from '@/components/sidebar/ConversationList';
import MediaCreator from '@/components/media/MediaCreator';

const AGENT_NAME = 'anime_scenario';

export default function Home() {
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showMedia, setShowMedia] = useState(false);
  const messagesEndRef = useRef(null);
  const unsubscribeRef = useRef(null);

  useEffect(() => { loadConversations(); }, []);

  const loadConversations = async () => {
    const convs = await base44.agents.listConversations({ agent_name: AGENT_NAME });
    setConversations(convs || []);
  };

  useEffect(() => {
    if (unsubscribeRef.current) { unsubscribeRef.current(); unsubscribeRef.current = null; }
    if (!activeConversationId) { setMessages([]); setActiveConversation(null); return; }

    const loadConv = async () => {
      const conv = await base44.agents.getConversation(activeConversationId);
      setActiveConversation(conv);
      setMessages(conv.messages || []);
    };
    loadConv();

    unsubscribeRef.current = base44.agents.subscribeToConversation(activeConversationId, (data) => {
      setMessages(data.messages || []);
      const lastMsg = data.messages?.[data.messages.length - 1];
      if (lastMsg && lastMsg.role === 'assistant') setIsSending(false);
    });

    return () => { if (unsubscribeRef.current) { unsubscribeRef.current(); unsubscribeRef.current = null; } };
  }, [activeConversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleNewConversation = async () => {
    setIsLoading(true);
    const conv = await base44.agents.createConversation({ agent_name: AGENT_NAME, metadata: { name: 'سيناريو جديد' } });
    await loadConversations();
    setActiveConversationId(conv.id);
    setSidebarOpen(false);
    setIsLoading(false);
  };

  const handleSelectConversation = (id) => { setActiveConversationId(id); setSidebarOpen(false); };

  const handleDeleteConversation = async (id) => {
    setConversations(prev => prev.filter(c => c.id !== id));
    if (activeConversationId === id) setActiveConversationId(null);
  };

  const handlePinConversation = async (id, pinned) => {
    const conv = conversations.find(c => c.id === id);
    if (!conv) return;
    const updated = { ...conv, metadata: { ...conv.metadata, pinned } };
    setConversations(prev => prev.map(c => c.id === id ? updated : c));
    await base44.agents.updateConversation(id, { metadata: { ...conv.metadata, pinned } });
  };

  const handleRenameConversation = async (id, name) => {
    const conv = conversations.find(c => c.id === id);
    if (!conv) return;
    setConversations(prev => prev.map(c => c.id === id ? { ...c, metadata: { ...c.metadata, name } } : c));
    await base44.agents.updateConversation(id, { metadata: { ...conv.metadata, name } });
  };

  const handleSend = useCallback(async (content) => {
    if (!activeConversation && !activeConversationId) {
      setIsLoading(true);
      const conv = await base44.agents.createConversation({ agent_name: AGENT_NAME, metadata: { name: content.slice(0, 40) } });
      await loadConversations();
      setActiveConversationId(conv.id);
      setActiveConversation(conv);
      setTimeout(async () => {
        setIsSending(true);
        setIsLoading(false);
        const freshConv = await base44.agents.getConversation(conv.id);
        await base44.agents.addMessage(freshConv, { role: 'user', content });
      }, 500);
      return;
    }
    setIsSending(true);
    const freshConv = await base44.agents.getConversation(activeConversationId);
    await base44.agents.addMessage(freshConv, { role: 'user', content });
  }, [activeConversation, activeConversationId]);

  const isWaiting = isSending && messages.length > 0 && messages[messages.length - 1]?.role === 'user';

  return (
    <div className="h-screen flex flex-col bg-background" dir="rtl">
      {/* Header */}
      <header className="h-14 border-b border-border flex items-center px-4 gap-3 shrink-0 bg-card/50 backdrop-blur-sm">
        <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setSidebarOpen(!sidebarOpen)}>
          {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
          <span className="text-white text-xs font-heading font-bold">أ</span>
        </div>
        <h1 className="text-sm font-heading font-bold text-foreground">صانع سيناريوهات الأنمي</h1>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className={cn(
          "w-72 border-l border-border bg-card shrink-0 transition-all duration-300 absolute md:relative z-20 h-[calc(100vh-3.5rem)]",
          sidebarOpen ? "translate-x-0" : "translate-x-full md:translate-x-0"
        )}>
          <ConversationList
            conversations={conversations}
            activeId={activeConversationId}
            onSelect={handleSelectConversation}
            onNew={handleNewConversation}
            onDelete={handleDeleteConversation}
            onPin={handlePinConversation}
            onRename={handleRenameConversation}
            onOpenMedia={() => { setShowMedia(true); setSidebarOpen(false); }}
          />
        </aside>

        {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-10 md:hidden" onClick={() => setSidebarOpen(false)} />}

        {/* Main Chat Area */}
        <main className="flex-1 flex flex-col min-w-0">
          {!activeConversationId ? (
            <div className="flex-1 flex items-center justify-center">
              <WelcomeScreen />
            </div>
          ) : (
            <ScrollArea className="flex-1 p-4">
              <div className="max-w-3xl mx-auto space-y-4 pb-4">
                {messages.map((msg, idx) => (
                  <MessageBubble key={idx} message={msg} />
                ))}
                {isWaiting && <TypingIndicator />}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>
          )}

          <div className="p-4 border-t border-border bg-card/30 backdrop-blur-sm">
            <div className="max-w-3xl mx-auto">
              <ChatInput onSend={handleSend} isLoading={isLoading || isSending} />
            </div>
          </div>
        </main>
      </div>

      {/* Media Creator Modal */}
      <AnimatePresence>
        {showMedia && <MediaCreator onClose={() => setShowMedia(false)} />}
      </AnimatePresence>
    </div>
  );
}