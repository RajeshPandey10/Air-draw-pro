import React from 'react'
import { useAirDrawStore } from '../../../store/airdraw-store'
import { Button } from '../../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card'
import { Slider } from '../../../components/ui/slider'
import { Label } from '../../../components/ui/label'
import { Separator } from '../../../components/ui/separator'
import { Badge } from '../../../components/ui/badge'
import {
  Pen,
  Highlighter,
  Eraser,
  Zap,
  Type,
  MousePointer,
  Square,
  Circle,
  ArrowRight,
  Minus,
  Undo,
  Redo,
  Trash2,
  Palette
} from 'lucide-react'
import { cn } from '../../../lib/utils'
import type { DrawingTool } from '../../../types'

const tools: Array<{
  id: DrawingTool
  icon: React.ComponentType<any>
  label: string
  shortcut: string
}> = [
  { id: 'pen', icon: Pen, label: 'Pen', shortcut: 'P' },
  { id: 'highlighter', icon: Highlighter, label: 'Highlighter', shortcut: 'H' },
  { id: 'eraser', icon: Eraser, label: 'Eraser', shortcut: 'E' },
  { id: 'laser', icon: Zap, label: 'Laser Pointer', shortcut: 'L' },
  { id: 'text', icon: Type, label: 'Text', shortcut: 'T' },
  { id: 'select', icon: MousePointer, label: 'Select', shortcut: 'S' },
  { id: 'rectangle', icon: Square, label: 'Rectangle', shortcut: 'R' },
  { id: 'circle', icon: Circle, label: 'Circle', shortcut: 'C' },
  { id: 'arrow', icon: ArrowRight, label: 'Arrow', shortcut: 'A' },
  { id: 'line', icon: Minus, label: 'Line', shortcut: 'I' },
]

const colorPresets = [
  '#10b981', // emerald
  '#3b82f6', // blue
  '#ef4444', // red
  '#f59e0b', // amber
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#84cc16', // lime
  '#f97316', // orange
  '#6366f1', // indigo
  '#ffffff', // white
  '#000000', // black
]

export function ToolPanel() {
  const {
    selectedTool,
    brushSize,
    brushColor,
    brushOpacity,
    undoStack,
    redoStack,
    actions
  } = useAirDrawStore()

  return (
    <div className="p-4 space-y-6">
      {/* Drawing Tools */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Drawing Tools</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {tools.map((tool) => {
              const Icon = tool.icon
              const isActive = selectedTool === tool.id
              
              return (
                <Button
                  key={tool.id}
                  variant={isActive ? "default" : "outline"}
                  size="sm"
                  className={cn(
                    "h-12 flex flex-col gap-1 relative",
                    isActive && "bg-primary text-primary-foreground"
                  )}
                  onClick={() => actions.setTool(tool.id)}
                >
                  <Icon className="h-4 w-4" />
                  <span className="text-xs">{tool.label}</span>
                  <Badge 
                    variant="secondary" 
                    className="absolute -top-1 -right-1 h-4 w-4 p-0 text-xs"
                  >
                    {tool.shortcut}
                  </Badge>
                </Button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Brush Settings */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Brush Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Brush Size */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm">Size</Label>
              <span className="text-sm text-muted-foreground">{brushSize}px</span>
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

          {/* Brush Opacity */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm">Opacity</Label>
              <span className="text-sm text-muted-foreground">{Math.round(brushOpacity * 100)}%</span>
            </div>
            <Slider
              value={[brushOpacity * 100]}
              onValueChange={([value]) => actions.setBrushOpacity(value / 100)}
              min={10}
              max={100}
              step={5}
              className="w-full"
            />
          </div>

          {/* Color Picker */}
          <div className="space-y-2">
            <Label className="text-sm">Color</Label>
            <div className="flex items-center gap-2">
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
            
            {/* Color Presets */}
            <div className="grid grid-cols-6 gap-1 mt-2">
              {colorPresets.map((color) => (
                <button
                  key={color}
                  className={cn(
                    "w-6 h-6 rounded border-2 cursor-pointer transition-all",
                    brushColor === color 
                      ? "border-primary scale-110" 
                      : "border-border hover:scale-105"
                  )}
                  style={{ backgroundColor: color }}
                  onClick={() => actions.setBrushColor(color)}
                />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={actions.undo}
              disabled={undoStack.length === 0}
              className="flex flex-col gap-1 h-12"
            >
              <Undo className="h-4 w-4" />
              <span className="text-xs">Undo</span>
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={actions.redo}
              disabled={redoStack.length === 0}
              className="flex flex-col gap-1 h-12"
            >
              <Redo className="h-4 w-4" />
              <span className="text-xs">Redo</span>
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={actions.clearCanvas}
              className="flex flex-col gap-1 h-12 text-destructive hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
              <span className="text-xs">Clear</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Teaching Tools */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Teaching Tools</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Button variant="outline" size="sm" className="w-full justify-start">
            <Palette className="h-4 w-4 mr-2" />
            Color Palette
          </Button>
          <Button variant="outline" size="sm" className="w-full justify-start">
            <Square className="h-4 w-4 mr-2" />
            Shapes Library
          </Button>
          <Button variant="outline" size="sm" className="w-full justify-start">
            <Type className="h-4 w-4 mr-2" />
            Text Templates
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}