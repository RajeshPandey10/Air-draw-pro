import React from "react";
import { useAirDrawStore } from "../../../store/airdraw-store";
import { Button } from "../../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { Switch } from "../../../components/ui/switch";
import { Label } from "../../../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import { Slider } from "../../../components/ui/slider";
import { Separator } from "../../../components/ui/separator";
import {
  Monitor,
  Moon,
  Sun,
  Globe,
  Save,
  Keyboard,
  Camera,
  Hand,
  Palette,
  Grid3X3,
  RotateCcw,
  Download,
} from "lucide-react";
import { useTheme } from "../../../components/theme-provider";

export function SettingsPanel() {
  const { settings, camera, handTracking, showGrid, gridSize, actions } =
    useAirDrawStore();

  const { theme, setTheme } = useTheme();

  return (
    <div className="p-4 space-y-6">
      {/* Appearance */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Palette className="h-4 w-4" />
            Appearance
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Theme</Label>
            <Select value={theme} onValueChange={setTheme}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="light">
                  <div className="flex items-center gap-2">
                    <Sun className="h-4 w-4" />
                    Light
                  </div>
                </SelectItem>
                <SelectItem value="dark">
                  <div className="flex items-center gap-2">
                    <Moon className="h-4 w-4" />
                    Dark
                  </div>
                </SelectItem>
                <SelectItem value="system">
                  <div className="flex items-center gap-2">
                    <Monitor className="h-4 w-4" />
                    System
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Language</Label>
            <Select
              value={settings.language}
              onValueChange={(value) =>
                actions.updateSettings({ language: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">🇺🇸 English</SelectItem>
                <SelectItem value="es">🇪🇸 Español</SelectItem>
                <SelectItem value="fr">🇫🇷 Français</SelectItem>
                <SelectItem value="de">🇩🇪 Deutsch</SelectItem>
                <SelectItem value="zh">🇨🇳 中文</SelectItem>
                <SelectItem value="ja">🇯🇵 日本語</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="show-grid">Show Grid</Label>
            <Switch
              id="show-grid"
              checked={showGrid}
              onCheckedChange={actions.toggleGrid}
            />
          </div>

          {showGrid && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Grid Size</Label>
                <span className="text-sm text-muted-foreground">
                  {gridSize}px
                </span>
              </div>
              <Slider
                value={[gridSize]}
                onValueChange={([value]) => {
                  // This would need to be implemented in the store
                  // actions.setGridSize(value)
                }}
                min={10}
                max={50}
                step={5}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Camera & Hand Tracking */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Camera className="h-4 w-4" />
            Camera & Hand Tracking
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="mirror-mode">Mirror Mode</Label>
            <Switch
              id="mirror-mode"
              checked={camera.isMirrored}
              onCheckedChange={actions.toggleMirror}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="hand-tracking">Hand Tracking</Label>
            <Switch
              id="hand-tracking"
              checked={handTracking.isEnabled}
              onCheckedChange={(checked) =>
                actions.setHandTrackingState({ isEnabled: checked })
              }
            />
          </div>

          {handTracking.isEnabled && (
            <>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Detection Confidence</Label>
                  <span className="text-sm text-muted-foreground">
                    {Math.round(handTracking.confidence * 100)}%
                  </span>
                </div>
                <Slider
                  value={[handTracking.confidence * 100]}
                  onValueChange={([value]) =>
                    actions.setHandTrackingState({ confidence: value / 100 })
                  }
                  min={50}
                  max={95}
                  step={5}
                />
              </div>

              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => {
                  // Implement calibration
                  actions.setHandTrackingState({ isCalibrated: true });
                }}
              >
                <Hand className="h-4 w-4 mr-2" />
                Calibrate Hand Tracking
              </Button>
            </>
          )}

          <div className="space-y-2">
            <Label>Camera Resolution</Label>
            <Select
              value={`${camera.resolution.width}x${camera.resolution.height}`}
              onValueChange={(value) => {
                const [width, height] = value.split("x").map(Number);
                actions.setCameraState({
                  resolution: { width, height },
                });
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="640x480">640×480 (VGA)</SelectItem>
                <SelectItem value="1280x720">1280×720 (HD)</SelectItem>
                <SelectItem value="1920x1080">1920×1080 (Full HD)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Drawing Settings */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Palette className="h-4 w-4" />
            Drawing
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="smoothing">Stroke Smoothing</Label>
            <Switch
              id="smoothing"
              checked={settings.smoothing}
              onCheckedChange={(checked) =>
                actions.updateSettings({ smoothing: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="pressure">Pressure Sensitivity</Label>
            <Switch
              id="pressure"
              checked={settings.pressureSensitivity}
              onCheckedChange={(checked) =>
                actions.updateSettings({ pressureSensitivity: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="auto-save">Auto Save</Label>
            <Switch
              id="auto-save"
              checked={settings.autoSave}
              onCheckedChange={(checked) =>
                actions.updateSettings({ autoSave: checked })
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Keyboard Shortcuts */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Keyboard className="h-4 w-4" />
            Keyboard Shortcuts
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Undo</span>
              <kbd className="px-2 py-1 bg-muted rounded text-xs">Ctrl+Z</kbd>
            </div>
            <div className="flex justify-between">
              <span>Redo</span>
              <kbd className="px-2 py-1 bg-muted rounded text-xs">Ctrl+Y</kbd>
            </div>
            <div className="flex justify-between">
              <span>Clear Canvas</span>
              <kbd className="px-2 py-1 bg-muted rounded text-xs">
                Ctrl+Shift+C
              </kbd>
            </div>
            <div className="flex justify-between">
              <span>Toggle Grid</span>
              <kbd className="px-2 py-1 bg-muted rounded text-xs">Ctrl+G</kbd>
            </div>
            <div className="flex justify-between">
              <span>Fullscreen</span>
              <kbd className="px-2 py-1 bg-muted rounded text-xs">F11</kbd>
            </div>
          </div>

          <Button variant="outline" size="sm" className="w-full">
            Customize Shortcuts
          </Button>
        </CardContent>
      </Card>

      {/* Data & Privacy */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Save className="h-4 w-4" />
            Data & Privacy
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button variant="outline" size="sm" className="w-full justify-start">
            <Download className="h-4 w-4 mr-2" />
            Export Settings
          </Button>

          <Button variant="outline" size="sm" className="w-full justify-start">
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset to Defaults
          </Button>

          <Separator />

          <div className="text-xs text-muted-foreground">
            <p>
              Your drawings and settings are stored locally on your device. No
              data is sent to external servers.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
