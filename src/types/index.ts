export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface DrawingStroke {
  id: string;
  points: Point[];
  color: string;
  size: number;
  opacity: number;
  tool: DrawingTool;
  timestamp: number;
  layerId: string;
}

export interface TextAnnotation {
  id: string;
  text: string;
  position: Point;
  size: number;
  color: string;
  font: string;
  style: 'normal' | 'bold' | 'italic';
  background?: string;
  type: 'text' | 'note' | 'callout' | 'highlight';
  timestamp: number;
  layerId: string;
}

export interface DrawingLayer {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  opacity: number;
  strokes: DrawingStroke[];
  annotations: TextAnnotation[];
  order: number;
}

export type DrawingTool = 
  | 'pen' 
  | 'highlighter' 
  | 'eraser' 
  | 'laser' 
  | 'arrow' 
  | 'rectangle' 
  | 'circle' 
  | 'line'
  | 'text'
  | 'select';

export type CameraMode = 'hand-tracking' | 'mouse' | 'touch' | 'presentation';

export interface CameraState {
  isActive: boolean;
  hasPermission: boolean;
  error: string | null;
  mode: CameraMode;
  isMirrored: boolean;
  resolution: Size;
  stream: MediaStream | null;
}

export interface HandTrackingState {
  isEnabled: boolean;
  confidence: number;
  landmarks: any[] | null;
  gestures: DetectedGesture[];
  isCalibrated: boolean;
}

export interface DetectedGesture {
  type: 'pinch' | 'point' | 'palm' | 'fist' | 'peace';
  confidence: number;
  position: Point;
}

export interface TeachingSession {
  id: string;
  title: string;
  startTime: Date;
  duration: number;
  layers: DrawingLayer[];
  isRecording: boolean;
  participants: number;
}

export interface ExportOptions {
  format: 'png' | 'jpg' | 'svg' | 'pdf';
  quality: number;
  includeBackground: boolean;
  includeLayers: string[];
  resolution: Size;
  transparent: boolean;
}
export interface CanvasContainerProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  overlayCanvasRef: React.RefObject<HTMLCanvasElement | null>;
}
export interface AppSettings {
  theme: 'dark' | 'light' | 'system';
  language: string;
  autoSave: boolean;
  smoothing: boolean;
  pressureSensitivity: boolean;
  shortcuts: Record<string, string>;
}