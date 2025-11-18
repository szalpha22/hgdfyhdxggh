import { useState, useEffect, useRef } from 'react';
import { Terminal, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { createWebSocket } from '../api/client';

interface LogEntry {
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  source?: string;
}

export function LogsPage() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const logsEndRef = useRef<HTMLDivElement>(null);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    wsRef.current = createWebSocket((data) => {
      if (data.type === 'log') {
        const newLog: LogEntry = {
          timestamp: new Date().toISOString(),
          level: data.level || 'info',
          message: data.message,
          source: data.source,
        };
        setLogs((prev) => [...prev, newLog]);
      }
    });

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const clearLogs = () => {
    setLogs([]);
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'error':
        return 'text-red-500';
      case 'warn':
        return 'text-yellow-500';
      case 'debug':
        return 'text-blue-500';
      default:
        return 'text-green-500';
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  return (
    <div className="flex flex-col h-full">
      <header className="border-b border-border px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">System Logs</h1>
          <p className="text-sm text-muted-foreground">Real-time system and agent activity</p>
        </div>
        <Button variant="outline" size="sm" onClick={clearLogs}>
          <Trash2 className="w-4 h-4 mr-2" />
          Clear Logs
        </Button>
      </header>

      <div className="flex-1 overflow-y-auto bg-black/50 font-mono text-sm">
        <div className="p-4 space-y-1">
          {logs.length === 0 && (
            <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
              <Terminal className="w-12 h-12 mb-2 opacity-50" />
              <p>No logs yet. Logs will appear here in real-time.</p>
            </div>
          )}
          {logs.map((log, idx) => (
            <div key={idx} className="flex gap-4">
              <span className="text-muted-foreground shrink-0">
                [{formatTime(log.timestamp)}]
              </span>
              <span className={`${getLevelColor(log.level)} uppercase shrink-0 w-12`}>
                {log.level}
              </span>
              {log.source && (
                <span className="text-primary shrink-0">[{log.source}]</span>
              )}
              <span className="text-foreground break-all">{log.message}</span>
            </div>
          ))}
          <div ref={logsEndRef} />
        </div>
      </div>

      <footer className="border-t border-border px-6 py-2 text-xs text-muted-foreground">
        {logs.length} log entries
      </footer>
    </div>
  );
}
