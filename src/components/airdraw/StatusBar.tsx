import React from 'react'
import { useAirDrawStore } from '../../store/airdraw-store'
import { Badge } from '../../components/ui/badge'
import {
  Camera,
  CameraOff,
  Hand,
  Mouse,
  Layers,
  Clock,
  Users,
  Wifi,
  WifiOff,
  Save,
  AlertCircle
} from 'lucide-react'

export function StatusBar() {
  const {
    camera,
    handTracking,
    layers,
    selectedTool,
    brushSize,
    brushColor,
    session,
    isTeachingMode
  } = useAirDrawStore()

  const activeLayer = layers.find(l => l.id === useAirDrawStore.getState().activeLayerId)
  const totalStrokes = layers.reduce((sum, layer) => sum + layer.strokes.length, 0)
  const totalAnnotations = layers.reduce((sum, layer) => sum + layer.annotations.length, 0)

  return (
    <div className="h-8 bg-muted/30 border-t border-border flex items-center justify-between px-4 text-xs">
      {/* Left Side - Camera and Input Status */}
      <div className="flex items-center gap-4">
        {/* Camera Status */}
        <div className="flex items-center gap-1">
          {camera.isActive ? (
            <>
              <Camera className="h-3 w-3 text-green-500" />
              <span className="text-muted-foreground">
                Camera: {camera.resolution.width}×{camera.resolution.height}
              </span>
            </>
          ) : (
            <>
              <CameraOff className="h-3 w-3 text-muted-foreground" />
              <span className="text-muted-foreground">Drawing Board</span>
            </>
          )}
        </div>

        {/* Hand Tracking Status */}
        {camera.isActive && (
          <div className="flex items-center gap-1">
            {handTracking.isEnabled ? (
              <>
                <Hand className="h-3 w-3 text-blue-500" />
                <span className="text-muted-foreground">
                  Hand Tracking: {Math.round(handTracking.confidence * 100)}%
                </span>
              </>
            ) : (
              <>
                <Mouse className="h-3 w-3 text-muted-foreground" />
                <span className="text-muted-foreground">Mouse Mode</span>
              </>
            )}
          </div>
        )}

        {/* Input Mode */}
        <Badge variant="outline" className="h-5 text-xs">
          {camera.mode === 'hand-tracking' ? 'Gesture' : 'Mouse'}
        </Badge>
      </div>

      {/* Center - Drawing Info */}
      <div className="flex items-center gap-4">
        {/* Current Tool */}
        <div className="flex items-center gap-1">
          <span className="text-muted-foreground">Tool:</span>
          <span className="font-medium capitalize">{selectedTool}</span>
          <div 
            className="w-3 h-3 rounded border border-border"
            style={{ backgroundColor: brushColor }}
          />
          <span className="text-muted-foreground">{brushSize}px</span>
        </div>

        {/* Layer Info */}
        <div className="flex items-center gap-1">
          <Layers className="h-3 w-3" />
          <span className="text-muted-foreground">
            {activeLayer?.name} ({layers.length} layers)
          </span>
        </div>

        {/* Content Stats */}
        <div className="flex items-center gap-1">
          <span className="text-muted-foreground">
            {totalStrokes} strokes, {totalAnnotations} notes
          </span>
        </div>
      </div>

      {/* Right Side - Session and System Status */}
           <div className="flex items-center gap-4">
        {/* Teaching Session Status */}
        {isTeachingMode && session ? (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              <span className="text-muted-foreground">Live Session</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              <span className="text-muted-foreground">{session.participants}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span className="text-muted-foreground">
                {Math.floor((Date.now() - session.startTime.getTime()) / 60000)}m
              </span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-1">
            <span className="text-muted-foreground">Ready to teach</span>
          </div>
        )}

        {/* Connection Status */}
        <div className="flex items-center gap-1">
          {navigator.onLine ? (
            <>
              <Wifi className="h-3 w-3 text-green-500" />
              <span className="text-muted-foreground">Online</span>
            </>
          ) : (
            <>
              <WifiOff className="h-3 w-3 text-red-500" />
              <span className="text-muted-foreground">Offline</span>
            </>
          )}
        </div>

        {/* Auto-save Status */}
        <div className="flex items-center gap-1">
          <Save className="h-3 w-3 text-green-500" />
          <span className="text-muted-foreground">Auto-saved</span>
        </div>

        {/* Error Indicator */}
        {camera.error && (
          <div className="flex items-center gap-1">
            <AlertCircle className="h-3 w-3 text-yellow-500" />
            <span className="text-muted-foreground">Camera issue</span>
          </div>
        )}
      </div>
    </div>
  )
}