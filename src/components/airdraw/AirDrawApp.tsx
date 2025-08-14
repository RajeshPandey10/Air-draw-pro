import React, { useEffect, useRef } from "react";
import { useAirDrawStore } from "../../store/airdraw-store";
import { useCamera } from "../../hooks/useCamera";
import { useHandTracking } from "../../hooks/useHandTracking";
import { useDrawing } from "../../hooks/useDrawing";
import { useKeyboardShortcuts } from "../../hooks/useKeyboardShortcuts";
import { CanvasContainer } from "./Canvas/CanvasContainer";
import { ToolPanel } from "./Panels/ToolPanel";
import { LayersPanel } from "./Panels/LayersPanel";
import { ExportPanel } from "./Panels/ExportPanel";
import { SettingsPanel } from "./Panels/SettingsPanel";
import { Header } from "./Header";
import { StatusBar } from "./StatusBar";
import { Toaster } from "../ui/sonner";
import { cn } from "../../lib/utils";

export function AirDrawApp() {
  const {
    isPanelOpen,
    activePanel,
    isFullscreen,
    camera,
    handTracking,
    actions,
  } = useAirDrawStore();

  const { videoRef, startCamera } = useCamera();
  const { overlayCanvasRef, initializeHands } = useHandTracking();
  const { handleGestureDrawing } = useDrawing();

  useKeyboardShortcuts();

  // Initialize hand tracking when camera starts
  useEffect(() => {
    if (camera.isActive && videoRef.current && handTracking.isEnabled) {
      const hands = initializeHands(videoRef.current);

      const onFrame = async () => {
        if (hands && videoRef.current) {
          await hands.send({ image: videoRef.current });
        }
      };

      startCamera(onFrame);
    }
  }, [camera.isActive, handTracking.isEnabled, initializeHands, startCamera]);

  // Handle gesture-based drawing
  useEffect(() => {
    if (handTracking.gestures.length > 0) {
      handleGestureDrawing(handTracking.gestures);
    }
  }, [handTracking.gestures, handleGestureDrawing]);

  // Handle fullscreen
  useEffect(() => {
    if (isFullscreen) {
      document.documentElement.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  }, [isFullscreen]);

  return (
    <div
      className={cn(
        "h-screen bg-background text-foreground flex flex-col",
        isFullscreen && "fixed inset-0 z-50"
      )}
    >
      {/* Header: always visible, fixed in fullscreen */}
      <div
        className={cn(isFullscreen ? "fixed top-0 left-0 w-full z-[100]" : "")}
      >
        <Header />
      </div>

      {/* Main Content */}
      <div
        className={cn("flex-1 flex overflow-hidden", isFullscreen && "mt-14")}
      >
        {/* Side Panel */}
        {isPanelOpen && !isFullscreen && (
          <div className="w-80 border-r border-border bg-card flex flex-col">
            {activePanel === "tools" && <ToolPanel />}
            {activePanel === "layers" && <LayersPanel />}
            {activePanel === "export" && <ExportPanel />}
            {activePanel === "settings" && <SettingsPanel />}
          </div>
        )}

        {/* Canvas Area */}
        <div className="flex-1 relative">
          <CanvasContainer
            videoRef={videoRef}
            overlayCanvasRef={overlayCanvasRef}
          />
        </div>
      </div>

      {/* Status Bar */}
      {!isFullscreen && <StatusBar />}

      {/* Toast Notifications */}
      <Toaster />
    </div>
  );
}
