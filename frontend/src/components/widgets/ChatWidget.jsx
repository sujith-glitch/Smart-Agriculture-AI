import { useState } from 'react';
import { Mic, ArrowUp } from 'lucide-react';

export default function ChatWidget() {
  const [msg, setMsg] = useState('');
  return (
    <div className="chat-widget" role="search" aria-label="Ask AI assistant">
      <input
        type="text"
        className="chat-widget-input"
        placeholder="How can I help you?"
        value={msg}
        onChange={(e) => setMsg(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && msg.trim()) {
            window.alert('Demo: "' + msg.trim() + '" — AI assistant is not connected in demo mode.');
            setMsg('');
          }
        }}
      />
      <button type="button" className="chat-mic" aria-label="Voice input">
        <Mic size={16} />
      </button>
      <button type="button" className="chat-send" aria-label="Send">
        <ArrowUp size={16} />
      </button>
    </div>
  );
}
