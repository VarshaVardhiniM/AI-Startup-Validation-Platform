import React, { useState, useEffect, useRef } from 'react';
import { chatService } from '../services/api';
import { 
  Send, 
  Bot, 
  User, 
  Sparkles,
  RefreshCw,
  MoreVertical
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AIMentor = () => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const response = await chatService.getHistory();
                setMessages(response.data);
            } catch (err) {
                console.error("Error fetching chat history", err);
            }
        };
        fetchHistory();
    }, []);

    useEffect(scrollToBottom, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || loading) return;

        const userMessage = { content: input, sender: 'USER', timestamp: new Date() };
        setMessages([...messages, userMessage]);
        setInput('');
        setLoading(true);

        try {
            const response = await chatService.sendMessage(input);
            setMessages(prev => [...prev, response.data]);
        } catch (err) {
            console.error("Error sending message", err);
            setMessages(prev => [...prev, { 
                content: "Sorry, I'm having trouble connecting right now. Please try again.", 
                sender: 'AI', 
                timestamp: new Date(),
                isError: true
            }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-160px)] animate-fade-in">
            {/* Header */}
            <div className="card py-4 px-8 mb-6 flex items-center justify-between border-b-0">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                        <Bot size={28} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                            AI Startup Mentor <Sparkles size={16} className="text-accent" />
                        </h2>
                        <p className="text-xs text-success font-medium flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-success rounded-full animate-pulse"></span> Online & Ready to help
                        </p>
                    </div>
                </div>
                <button className="p-2 text-slate-400 hover:bg-slate-50 rounded-lg">
                    <MoreVertical size={20} />
                </button>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto px-4 space-y-6 scrollbar-hide py-4">
                {messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-center space-y-6 opacity-60">
                        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                            <MessageSquare size={40} />
                        </div>
                        <div className="max-w-xs">
                            <h3 className="text-lg font-bold text-slate-700">Start a Conversation</h3>
                            <p className="text-sm">Ask about market trends, scaling strategies, or how to pitch your idea.</p>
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
                        <div className={`flex gap-3 max-w-[80%] ${msg.sender === 'USER' ? 'flex-row-reverse' : ''}`}>
                            <div className={`w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center ${
                                msg.sender === 'USER' ? 'bg-primary text-white' : 'bg-white border text-slate-600'
                            }`}>
                                {msg.sender === 'USER' ? <User size={16} /> : <Bot size={16} />}
                            </div>
                            <div className={`p-4 rounded-2xl shadow-soft ${
                                msg.sender === 'USER' 
                                    ? 'bg-primary text-white rounded-tr-none' 
                                    : 'bg-white text-slate-700 rounded-tl-none border border-slate-100'
                            }`}>
                                <p className="text-sm leading-relaxed">{msg.content}</p>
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
                            <div className="w-8 h-8 rounded-lg bg-white border flex items-center justify-center text-primary">
                                <Bot size={16} />
                            </div>
                            <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-slate-100 shadow-soft">
                                <div className="flex gap-1">
                                    <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"></div>
                                    <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                                    <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]"></div>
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
                        className="w-full p-5 pr-16 bg-white border border-slate-200 rounded-2xl shadow-premium focus:ring-2 focus:ring-primary/20 transition-all outline-none text-slate-800"
                        placeholder="Ask me anything about your startup..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        disabled={loading}
                    />
                    <button 
                        type="submit"
                        disabled={!input.trim() || loading}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-3 bg-primary text-white rounded-xl hover:bg-primary-dark transition-all disabled:opacity-50 disabled:scale-90"
                    >
                        <Send size={20} />
                    </button>
                </div>
                <div className="mt-3 px-2 flex justify-between items-center text-[10px] uppercase font-bold tracking-widest text-slate-400">
                    <span>Powered by Gemini 2.0</span>
                    <span className="flex items-center gap-1 cursor-pointer hover:text-slate-600 transition-colors">
                        <RefreshCw size={10} /> Reset Conversation
                    </span>
                </div>
            </form>
        </div>
    );
};

export default AIMentor;
