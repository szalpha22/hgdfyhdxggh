import { useState, useEffect } from 'react';
import { Folder, File, Save } from 'lucide-react';
import { Button } from '../components/ui/button';
import Editor from '@monaco-editor/react';
import { workspaceAPI, FileNode } from '../api/client';
import { cn } from '../lib/utils';

export function WorkspacePage() {
  const [fileTree, setFileTree] = useState<FileNode[]>([]);
  const [currentFile, setCurrentFile] = useState<string | null>(null);
  const [fileContent, setFileContent] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    loadFileTree();
  }, []);

  const loadFileTree = async () => {
    try {
      const tree = await workspaceAPI.getFileTree();
      setFileTree(tree);
    } catch (error) {
      console.error('Failed to load file tree:', error);
    }
  };

  const openFile = async (path: string) => {
    try {
      const content = await workspaceAPI.getFile(path);
      setCurrentFile(path);
      setFileContent(content.content || '');
      setHasChanges(false);
    } catch (error) {
      console.error('Failed to open file:', error);
    }
  };

  const saveFile = async () => {
    if (!currentFile) return;
    
    setIsSaving(true);
    try {
      await workspaceAPI.saveFile(currentFile, fileContent);
      setHasChanges(false);
    } catch (error) {
      console.error('Failed to save file:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditorChange = (value: string | undefined) => {
    if (value !== undefined) {
      setFileContent(value);
      setHasChanges(true);
    }
  };

  const renderFileTree = (nodes: FileNode[], depth = 0) => {
    return nodes.map((node) => (
      <div key={node.path} style={{ paddingLeft: `${depth * 16}px` }}>
        <button
          onClick={() => node.type === 'file' && openFile(node.path)}
          className={cn(
            'w-full text-left px-2 py-1 flex items-center gap-2 hover:bg-accent rounded text-sm',
            currentFile === node.path && 'bg-accent'
          )}
        >
          {node.type === 'directory' ? (
            <Folder className="w-4 h-4 text-primary" />
          ) : (
            <File className="w-4 h-4 text-muted-foreground" />
          )}
          <span>{node.name}</span>
        </button>
        {node.children && renderFileTree(node.children, depth + 1)}
      </div>
    ));
  };

  const getLanguage = (filename: string) => {
    const ext = filename.split('.').pop()?.toLowerCase();
    const langMap: Record<string, string> = {
      ts: 'typescript',
      tsx: 'typescript',
      js: 'javascript',
      jsx: 'javascript',
      json: 'json',
      py: 'python',
      md: 'markdown',
      css: 'css',
      html: 'html',
      go: 'go',
      rs: 'rust',
      java: 'java',
      cpp: 'cpp',
      c: 'c',
      php: 'php',
    };
    return langMap[ext || ''] || 'plaintext';
  };

  return (
    <div className="flex h-full">
      <aside className="w-64 border-r border-border flex flex-col">
        <div className="px-4 py-3 border-b border-border">
          <h2 className="font-semibold">Workspace</h2>
          <p className="text-xs text-muted-foreground">Browse and edit files</p>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {renderFileTree(fileTree)}
        </div>
      </aside>

      <div className="flex-1 flex flex-col">
        {currentFile ? (
          <>
            <div className="px-4 py-2 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <File className="w-4 h-4" />
                <span className="text-sm font-medium">{currentFile.split('/').pop()}</span>
                {hasChanges && <span className="text-xs text-muted-foreground">(modified)</span>}
              </div>
              <Button
                onClick={saveFile}
                disabled={!hasChanges || isSaving}
                size="sm"
              >
                <Save className="w-4 h-4 mr-2" />
                {isSaving ? 'Saving...' : 'Save'}
              </Button>
            </div>
            <div className="flex-1">
              <Editor
                height="100%"
                language={getLanguage(currentFile)}
                value={fileContent}
                onChange={handleEditorChange}
                theme="vs-dark"
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  lineNumbers: 'on',
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                }}
              />
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <File className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>Select a file to edit</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
