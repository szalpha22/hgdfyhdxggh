import { useState, useEffect } from 'react';
import { Settings, Save } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { settingsAPI } from '../api/client';

interface Settings {
  DEEPSEEK_ENDPOINT: string;
  DEEPSEEK_MODEL: string;
  SANDBOX_ENABLED: boolean;
  CHECKPOINT_DIR: string;
  WORKSPACE_DIR: string;
}

export function SettingsPage() {
  const [settings, setSettings] = useState<Settings>({
    DEEPSEEK_ENDPOINT: '',
    DEEPSEEK_MODEL: 'deepseek-coder',
    SANDBOX_ENABLED: true,
    CHECKPOINT_DIR: './checkpoints',
    WORKSPACE_DIR: './workspace',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await settingsAPI.get();
      setSettings(data);
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  const saveSettings = async () => {
    setIsSaving(true);
    try {
      await settingsAPI.update(settings);
      setHasChanges(false);
      alert('Settings saved successfully!');
    } catch (error) {
      console.error('Failed to save settings:', error);
      alert('Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const updateSetting = (key: keyof Settings, value: any) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <header className="border-b border-border px-6 py-4">
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-muted-foreground">Configure TITAN++ Ultra system</p>
      </header>

      <div className="flex-1 p-6">
        <div className="max-w-2xl space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>DeepSeek Configuration</CardTitle>
              <CardDescription>Configure the DeepSeek AI backend</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">API Endpoint</label>
                <Input
                  value={settings.DEEPSEEK_ENDPOINT}
                  onChange={(e) => updateSetting('DEEPSEEK_ENDPOINT', e.target.value)}
                  placeholder="http://localhost:8000/v1/chat/completions"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  The URL endpoint for DeepSeek API
                </p>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Model Name</label>
                <Input
                  value={settings.DEEPSEEK_MODEL}
                  onChange={(e) => updateSetting('DEEPSEEK_MODEL', e.target.value)}
                  placeholder="deepseek-coder"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  The DeepSeek model to use
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>System Directories</CardTitle>
              <CardDescription>Configure workspace and checkpoint storage</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Checkpoint Directory</label>
                <Input
                  value={settings.CHECKPOINT_DIR}
                  onChange={(e) => updateSetting('CHECKPOINT_DIR', e.target.value)}
                  placeholder="./checkpoints"
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Workspace Directory</label>
                <Input
                  value={settings.WORKSPACE_DIR}
                  onChange={(e) => updateSetting('WORKSPACE_DIR', e.target.value)}
                  placeholder="./workspace"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Sandbox Execution</CardTitle>
              <CardDescription>Docker sandbox for code execution</CardDescription>
            </CardHeader>
            <CardContent>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.SANDBOX_ENABLED}
                  onChange={(e) => updateSetting('SANDBOX_ENABLED', e.target.checked)}
                  className="w-4 h-4"
                />
                <span className="text-sm">Enable sandbox execution</span>
              </label>
              <p className="text-xs text-muted-foreground mt-2">
                Run generated code in isolated Docker containers
              </p>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={loadSettings}
              disabled={!hasChanges}
            >
              Reset
            </Button>
            <Button
              onClick={saveSettings}
              disabled={!hasChanges || isSaving}
            >
              <Save className="w-4 h-4 mr-2" />
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
