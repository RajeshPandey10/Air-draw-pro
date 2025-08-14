import React from 'react'
import { useAirDrawStore } from '../../../store/airdraw-store'
import { useCamera } from '../../../hooks/useCamera'
import { Button } from '../../../components/ui/button'
import { Slider } from '../../../components/ui/slider'
import { Switch } from '../../../components/ui/switch'
import { Label } from '../../../components/ui/label'
import {
  Camera,
  Upload,
  Monitor,
  RotateCcw,
  Grid3X3,
  Palette,
  Settings
} from 'lucide-react'


export function DrawingControls() {
  const {
    camera,
    brushSize,
    brushColor,
    showGrid,
    actions
  } = useAirDrawStore()
  
  const { startCamera, uploadFile, switchToDrawingBoard } = useCamera()

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      uploadFile(file)
    }
  }

  return (
    <div className="floating-panel p-4 space-y-4 min-w-[280px]">
      {/* Camera Controls */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium">Camera & Input</h3>
        
        <div className="grid grid-cols-3 gap-2">
          <Button
            size="sm"
            variant={camera.isActive ? "default" : "outline"}
            onClick={() => startCamera()}
            className="flex flex-col gap-1 h-12"
          >
            <Camera className="h-4 w-4" />
            <span className="text-xs">Camera</span>
          </Button>
          
          <Button
            size="sm"
            variant="outline"
            onClick={() => document.getElementById('file-upload')?.click()}
            className="flex flex-col gap-1 h-12"
          >
            <Upload className="h-4 w-4" />
            <span className="text-xs">Upload</span>
          </Button>
          
          <Button
            size="sm"
            variant={!camera.isActive ? "default" : "outline"}
            onClick={switchToDrawingBoard}
            className="flex flex-col gap-1 h-12"
          >
            <Monitor className="h-4 w-4" />
            <span className="text-xs">Board</span>
          </Button>
        </div>

        <input
          id="file-upload"
          type="file"
          accept="image/*,video/*"
          onChange={handleFileUpload}
          className="hidden"
        />

        {camera.error && (
          <div className="text-xs text-destructive bg-destructive/10 p-2 rounded">
            {camera.error}
          </div>
        )}
      </div>

      {/* Quick Settings */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium">Quick Settings</h3>
        
        {/* Brush Size */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-xs">Brush Size</Label>
            <span className="text-xs text-muted-foreground">{brushSize}px</span>
          </div>
          <Slider
            value={[brushSize]}
            onValueChange={([value]) => actions.setBrushSize(value)}
            min={1}
            max={60}
            step={1}
            className="w-full"
          />
        </div>

        {/* Color Picker */}
        <div className="flex items-center gap-2">
          <Label className="text-xs">Color</Label>
          <input
            type="color"
            value={brushColor}
            onChange={(e) => actions.setBrushColor(e.target.value)}
            className="w-8 h-8 rounded border border-border cursor-pointer"
          />
          <div 
            className="w-8 h-8 rounded border border-border"
            style={{ backgroundColor: brushColor }}
          />
        </div>

        {/* Toggles */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-xs">Mirror Mode</Label>
            <Switch
              checked={camera.isMirrored}
              onCheckedChange={actions.toggleMirror}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <Label className="text-xs">Show Grid</Label>
            <Switch
              checked={showGrid}
              onCheckedChange={actions.toggleGrid}
            />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={actions.undo}
          className="flex items-center gap-1"
        >
          <RotateCcw className="h-3 w-3" />
          <span className="text-xs">Undo</span>
        </Button>
        
        <Button
          size="sm"
          variant="outline"
          onClick={actions.clearCanvas}
          className="flex items-center gap-1"
        >
          <Settings className="h-3 w-3" />
          <span className="text-xs">Clear</span>
        </Button>
      </div>

      {/* Instructions */}
      {camera.isActive && camera.mode === 'hand-tracking' && (
        <div className="text-xs text-muted-foreground bg-muted/20 p-2 rounded">
          <strong>Tip:</strong> Pinch thumb + index finger to draw
        </div>
      )}
    </div>
  )
}