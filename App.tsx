
import React, { useState, useEffect, useRef } from 'react';
import { Message } from './types';
import { INITIAL_MESSAGE, LOCAL_STORAGE_KEY } from './constants';
import MessageBubble from './components/MessageBubble';
import InputBar from './components/InputBar';
import { geminiService } from './services/geminiService';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize and load persistent history
  useEffect(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setMessages(parsed);
      } catch (e) {
        console.error("Error loading chat history", e);
        startNewChat();
      }
    } else {
      startNewChat();
    }
  }, []);

  // Save history to localStorage
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(messages));
    }
  }, [messages]);

  // Improved scroll to bottom logic
  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  // Scroll to bottom when messages change or typing status changes
  useEffect(() => {
    // For streaming content, 'auto' (instant) often feels more stable 
    // than 'smooth' which can cause a "lagging" sensation.
    // We use a small timeout to ensure DOM is fully updated.
    const timeoutId = setTimeout(() => {
      scrollToBottom(isTyping ? 'auto' : 'smooth');
    }, 100);
    return () => clearTimeout(timeoutId);
  }, [messages, isTyping]);

  const startNewChat = () => {
    const initial: Message = {
      id: 'msg-0',
      role: 'assistant',
      content: INITIAL_MESSAGE,
      timestamp: formatTime(new Date()),
      status: 'read'
    };
    setMessages([initial]);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  const handleSendMessage = async (content: string) => {
    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content,
      timestamp: formatTime(new Date()),
      status: 'sent'
    };

    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    try {
      let fullResponse = "";
      const assistantId = `bot-${Date.now()}`;
      
      const botMsgPlaceholder: Message = {
        id: assistantId,
        role: 'assistant',
        content: "",
        timestamp: formatTime(new Date()),
        status: 'read'
      };
      
      setMessages(prev => [...prev, botMsgPlaceholder]);

      const stream = geminiService.sendMessageStream(content);
      for await (const chunk of stream) {
        fullResponse += chunk;
        setMessages(prev => 
          prev.map(m => m.id === assistantId ? { ...m, content: fullResponse } : m)
        );
      }

    } catch (error) {
      console.error("Chat Error", error);
    } finally {
      setIsTyping(false);
    }
  };

  const clearHistory = () => {
    if (window.confirm("Deseja apagar todo o histórico da conversa?")) {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
      startNewChat();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#8db1d1] telegram-bg">
      {/* Header */}
      <header className="bg-white shadow-sm px-4 py-3 flex items-center justify-between z-10">
        <div className="flex items-center">
          <div className="w-10 h-10 rounded-full bg-blue-500 overflow-hidden mr-3">
             <img src="https://picsum.photos/id/1011/100/100" alt="Avatar" className="w-full h-full object-cover" />
          </div>
          <div>
            <h1 className="font-semibold text-gray-800 text-base">Ninho & Sono</h1>
            <p className="text-xs text-blue-500">online agora</p>
          </div>
        </div>
        <button 
          onClick={clearHistory}
          className="text-gray-400 hover:text-red-500 transition-colors p-2"
          title="Limpar Histórico"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </header>

      {/* Chat Area */}
      <main 
        ref={scrollRef}
        className="flex-1 overflow-y-auto custom-scrollbar px-4 py-6"
      >
        <div className="max-w-4xl mx-auto flex flex-col">
          {/* Safety Notice */}
          <div className="bg-blue-50/80 backdrop-blur-sm border border-blue-100 rounded-lg p-3 mb-6 text-center text-xs text-blue-800">
            <strong>Aviso de Segurança:</strong> Este assistente não substitui consulta pediátrica. Em caso de dúvidas médicas, consulte seu médico.
          </div>

          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}

          {isTyping && (
            <div className="flex items-center space-x-2 ml-14 mb-4">
              <div className="flex space-x-1">
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          )}
          
          {/* Hidden element to anchor the scroll */}
          <div ref={messagesEndRef} className="h-2" />
        </div>
      </main>

      {/* Input Area */}
      <InputBar onSendMessage={handleSendMessage} disabled={isTyping} />
    </div>
  );
};

export default App;
