import { useState, useRef, useEffect } from 'react';
import { Send, ChevronLeft, ChevronRight, Bot, User } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { cn } from '../lib/utils';
import { createWebSocket, ChatMessage } from '../api/client';

export function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showAgentPipeline, setShowAgentPipeline] = useState(false);
  const [agentMessages, setAgentMessages] = useState<ChatMessage[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    wsRef.current = createWebSocket((data) => {
      if (data.type === 'agent_update') {
        setAgentMessages((prev) => [...prev, {
          role: 'agent',
          content: data.content,
          agent: data.agent,
          timestamp: new Date().toISOString(),
        }]);
      } else if (data.type === 'response' || data.type === 'stream') {
        setMessages((prev) => {
          const lastMsg = prev[prev.length - 1];
          if (lastMsg && lastMsg.role === 'assistant') {
            return [
              ...prev.slice(0, -1),
              { ...lastMsg, content: lastMsg.content + (data.content || '') }
            ];
          } else {
            return [...prev, {
              role: 'assistant',
              content: data.content || '',
              timestamp: new Date().toISOString(),
            }];
          }
        });
        if (data.type === 'response') {
          setIsLoading(false);
        }
      } else if (data.type === 'error') {
        setMessages((prev) => [...prev, {
          role: 'assistant',
          content: `Error: ${data.error}`,
          timestamp: new Date().toISOString(),
        }]);
        setIsLoading(false);
      }
    });

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      role: 'user',
      content: input,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'chat',
        message: input,
      }));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex h-full">
      <div className={cn(
        'flex-1 flex flex-col transition-all duration-300',
        showAgentPipeline ? 'pr-80' : ''
      )}>
        <header className="border-b border-border px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">TITAN++ Ultra</h1>
            <p className="text-sm text-muted-foreground">Autonomous AI Development System</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAgentPipeline(!showAgentPipeline)}
          >
            {showAgentPipeline ? (
              <>
                <ChevronRight className="w-4 h-4 mr-2" />
                Hide Pipeline
              </>
            ) : (
              <>
                <ChevronLeft className="w-4 h-4 mr-2" />
                Show Pipeline
              </>
            )}
          </Button>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <Bot className="w-16 h-16 text-muted-foreground mb-4" />
              <h2 className="text-xl font-semibold mb-2">Welcome to TITAN++ Ultra</h2>
              <p className="text-muted-foreground max-w-md">
                Send a message to start. The AI will automatically route your request
                to the appropriate agents for code generation, refactoring, debugging, and more.
              </p>
            </div>
          )}

          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={cn(
                'flex gap-3',
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              )}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                  <Bot className="w-5 h-5 text-primary-foreground" />
                </div>
              )}
              <div
                className={cn(
                  'max-w-[80%] rounded-lg px-4 py-2',
                  msg.role === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-secondary-foreground'
                )}
              >
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center flex-shrink-0">
                  <User className="w-5 h-5 text-accent-foreground" />
                </div>
              )}
            </div>
          ))}
          {isLoading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                <Bot className="w-5 h-5 text-primary-foreground" />
              </div>
              <div className="bg-secondary rounded-lg px-4 py-2">
                <div className="flex gap-1">
                  <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="border-t border-border px-6 py-4">
          <div className="flex gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Send a message to TITAN++..."
              className="resize-none"
              rows={3}
            />
            <Button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              size="icon"
              className="h-full"
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      {showAgentPipeline && (
        <div className="absolute right-0 top-0 bottom-0 w-80 bg-card border-l border-border flex flex-col">
          <div className="px-4 py-3 border-b border-border">
            <h3 className="font-semibold">Agent Pipeline</h3>
            <p className="text-xs text-muted-foreground">Real-time agent activity</p>
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-2 space-y-2">
            {agentMessages.map((msg, idx) => (
              <div key={idx} className="text-sm">
                <div className="font-medium text-primary">{msg.agent}</div>
                <div className="text-muted-foreground">{msg.content}</div>
              </div>
            ))}
            {agentMessages.length === 0 && (
              <p className="text-sm text-muted-foreground text-center mt-4">
                No agent activity yet
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
