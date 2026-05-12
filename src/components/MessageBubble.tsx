import type { Message } from '../lib/db';
import { useAuth } from '../contexts/AuthContext';

const MessageBubble = ({ message }: { message: Message }) => {
  const { currentUser } = useAuth();
  const isMe = message.senderId === currentUser?.uid;

  return (
    <div style={{
      display: 'flex',
      justifyContent: isMe ? 'flex-end' : 'flex-start',
      marginBottom: '1rem',
      animation: 'fadeIn 0.3s ease-out'
    }}>
      <div style={{
        maxWidth: '70%',
        padding: '12px 16px',
        borderRadius: isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
        background: isMe ? 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))' : 'rgba(30, 41, 59, 0.8)',
        color: 'white',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        border: isMe ? 'none' : '1px solid var(--glass-border)'
      }}>
        {message.attachmentUrl && (
          <img 
            src={message.attachmentUrl} 
            alt="attachment" 
            style={{ maxWidth: '100%', borderRadius: '8px', marginBottom: message.text ? '8px' : '0' }} 
          />
        )}
        {message.text && (
          <p style={{ margin: 0, wordBreak: 'break-word', lineHeight: '1.4' }}>{message.text}</p>
        )}
        <span style={{ 
          display: 'block', 
          fontSize: '0.7rem', 
          marginTop: '6px', 
          textAlign: 'right',
          color: isMe ? 'rgba(255,255,255,0.7)' : 'var(--text-muted)'
        }}>
          {message.createdAt?.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) || 'Sending...'}
        </span>
      </div>
    </div>
  );
};

export default MessageBubble;
