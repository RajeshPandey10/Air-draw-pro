import React, { forwardRef } from 'react'
import { cn } from '../../../lib/utils'

interface DrawingCanvasProps extends React.CanvasHTMLAttributes<HTMLCanvasElement> {
  onPointerDown: (e: React.PointerEvent) => void
  onPointerMove: (e: React.PointerEvent) => void
  onPointerUp: () => void
}

export const DrawingCanvas = forwardRef<HTMLCanvasElement, DrawingCanvasProps>(
  ({ onPointerDown, onPointerMove, onPointerUp, className, ...props }, ref) => {
    return (
      <canvas
        ref={ref}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        onPointerCancel={onPointerUp}
        onContextMenu={(e) => e.preventDefault()}
        className={cn("touch-none", className)}
        {...props}
      />
    )
  }
)

DrawingCanvas.displayName = 'DrawingCanvas'