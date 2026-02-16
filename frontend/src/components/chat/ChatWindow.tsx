import React, { useEffect, useState, useRef } from 'react';
import { Send, Phone, Video } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

interface Message {
  id: number;
  content: string;
  sender_id: number;
  created_at: string;
  type: string;
}

interface ChatWindowProps {
  chatId: number;
  chatName: string;
  onBack?: () => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ chatId, chatName }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const { user } = useAuth(); // We need user ID to align messages
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Need to fetch user id if not in context fully, but let's assume we can get it or use token to valid ownership
  // For UI alignment (right/left), we need valid self ID.
  // In AuthContext we have a user object, but it might be null initially.
  // We'll rely on what we have.

  useEffect(() => {
     // Fetch history
     const fetchHistory = async () => {
         try {
             const res = await api.get(`/chats/${chatId}/messages`);
             setMessages(res.data);
         } catch (e) {
             console.error("Failed to load messages", e);
         }
     };
     fetchHistory();

     // Connect WS
     const token = localStorage.getItem('token');
     const ws = new WebSocket(`ws://localhost:8000/chats/${chatId}/ws?token=${token}`);
     
     ws.onopen = () => {
         console.log("Connected to chat");
     };
     
     ws.onmessage = (event) => {
         const data = JSON.parse(event.data);
         setMessages(prev => [...prev, data]);
     };
     
     ws.onclose = () => {
         console.log("Disconnected from chat");
     };
     
     setSocket(ws);
     
     return () => {
         ws.close();
     };
  }, [chatId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newMessage.trim() || !socket) return;
      
      socket.send(newMessage);
      setNewMessage('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        {/* Header */}
        <div style={{ 
            padding: '1rem', 
            borderBottom: '1px solid var(--color-border)', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            backgroundColor: 'var(--color-surface)' 
        }}>
            <h3 style={{ fontWeight: 600 }}>{chatName}</h3>
            <div style={{ display: 'flex', gap: '1rem' }}>
                <button style={{ color: 'var(--color-text-secondary)' }}><Phone size={20} /></button>
                <button style={{ color: 'var(--color-text-secondary)' }}><Video size={20} /></button>
            </div>
        </div>

        {/* Messages */}
        <div style={{ 
            flex: 1, 
            padding: '1rem', 
            overflowY: 'auto', 
            display: 'flex', 
            flexDirection: 'column', 
            gap: '0.5rem',
            backgroundColor: 'var(--color-background)'
        }}>
            {messages.map((msg, index) => {
                // Determine if my message. 
                // Since user might be null, we might need to parse token or store ID better.
                // Hack: If sender_username matches? But message doesn't send username always.
                // Ideally Authentication Context provides ID.
                // Post-MVP fix: Ensure AuthContext has reliable user ID.
                // For now, assume msg.sender_id === user?.id
                const isMe = user && msg.sender_id === user.id; 
                
                return (
                    <div 
                        key={msg.id || index} 
                        style={{ 
                            alignSelf: isMe ? 'flex-end' : 'flex-start',
                            maxWidth: '70%',
                            padding: '0.75rem 1rem',
                            borderRadius: 'var(--radius-lg)',
                            backgroundColor: isMe ? 'var(--color-primary)' : 'var(--color-surface)',
                            color: isMe ? 'white' : 'var(--color-text-main)',
                            border: isMe ? 'none' : '1px solid var(--color-border)',
                            boxShadow: 'var(--shadow-sm)'
                        }}
                    >
                        {msg.content}
                    </div>
                );
            })}
            <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={sendMessage} style={{ 
            padding: '1rem', 
            backgroundColor: 'var(--color-surface)', 
            borderTop: '1px solid var(--color-border)',
            display: 'flex',
            gap: '0.5rem'
        }}>
            <input 
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
                style={{
                    flex: 1,
                    padding: '0.75rem',
                    borderRadius: 'var(--radius-full)',
                    border: '1px solid var(--color-border)',
                    outline: 'none',
                    backgroundColor: 'var(--color-background)'
                }}
            />
            <button 
                type="submit" 
                style={{ 
                    width: '40px', 
                    height: '40px', 
                    borderRadius: 'var(--radius-full)', 
                    backgroundColor: 'var(--color-primary)', 
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}
            >
                <Send size={20} />
            </button>
        </form>
    </div>
  );
};

export default ChatWindow;
