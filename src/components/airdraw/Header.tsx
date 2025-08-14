import React from 'react'
import { useAirDrawStore } from '../../store/airdraw-store'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import {
  Layers,
  Settings,
  Download,
  Palette,
  Maximize,
  Minimize,
  Camera,
  CameraOff,
  Users,
  CircleDot,
  Square
} from 'lucide-react'

export function Header() {
  const {
    isPanelOpen,
    activePanel,
    isFullscreen,
    camera,
    session,
    isTeachingMode,
    actions
  } = useAirDrawStore()

  return (
    <header className="h-14 border-b border-border bg-card/50 backdrop-blur-sm flex items-center justify-between px-4">
      {/* Logo and Title */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
            <Palette className="h-4 w-4 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-semibold gradient-text">AirDraw Pro</h1>
            <p className="text-xs text-muted-foreground">
              Professional Teaching Whiteboard
            </p>
          </div>
        </div>
        
        {/* Session Info */}
        {isTeachingMode && session && (
          <div className="flex items-center gap-2 ml-4">
            <Badge variant="default" className="animate-pulse">
              <CircleDot className="h-3 w-3 mr-1" />
              Live Session
            </Badge>
            <span className="text-sm text-muted-foreground">
              {session.title}
            </span>
            <Badge variant="secondary">
              <Users className="h-3 w-3 mr-1" />
              {session.participants}
            </Badge>
          </div>
        )}
      </div>

      {/* Status Indicators */}
      <div className="flex items-center gap-2">
        {/* Camera Status */}
        <div className="flex items-center gap-2">
          {camera.isActive ? (
            <Badge variant="default" className="text-xs">
              <Camera className="h-3 w-3 mr-1" />
              {camera.mode === 'hand-tracking' ? 'Hand Tracking' : 'Camera Active'}
            </Badge>
          ) : (
            <Badge variant="secondary" className="text-xs">
              <CameraOff className="h-3 w-3 mr-1" />
              Drawing Board
            </Badge>
          )}
        </div>

        {/* Auto-save indicator */}
        <Badge variant="outline" className="text-xs">
          Auto-saved
        </Badge>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        {/* Panel Toggle Buttons */}
        <div className="flex items-center border border-border rounded-lg p-1">
          <Button
            variant={activePanel === 'tools' && isPanelOpen ? 'default' : 'ghost'}
            size="sm"
            onClick={() => actions.togglePanel('tools')}
            className="h-8 px-3"
          >
            <Palette className="h-4 w-4" />
          </Button>
          
          <Button
            variant={activePanel === 'layers' && isPanelOpen ? 'default' : 'ghost'}
            size="sm"
            onClick={() => actions.togglePanel('layers')}
            className="h-8 px-3"
          >
            <Layers className="h-4 w-4" />
          </Button>
          
          <Button
            variant={activePanel === 'export' && isPanelOpen ? 'default' : 'ghost'}
            size="sm"
            onClick={() => actions.togglePanel('export')}
            className="h-8 px-3"
          >
            <Download className="h-4 w-4" />
          </Button>
          
          <Button
            variant={activePanel === 'settings' && isPanelOpen ? 'default' : 'ghost'}
            size="sm"
            onClick={() => actions.togglePanel('settings')}
            className="h-8 px-3"
          >
            <Settings className="h-4 w-4" />
          </Button>
        </div>

        {/* Teaching Session Controls */}
        {!isTeachingMode ? (
          <Button
            onClick={() => actions.startTeachingSession('New Teaching Session')}
            className="bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90"
          >
            <Users className="h-4 w-4 mr-2" />
            Start Teaching
          </Button>
        ) : (
          <Button
            variant="destructive"
            onClick={actions.endTeachingSession}
          >
            <Square className="h-4 w-4 mr-2" />
            End Session
          </Button>
        )}

        {/* Fullscreen Toggle */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => actions.setFullscreen(!isFullscreen)}
          className="h-8 w-8 p-0"
        >
          {isFullscreen ? (
            <Minimize className="h-4 w-4" />
          ) : (
            <Maximize className="h-4 w-4" />
          )}
        </Button>
      </div>
    </header>
  )
}
