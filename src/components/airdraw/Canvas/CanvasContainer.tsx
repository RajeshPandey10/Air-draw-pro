import React, { useRef, useEffect } from "react";
import { useAirDrawStore } from "../../../store/airdraw-store";
import { useDrawing } from "../../../hooks/useDrawing";
import { DrawingCanvas } from "./DrawingCanvas";
import { TextLayer } from "./TextLayer";
import { GridOverlay } from "./GridOverlay";
import { DrawingControls } from "../Controls/DrawingControls";
import { cn } from "../../../lib/utils";
import type { CanvasContainerProps } from "../../../types/index"



export function CanvasContainer({
  videoRef,
  overlayCanvasRef,
}: CanvasContainerProps) {
  const { camera, showGrid, selectedTool, isFullscreen } = useAirDrawStore();

  const containerRef = useRef<HTMLDivElement>(null);
  const { canvasRef, handlePointerDown, handlePointerMove, handlePointerUp } =
    useDrawing();

  // Handle canvas resizing
  useEffect(() => {
    const handleResize = () => {
      if (
        !containerRef.current ||
        !canvasRef.current ||
        !overlayCanvasRef.current
      )
        return;

      const rect = containerRef.current.getBoundingClientRect();
      const { width, height } = rect;

      // Set canvas dimensions
      canvasRef.current.width = width;
      canvasRef.current.height = height;
      overlayCanvasRef.current.width = width;
      overlayCanvasRef.current.height = height;
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [canvasRef, overlayCanvasRef]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full bg-black rounded-lg overflow-hidden"
    >
      {/* Video Background */}
      <video
        ref={videoRef}
        className={cn(
          "absolute inset-0 w-full h-full object-cover",
          camera.isMirrored && "scale-x-[-1]",
          !camera.isActive && "hidden"
        )}
        playsInline
        muted
        autoPlay
      />

      {/* Background Pattern for Drawing Board Mode */}
      {!camera.isActive && (
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900" />
      )}

      {/* Grid Overlay */}
      {showGrid && <GridOverlay />}

      {/* Drawing Canvas */}
      <DrawingCanvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className={cn(
          "absolute inset-0 w-full h-full",
          selectedTool === "pen" && "drawing-cursor",
          selectedTool === "eraser" && "cursor-crosshair"
        )}
      />

      {/* Text Layer */}
      <TextLayer />

      {/* Hand Tracking Overlay */}
      <canvas
        ref={overlayCanvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ zIndex: 10 }}
      />

      {/* Drawing Controls */}
      {!isFullscreen && (
        <div className="absolute bottom-4 left-4">
          <DrawingControls />
        </div>
      )}

      {/* Gesture Instructions */}
      {camera.isActive && camera.mode === "hand-tracking" && (
        <div className="absolute bottom-4 right-4 glass-effect rounded-lg p-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
            Pinch <strong>thumb + index</strong> to draw
          </div>
        </div>
      )}
    </div>
  );
}
