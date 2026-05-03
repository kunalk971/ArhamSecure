import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import './ChatList.css';

function getInitials(name) {
  if (!name) return '?';
  return name.split(' ').map(p => p[0]).join('').toUpperCase().slice(0, 2);
}

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const now = new Date();
  const d = new Date(dateStr);
  const diff = Math.floor((now - d) / 1000);
  if (diff < 60) return 'now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export default function ChatList() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    fetchConversations();
  }, [user]);

  async function fetchConversations() {
    setLoading(true);

    // Get all conversation IDs this user is part of
    const { data: participantRows, error: pErr } = await supabase
      .from('conversation_participants')
      .select('conversation_id')
      .eq('user_id', user.id);

    if (pErr || !participantRows?.length) {
      setLoading(false);
      return;
    }

    const convIds = participantRows.map(r => r.conversation_id);
    console.log('Conversation IDs:', convIds);

    // For each conversation, get the other participant and last message
    const results = await Promise.all(convIds.map(async (convId) => {
      // Other participant
      const { data: others } = await supabase
        .from('conversation_participants')
        .select('user_id')
        .eq('conversation_id', convId)
        .neq('user_id', user.id);

      const otherUserId = others?.[0]?.user_id;
      console.log(`Conversation ${convId}: Other user ID:`, otherUserId);

      // Get other user's profile (email from auth users table via profiles if exists)
      let otherName = 'Unknown';
      if (otherUserId) {
        // Try profiles table first, fallback to user metadata
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name, email')
          .eq('id', otherUserId)
          .single();

        if (profile) {
          otherName = profile.full_name || profile.email || otherUserId;
        } else {
          otherName = otherUserId.slice(0, 0) + '...';
        }
      }
      console.log(`Conversation ${convId}: Other user name:`, otherName);

      // Last message
      const { data: msgs } = await supabase
        .from('messages')
        .select('content, created_at, sender_id')
        .eq('conversation_id', convId)
        .order('created_at', { ascending: false })
        .limit(1);

      const lastMsg = msgs?.[0];

      return {
        id: convId,
        otherName,
        otherUserId,
        lastMessage: lastMsg?.content || 'No messages yet',
        lastTime: lastMsg?.created_at || null,
        isLastMine: lastMsg?.sender_id === user.id,
      };
    }));

    console.log('Final conversation results:', results);

    // Sort by last message time
    results.sort((a, b) => {
      if (!a.lastTime) return 1;
      if (!b.lastTime) return -1;
      return new Date(b.lastTime) - new Date(a.lastTime);
    });

    setConversations(results);
    setLoading(false);
  }

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="chatlist-root">
      <header className="chatlist-header">
        <div className="header-left">
          <div className="header-logo">
            <svg width="18" height="18" viewBox="0 0 28 28" fill="none">
              <path d="M4 20L4 8C4 5.79086 5.79086 4 8 4H20C22.2091 4 24 5.79086 24 8V16C24 18.2091 22.2091 20 20 20H12L6 24L7 20H4Z" fill="var(--accent)" fillOpacity="0.2" stroke="var(--accent)" strokeWidth="1.5" strokeLinejoin="round"/>
            </svg>
          </div>
          <div>
            <h1 className="chatlist-title">Messages</h1>
            <span className="chatlist-sub">{user?.email}</span>
          </div>
        </div>
        <button className="logout-btn" onClick={handleLogout} title="Sign out">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M6 14H3C2.44772 14 2 13.5523 2 13V3C2 2.44772 2.44772 2 3 2H6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M11 11L14 8L11 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M14 8H6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          Sign out
        </button>
      </header>

      <div className="chatlist-body">
        {loading ? (
          <div className="chatlist-loading">
            <div className="spinner" />
          </div>
        ) : conversations.length === 0 ? (
          <div className="chatlist-empty animate-fade-in">
            <div className="empty-icon">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                <path d="M6 24V10C6 7.79086 7.79086 6 10 6H22C24.2091 6 26 7.79086 26 10V18C26 20.2091 24.2091 22 22 22H14L8 27L9 22H6Z" stroke="var(--text-muted)" strokeWidth="1.5" strokeLinejoin="round"/>
              </svg>
            </div>
            <p className="empty-title">No conversations yet</p>
            <p className="empty-sub">Conversations you're added to will appear here.</p>
          </div>
        ) : (
          <ul className="conversation-list">
            {conversations.map((conv, i) => (
              <li
                key={conv.id}
                className="conversation-item animate-fade-up"
                style={{ animationDelay: `${i * 50}ms` }}
                onClick={() => navigate(`/chat/${conv.id}`)}
              >
                <div className="conv-avatar">
                  {getInitials(conv.otherName)}
                  <span className="conv-avatar-dot" />
                </div>
                <div className="conv-content">
                  <div className="conv-top">
                    <span className="conv-name">{conv.otherName}</span>
                    <span className="conv-time">{timeAgo(conv.lastTime)}</span>
                  </div>
                  <div className="conv-preview">
                    {conv.isLastMine && <span className="conv-you">You: </span>}
                    <span>{conv.lastMessage}</span>
                  </div>
                </div>
                <div className="conv-arrow">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M5.5 3.5L8.5 7L5.5 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
