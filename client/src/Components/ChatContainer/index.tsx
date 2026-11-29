import { useEffect, useRef, useState, type FormEvent } from 'react';
import { io, type Socket } from 'socket.io-client';
import { Send } from 'lucide-react';
import Button from '../../Shared/Button';
import { API_BASE_URL } from '../../Services/AxiosClient';
import { useAuthStore } from '../../Store/useAuthStore';
import type { ChatMessage } from '../../types';

export function ChatContainer() {
  const user = useAuthStore((state) => state.user);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [connected, setConnected] = useState(false);

  const socketRef = useRef<Socket | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  // Connect socket lazily ONLY while /chat is mounted (Vercel bundle-conditional)
  useEffect(() => {
    const socket = io(API_BASE_URL, {
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    const handleConnect = () => setConnected(true);
    const handleDisconnect = () => setConnected(false);
    const handleIncoming = (incoming: ChatMessage) => {
      setMessages((prev) => [...prev, incoming]);
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('message', handleIncoming);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('message', handleIncoming);
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages.length]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || !user?._id) return;

    const outgoing: ChatMessage = {
      body: trimmed,
      from: user._id,
    };

    setMessages((prev) => [...prev, outgoing]);
    setDraft('');
    socketRef.current?.emit('message', outgoing);
  };

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-4 flex items-center justify-between border-b border-hairline pb-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">
            Support chat
          </h1>
          <p className="mt-0.5 text-xs text-muted">
            Real-time channel with store operators and members.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs text-muted">
          <span
            className={`h-2 w-2 rounded-full ${
              connected ? 'bg-ok' : 'bg-muted'
            }`}
          />
          {connected ? 'Connected' : 'Offline'}
        </span>
      </div>

      <section className="flex h-[28rem] flex-col rounded-md border border-hairline bg-surface">
        <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
          {messages.length === 0 ? (
            <div className="flex h-full items-center justify-center text-center text-sm text-muted">
              Send a message below to start a live conversation.
            </div>
          ) : (
            messages.map((msg, idx) => {
              const isMine = msg.from === user?._id;
              return (
                <div
                  key={idx}
                  className={`flex flex-col ${
                    isMine ? 'items-end' : 'items-start'
                  }`}
                >
                  <span className="mb-1 text-[11px] text-muted">
                    {isMine ? 'You' : `User ${msg.from.slice(-6)}`}
                  </span>
                  <div
                    className={`max-w-[80%] rounded-md px-3.5 py-2 text-sm ${
                      isMine
                        ? 'bg-accent text-white'
                        : 'border border-hairline bg-subtle text-ink'
                    }`}
                  >
                    {msg.body}
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 border-t border-hairline p-3"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write a message..."
            aria-label="Message text"
            className="h-10 flex-1 rounded-md border border-hairline bg-canvas px-3 text-sm text-ink placeholder:text-muted focus:border-accent focus:bg-surface focus:outline-none"
          />
          <Button
            type="submit"
            variant="primary"
            disabled={!draft.trim()}
            size="md"
          >
            <Send className="h-4 w-4" />
            Send
          </Button>
        </form>
      </section>
    </main>
  );
}

export default ChatContainer;
