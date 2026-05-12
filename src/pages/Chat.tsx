import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { signOut } from '../lib/auth';
import { watchRooms, watchMessages, sendMessage, createRoom, joinRoom } from '../lib/db';
import type { Room, Message } from '../lib/db';
import { uploadAttachment } from '../lib/storage';
import MessageBubble from '../components/MessageBubble';
import { LogOut, Send, Image as ImageIcon, Plus, Menu, LogIn, Copy, Smile } from 'lucide-react';
import { getToken } from 'firebase/messaging';
import { messaging, fcmVapidKey } from '../lib/firebase';
import EmojiPicker, { Theme } from 'emoji-picker-react';

const Chat = () => {
  const { currentUser } = useAuth();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [uploading, setUploading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!currentUser) return;
    const unsub = watchRooms(currentUser.uid, (data) => {
      setRooms(data);
      if (data.length > 0 && !activeRoomId) {
        setActiveRoomId(data[0].id);
      }
    });
    return () => unsub();
  }, [currentUser, activeRoomId]);

  useEffect(() => {
    if (!activeRoomId) return;
    const unsub = watchMessages(activeRoomId, setMessages);
    return () => unsub();
  }, [activeRoomId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Request FCM Permission
  useEffect(() => {
    const requestPermission = async () => {
      try {
        if (!messaging) return;
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          const token = await getToken(messaging, { vapidKey: fcmVapidKey });
          console.log('FCM Token:', token);
        }
      } catch (e) {
        console.error("FCM Token failed", e);
      }
    };
    requestPermission();
  }, []);

  const handleCreateRoom = async () => {
    const name = prompt("Enter room name:");
    if (name && currentUser) {
      const otherUid = prompt("Enter another user's UID to add them (or leave blank to chat with yourself):");
      const members = [currentUser.uid];
      if (otherUid && otherUid !== currentUser.uid) {
        members.push(otherUid);
      }
      
      const docRef = await createRoom(name, members);
      setActiveRoomId(docRef.id);
    }
  };

  const handleJoinRoom = async () => {
    const roomId = prompt("Enter Room ID to join:");
    if (roomId && currentUser) {
      try {
        await joinRoom(roomId, currentUser.uid);
        setActiveRoomId(roomId);
      } catch (error) {
        console.error("Failed to join room", error);
        alert("Failed to join room. Please check the Room ID.");
      }
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!newMessage.trim() && !uploading) || !activeRoomId || !currentUser) return;
    
    const text = newMessage.trim();
    setNewMessage('');
    setShowEmojiPicker(false);
    await sendMessage(activeRoomId, currentUser.uid, text);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeRoomId || !currentUser) return;

    setUploading(true);
    try {
      const url = await uploadAttachment(activeRoomId, file);
      await sendMessage(activeRoomId, currentUser.uid, '', url);
    } catch (error) {
      console.error("Upload failed", error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* Sidebar */}
      <div style={{
        width: isSidebarOpen ? '300px' : '0',
        transition: 'width 0.3s ease',
        background: 'rgba(15, 23, 42, 0.8)',
        borderRight: '1px solid var(--glass-border)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        backdropFilter: 'blur(10px)'
      }}>
        <div style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--glass-border)', minWidth: '300px' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-main)', margin: 0 }}>Chat Rooms</h2>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={handleJoinRoom} title="Join Room" style={{ background: 'transparent', border: 'none', color: 'var(--accent-primary)', cursor: 'pointer', padding: '4px' }}>
              <LogIn size={24} />
            </button>
            <button onClick={handleCreateRoom} title="Create Room" style={{ background: 'transparent', border: 'none', color: 'var(--accent-primary)', cursor: 'pointer', padding: '4px' }}>
              <Plus size={24} />
            </button>
          </div>
        </div>
        
        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem 0', minWidth: '300px' }}>
          {rooms.length === 0 ? (
             <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1rem' }}>No rooms yet. Create one!</p>
          ) : (
             rooms.map(room => (
              <div 
                key={room.id}
                onClick={() => setActiveRoomId(room.id)}
                style={{
                  padding: '12px 24px',
                  cursor: 'pointer',
                  background: activeRoomId === room.id ? 'rgba(59, 130, 246, 0.15)' : 'transparent',
                  borderLeft: `4px solid ${activeRoomId === room.id ? 'var(--accent-primary)' : 'transparent'}`,
                  color: activeRoomId === room.id ? 'var(--text-main)' : 'var(--text-muted)',
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <div style={{
                  width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', marginRight: '12px'
                }}>
                  {room.name.charAt(0).toUpperCase()}
                </div>
                {room.name}
              </div>
            ))
          )}
        </div>

        <div style={{ padding: '1rem', borderTop: '1px solid var(--glass-border)', minWidth: '300px' }}>
          <div style={{ marginBottom: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)', wordBreak: 'break-all' }}>
            UID: {currentUser?.uid}
          </div>
          <button onClick={signOut} className="glass-button secondary" style={{ width: '100%' }}>
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </div>

      {/* Main Chat Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'transparent', minWidth: '0' }}>
        <div style={{ 
          padding: '1rem', 
          background: 'rgba(15, 23, 42, 0.5)', 
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid var(--glass-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}>
              <Menu size={24} />
            </button>
            <h2 style={{ fontSize: '1.25rem', margin: 0, fontWeight: 600 }}>
              {rooms.find(r => r.id === activeRoomId)?.name || 'Select a room'}
            </h2>
          </div>
          
          {activeRoomId && (
            <button 
              onClick={() => {
                navigator.clipboard.writeText(activeRoomId);
                alert("Room ID copied to clipboard!");
              }}
              title="Copy Room ID"
              style={{ 
                background: 'transparent', 
                border: 'none', 
                color: 'var(--text-muted)', 
                cursor: 'pointer', 
                padding: '6px 12px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '0.85rem',
                borderRadius: '6px',
                border: '1px solid var(--glass-border)'
              }}
            >
              <Copy size={16} />
              <span style={{ opacity: 0.8 }}>Copy ID</span>
            </button>
          )}
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
          {messages.map(msg => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
          <div ref={messagesEndRef} />
        </div>

        {activeRoomId && (
          <form onSubmit={handleSend} style={{ 
            padding: '1rem 1.5rem', 
            background: 'rgba(15, 23, 42, 0.8)',
            borderTop: '1px solid var(--glass-border)',
            display: 'flex',
            gap: '0.75rem',
            alignItems: 'center',
            position: 'relative'
          }}>
            {showEmojiPicker && (
              <div style={{ position: 'absolute', bottom: '100%', left: '1rem', marginBottom: '0.5rem', zIndex: 50 }}>
                <EmojiPicker 
                  theme={Theme.DARK} 
                  onEmojiClick={(emojiObject) => {
                    setNewMessage(prev => prev + emojiObject.emoji);
                  }}
                />
              </div>
            )}
            <button 
              type="button" 
              onClick={() => setShowEmojiPicker(!showEmojiPicker)} 
              style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.5rem', display: 'flex', alignItems: 'center', transition: 'color 0.2s' }}
              className="hover:text-white"
            >
              <Smile size={24} />
            </button>
            <label style={{ cursor: 'pointer', color: 'var(--text-muted)', padding: '0.5rem', display: 'flex', alignItems: 'center', transition: 'color 0.2s' }} className="hover:text-white">
              <ImageIcon size={24} />
              <input type="file" style={{ display: 'none' }} accept="image/*" onChange={handleFileUpload} disabled={uploading} />
            </label>
            
            <input 
              type="text" 
              className="glass-input" 
              placeholder={uploading ? "Uploading image..." : "Type a message..."} 
              value={newMessage} 
              onChange={e => setNewMessage(e.target.value)}
              disabled={uploading}
              style={{ flex: 1 }}
            />
            
            <button type="submit" className="glass-button" style={{ padding: '12px' }} disabled={(!newMessage.trim() && !uploading) || uploading}>
              <Send size={20} />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Chat;
