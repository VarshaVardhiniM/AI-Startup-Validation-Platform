import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { chatService, ideaService } from '../services/api';
import { 
  Send, 
  Bot, 
  User, 
  Sparkles,
  RefreshCw,
  MessageSquare,
  Layers
} from 'lucide-react';
import { motion } from 'framer-motion';

const renderInline = (text) => {
    const parts = String(text).split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return parts.map((part, idx) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
            return <strong key={idx} className="font-semibold">{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
            return <code key={idx} className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-primary dark:text-indigo-300 rounded text-xs font-mono">{part.slice(1, -1)}</code>;
        }
        return part;
    });
};

const MarkdownMessage = ({ content }) => {
    const lines = String(content || '').split('\n');
    const elements = [];
    let listItems = [];
    let listType = null;

    const flushList = (keyPrefix) => {
        if (listItems.length === 0) return;
        const Tag = listType === 'ol' ? 'ol' : 'ul';
        const listClass = listType === 'ol'
            ? 'list-decimal pl-5 space-y-1 my-2'
            : 'list-disc pl-5 space-y-1 my-2';
        elements.push(
            <Tag key={`list-${keyPrefix}`} className={listClass}>
                {listItems.map((item, idx) => (
                    <li key={idx} className="leading-relaxed">{renderInline(item)}</li>
                ))}
            </Tag>
        );
        listItems = [];
        listType = null;
    };

    lines.forEach((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) {
            flushList(index);
            return;
        }

        if (trimmed.startsWith('### ')) {
            flushList(index);
            elements.push(<h4 key={index} className="font-bold text-slate-900 dark:text-white text-sm mt-3 mb-1">{renderInline(trimmed.slice(4))}</h4>);
        } else if (trimmed.startsWith('## ') || trimmed.startsWith('# ')) {
            flushList(index);
            const headingText = trimmed.replace(/^#{1,3}\s+/, '');
            elements.push(<h3 key={index} className="font-bold text-slate-900 dark:text-white text-base mt-3 mb-1">{renderInline(headingText)}</h3>);
        } else if (/^[-*]\s+/.test(trimmed)) {
            if (listType && listType !== 'ul') flushList(index);
            listType = 'ul';
            listItems.push(trimmed.replace(/^[-*]\s+/, ''));
        } else if (/^\d+\.\s+/.test(trimmed)) {
            if (listType && listType !== 'ol') flushList(index);
            listType = 'ol';
            listItems.push(trimmed.replace(/^\d+\.\s+/, ''));
        } else {
            flushList(index);
            elements.push(<p key={index} className="leading-relaxed mb-1.5 last:mb-0">{renderInline(trimmed)}</p>);
        }
    });

    flushList('end');
    return <div className="text-sm space-y-1">{elements}</div>;
};

const AIMentor = () => {
    const location = useLocation();
    const [messages, setMessages] = useState([]);
    const [ideas, setIdeas] = useState([]);
    const [selectedIdeaId, setSelectedIdeaId] = useState(() =>
        location.state?.ideaId ? String(location.state.ideaId) : ''
    );
    const [input, setInput] = useState(() => location.state?.prefillPrompt || '');
    const [loading, setLoading] = useState(false);
    const [resetting, setResetting] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        const fetchInitial = async () => {
            try {
                const [chatRes, ideasRes] = await Promise.all([
                    chatService.getHistory(),
                    ideaService.getHistory()
                ]);
                setMessages(chatRes.data);
                setIdeas(ideasRes.data || []);
            } catch (err) {
                console.error("Error loading AI Mentor data", err);
            }
        };
        fetchInitial();
    }, []);

    useEffect(scrollToBottom, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        const promptText = input.trim();
        if (!promptText || loading) return;

        const userMessage = { content: promptText, sender: 'USER', timestamp: new Date() };
        setMessages((prev) => [...prev, userMessage]);
        setInput('');
        setLoading(true);

        try {
            const response = await chatService.sendMessage(
                promptText,
                selectedIdeaId ? Number(selectedIdeaId) : null
            );
            setMessages(prev => [...prev, response.data]);
        } catch (err) {
            console.error("Error sending message", err);
            const errorMsg = typeof err.response?.data === 'string'
                ? err.response.data
                : "Sorry, I'm having trouble connecting right now. Please try again.";
            setMessages(prev => [...prev, { 
                content: errorMsg, 
                sender: 'AI', 
                timestamp: new Date(),
                isError: true
            }]);
        } finally {
            setLoading(false);
        }
    };

    const handleResetConversation = async () => {
        if (messages.length === 0 || resetting || loading) return;
        if (!window.confirm('Clear your conversation history with the AI Mentor?')) {
            return;
        }
        setResetting(true);
        try {
            await chatService.clearHistory();
            setMessages([]);
        } catch (err) {
            console.error("Error clearing conversation", err);
        } finally {
            setResetting(false);
        }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-160px)] animate-fade-in">
            {/* Header */}
            <div className="card py-4 px-6 mb-6 flex flex-wrap items-center justify-between gap-4 border-b-0">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary/10 dark:bg-primary/20 rounded-2xl flex items-center justify-center text-primary dark:text-indigo-400">
                        <Bot size={28} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                            AI Startup Mentor <Sparkles size={16} className="text-accent" />
                        </h2>
                        <p className="text-xs text-success font-medium flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-success rounded-full animate-pulse"></span> Online &amp; ready to advise
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    {ideas.length > 0 && (
                        <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5">
                            <Layers size={14} className="text-primary shrink-0" />
                            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Context:</span>
                            <select
                                value={selectedIdeaId}
                                onChange={(e) => setSelectedIdeaId(e.target.value)}
                                className="bg-transparent text-xs font-bold text-slate-700 dark:text-slate-200 outline-none max-w-44"
                            >
                                <option value="" className="dark:bg-slate-900">Latest Idea ({ideas[0]?.name})</option>
                                {ideas.map((idea) => (
                                    <option key={idea.id} value={idea.id} className="dark:bg-slate-900">
                                        {idea.name} ({idea.industry})
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={handleResetConversation}
                        disabled={messages.length === 0 || resetting || loading}
                        className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-error hover:bg-error/5 rounded-xl transition-colors disabled:opacity-40 cursor-pointer"
                        title="Reset Conversation"
                    >
                        <RefreshCw size={15} className={resetting ? 'animate-spin' : ''} /> Clear Chat
                    </button>
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto px-4 space-y-6 scrollbar-hide py-4">
                {messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-center space-y-6 opacity-60">
                        <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-400">
                            <MessageSquare size={40} />
                        </div>
                        <div className="max-w-xs">
                            <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200">Start a Conversation</h3>
                            <p className="text-sm dark:text-slate-400">Ask about market trends, scaling strategies, or how to pitch your idea.</p>
                        </div>
                    </div>
                )}
                
                {messages.map((msg, i) => (
                    <motion.div 
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex ${msg.sender === 'USER' ? 'justify-end' : 'justify-start'}`}
                    >
                        <div className={`flex gap-3 max-w-[85%] ${msg.sender === 'USER' ? 'flex-row-reverse' : ''}`}>
                            <div className={`w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center ${
                                msg.sender === 'USER' ? 'bg-primary text-white' : 'bg-white dark:bg-slate-800 border dark:border-slate-700 text-slate-600 dark:text-slate-300'
                            }`}>
                                {msg.sender === 'USER' ? <User size={16} /> : <Bot size={16} />}
                            </div>
                            <div className={`p-4 rounded-2xl shadow-soft ${
                                msg.sender === 'USER' 
                                    ? 'bg-primary text-white rounded-tr-none' 
                                    : msg.isError
                                        ? 'bg-error/10 text-error rounded-tl-none border border-error/20'
                                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 rounded-tl-none border border-slate-100 dark:border-slate-800'
                            }`}>
                                {msg.sender === 'USER' ? (
                                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                                ) : (
                                    <MarkdownMessage content={msg.content} />
                                )}
                                <p className={`text-[10px] mt-2 opacity-60 ${msg.sender === 'USER' ? 'text-right' : ''}`}>
                                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                            </div>
                        </div>
                    </motion.div>
                ))}
                
                {loading && (
                    <div className="flex justify-start">
                        <div className="flex gap-3 max-w-[80%]">
                            <div className="w-8 h-8 rounded-lg bg-white dark:bg-slate-800 border dark:border-slate-700 flex items-center justify-center text-primary">
                                <Bot size={16} />
                            </div>
                            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl rounded-tl-none border border-slate-100 dark:border-slate-800 shadow-soft">
                                <div className="flex gap-1">
                                    <div className="w-1.5 h-1.5 bg-slate-300 dark:bg-slate-600 rounded-full animate-bounce"></div>
                                    <div className="w-1.5 h-1.5 bg-slate-300 dark:bg-slate-600 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                                    <div className="w-1.5 h-1.5 bg-slate-300 dark:bg-slate-600 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={handleSend} className="mt-6">
                <div className="relative">
                    <input 
                        type="text"
                        className="w-full p-5 pr-16 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-premium focus:ring-2 focus:ring-primary/20 transition-all outline-none text-slate-800 dark:text-white dark:placeholder:text-slate-400"
                        placeholder="Ask me anything about your startup..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        disabled={loading}
                    />
                    <button 
                        type="submit"
                        disabled={!input.trim() || loading}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-3 bg-primary text-white rounded-xl hover:bg-primary-dark transition-all disabled:opacity-50 disabled:scale-90 cursor-pointer"
                    >
                        <Send size={20} />
                    </button>
                </div>
                <div className="mt-3 px-2 flex justify-between items-center text-[10px] uppercase font-bold tracking-widest text-slate-400">
                    <span>Powered by Google Gemini</span>
                    <button
                        type="button"
                        onClick={handleResetConversation}
                        disabled={messages.length === 0 || resetting || loading}
                        className="flex items-center gap-1 cursor-pointer hover:text-slate-600 transition-colors disabled:opacity-40"
                    >
                        <RefreshCw size={10} /> Reset Conversation
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AIMentor;
