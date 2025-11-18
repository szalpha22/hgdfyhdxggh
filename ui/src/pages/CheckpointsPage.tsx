import { useState, useEffect } from 'react';
import { Clock, Plus, RotateCcw, GitCompare } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { checkpointAPI, Checkpoint } from '../api/client';

export function CheckpointsPage() {
  const [checkpoints, setCheckpoints] = useState<Checkpoint[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [showDiff, setShowDiff] = useState<string | null>(null);
  const [diffContent, setDiffContent] = useState<any>(null);

  useEffect(() => {
    loadCheckpoints();
  }, []);

  const loadCheckpoints = async () => {
    try {
      const data = await checkpointAPI.list();
      setCheckpoints(data);
    } catch (error) {
      console.error('Failed to load checkpoints:', error);
    }
  };

  const createCheckpoint = async () => {
    if (!newMessage.trim()) return;
    
    setIsCreating(true);
    try {
      await checkpointAPI.create(newMessage);
      setNewMessage('');
      await loadCheckpoints();
    } catch (error) {
      console.error('Failed to create checkpoint:', error);
    } finally {
      setIsCreating(false);
    }
  };

  const restoreCheckpoint = async (id: string) => {
    if (!confirm('Are you sure you want to restore this checkpoint? Current changes will be lost.')) {
      return;
    }
    
    try {
      await checkpointAPI.restore(id);
      alert('Checkpoint restored successfully!');
    } catch (error) {
      console.error('Failed to restore checkpoint:', error);
      alert('Failed to restore checkpoint');
    }
  };

  const viewDiff = async (id: string) => {
    try {
      const diff = await checkpointAPI.compare(id);
      setDiffContent(diff);
      setShowDiff(id);
    } catch (error) {
      console.error('Failed to compare checkpoint:', error);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="flex h-full">
      <div className={`flex-1 overflow-y-auto p-6 ${showDiff ? 'w-1/2' : ''}`}>
        <div className="max-w-4xl">
          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-2">Checkpoints</h1>
            <p className="text-muted-foreground">Manage version snapshots of your workspace</p>
          </div>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Create New Checkpoint</CardTitle>
              <CardDescription>Save the current state of your workspace</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Enter checkpoint message..."
                  onKeyDown={(e) => e.key === 'Enter' && createCheckpoint()}
                />
                <Button onClick={createCheckpoint} disabled={!newMessage.trim() || isCreating}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            {checkpoints.map((checkpoint) => (
              <Card key={checkpoint.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{checkpoint.message}</CardTitle>
                      <CardDescription>
                        <Clock className="w-3 h-3 inline mr-1" />
                        {formatDate(checkpoint.timestamp)}
                        {checkpoint.hash && (
                          <span className="ml-2 text-xs font-mono">
                            {checkpoint.hash.substring(0, 7)}
                          </span>
                        )}
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => viewDiff(checkpoint.id)}
                      >
                        <GitCompare className="w-4 h-4 mr-1" />
                        Diff
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => restoreCheckpoint(checkpoint.id)}
                      >
                        <RotateCcw className="w-4 h-4 mr-1" />
                        Restore
                      </Button>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>

          {checkpoints.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No checkpoints yet. Create your first checkpoint above.</p>
            </div>
          )}
        </div>
      </div>

      {showDiff && (
        <div className="w-1/2 border-l border-border p-6 overflow-y-auto">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Checkpoint Diff</h2>
            <Button variant="ghost" size="sm" onClick={() => setShowDiff(null)}>
              Close
            </Button>
          </div>
          <div className="bg-secondary rounded-lg p-4 font-mono text-sm">
            <pre className="whitespace-pre-wrap">
              {diffContent ? JSON.stringify(diffContent, null, 2) : 'Loading diff...'}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
