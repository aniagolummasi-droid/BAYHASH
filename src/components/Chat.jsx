import { useState } from 'react';
import { MessageCircle, Sparkles } from 'lucide-react';
import api from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';

export default function Chat() {
  const { token } = useAuth();
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const [lines, setLines] = useState([{ from: 'bot', text: 'Hi! Ask about your account, deposits, plans or transaction history.' }]);
  const [busy, setBusy] = useState(false);

  async function send(event) {
    event.preventDefault();
    if (!msg.trim()) return;
    const text = msg;
    setMsg('');
    setLines((items) => [...items, { from: 'you', text }]);
    if (!token) {
      setLines((items) => [...items, { from: 'bot', text: 'Sign in to get help with your account.' }]);
      return;
    }
    setBusy(true);
    try {
      const response = await api.post('/agent/chat', { message: text });
      setLines((items) => [...items, { from: 'bot', text: response.data.reply }]);
    } catch {
      setLines((items) => [...items, { from: 'bot', text: 'I could not reach the assistant right now.' }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {open && <div className="chat-box"><div className="chat-head"><span><Sparkles/> BAYHASH AI</span><button onClick={() => setOpen(false)}>×</button></div><div className="chat-lines">{lines.map((line, index) => <div key={index} className={`bubble ${line.from}`}>{line.text}</div>)}</div><form onSubmit={send}><input value={msg} onChange={(event) => setMsg(event.target.value)} placeholder="Ask about your account…"/><button className="btn gold small" disabled={busy}>Send</button></form><small>Account information and guidance</small></div>}
      <button className="chat-fab" onClick={() => setOpen(!open)} aria-label="Open BAYHASH assistant"><MessageCircle/></button>
    </>
  );
}
