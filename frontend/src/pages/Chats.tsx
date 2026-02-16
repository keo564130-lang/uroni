import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import ChatWindow from '../components/chat/ChatWindow';

interface Chat {
    id: number;
    name: string;
    type: string;
}

const ChatsPage = () => {
    const [chats, setChats] = useState<Chat[]>([]);
    const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
    const [newChatUsername, setNewChatUsername] = useState('');

    useEffect(() => {
        fetchChats();
    }, []);

    const fetchChats = async () => {
        try {
            const res = await api.get('/chats/');
            setChats(res.data);
        } catch (e) {
            console.error(e);
        }
    };

    const createChat = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post(`/chats/?username=${newChatUsername}`);
            setNewChatUsername('');
            fetchChats();
        } catch (e) {
            alert('User not found or error creating chat');
        }
    };

    return (
        <div style={{ height: 'calc(100vh - 4rem)', display: 'flex', gap: '1rem' }}>
            {/* List */}
             <div className="card" style={{ width: '300px', display: 'flex', flexDirection: 'column', height: '100%' }}>
                <div style={{ padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.75rem' }}>Chats</h2>
                    <form onSubmit={createChat} style={{ display: 'flex', gap: '0.5rem' }}>
                        <input 
                            placeholder="New chat: username" 
                            value={newChatUsername}
                            onChange={(e) => setNewChatUsername(e.target.value)}
                            style={{ flex: 1, padding: '0.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
                        />
                        <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem' }}>+</button>
                    </form>
                </div>
                <div style={{ flex: 1, overflowY: 'auto' }}>
                    {chats.map(chat => (
                        <div 
                            key={chat.id}
                            onClick={() => setSelectedChat(chat)}
                            style={{ 
                                padding: '1rem', 
                                borderBottom: '1px solid var(--color-border)', 
                                cursor: 'pointer',
                                backgroundColor: selectedChat?.id === chat.id ? '#F3F4F6' : 'transparent'
                            }}
                        >
                            <div style={{ fontWeight: 600 }}>{chat.name || `Chat ${chat.id}`}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>Last message...</div>
                        </div>
                    ))}
                </div>
             </div>
             
             {/* Window */}
             <div className="card" style={{ flex: 1, height: '100%', overflow: 'hidden', padding: 0 }}>
                {selectedChat ? (
                    <ChatWindow 
                        key={selectedChat.id} 
                        chatId={selectedChat.id} 
                        chatName={selectedChat.name || 'Chat'} 
                    />
                ) : (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--color-text-secondary)' }}>
                        Select a chat to start messaging
                    </div>
                )}
             </div>
        </div>
    );
};

export default ChatsPage;
