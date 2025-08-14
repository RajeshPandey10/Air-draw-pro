import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { DrawingStroke, TextAnnotation, DrawingTool, TeachingSession } from '../types';

interface AppState {
  // Camera state
  isCameraActive: boolean;
  cameraError: string | null;
  isMirrored: boolean;
  
  // Drawing state
  currentTool: DrawingTool;
  strokes: DrawingStroke[];
  undoStack: DrawingStroke[][];
  redoStack: DrawingStroke[][];
  isDrawing: boolean;
  
  // Text state
  textElements: TextAnnotation[];
  selectedTextId: string | null;
  
  // Teaching state
  isTeaching: boolean;
  currentSession: TeachingSession | null;
  isRecording: boolean;
  
  // UI state
  showGrid: boolean;
  showRuler: boolean;
  zoomLevel: number;
  
  // Actions
  setCamera: (active: boolean, error?: string) => void;
  setMirrored: (mirrored: boolean) => void;
  setTool: (tool: DrawingTool) => void;
  addStroke: (stroke: DrawingStroke) => void;
  undo: () => void;
  redo: () => void;
  clear: () => void;
  addTextElement: (element: TextAnnotation) => void;
  updateTextElement: (id: string, updates: Partial<TextAnnotation>) => void;
  deleteTextElement: (id: string) => void;
  startTeaching: (title: string) => void;
  endTeaching: () => void;
  toggleRecording: () => void;
  setZoom: (level: number) => void;
  toggleGrid: () => void;
  toggleRuler: () => void;
}

export const useStore = create<AppState>()(
  immer((set, get) => ({
    // Initial state
    isCameraActive: false,
    cameraError: null,
    isMirrored: true,
    currentTool: 'pen',
    
    strokes: [],
    undoStack: [],
    redoStack: [],
    isDrawing: false,
    
    textElements: [],
    selectedTextId: null,
    
    isTeaching: false,
    currentSession: null,
    isRecording: false,
    
    showGrid: false,
    showRuler: false,
    zoomLevel: 1,
    
    // Actions
    setCamera: (active, error) => set((state) => {
      state.isCameraActive = active;
      state.cameraError = error || null;
    }),
    
    setMirrored: (mirrored) => set((state) => {
      state.isMirrored = mirrored;
    }),
    
    setTool: (tool) => set((state) => {
  state.currentTool = tool;
    }),
    
    addStroke: (stroke) => set((state) => {
      state.strokes.push(stroke);
      state.undoStack.push([...state.strokes]);
      state.redoStack = [];
    }),
    
    undo: () => set((state) => {
      if (state.undoStack.length > 0) {
        state.redoStack.push([...state.strokes]);
        const previousState = state.undoStack.pop();
        if (previousState) {
          state.strokes = previousState;
        }
      }
    }),
    
    redo: () => set((state) => {
      if (state.redoStack.length > 0) {
        state.undoStack.push([...state.strokes]);
        const nextState = state.redoStack.pop();
        if (nextState) {
          state.strokes = nextState;
        }
      }
    }),
    
    clear: () => set((state) => {
      state.undoStack.push([...state.strokes]);
      state.strokes = [];
      state.textElements = [];
      state.redoStack = [];
    }),
    
    addTextElement: (element) => set((state) => {
  state.textElements.push(element);
    }),
    
    updateTextElement: (id, updates) => set((state) => {
      const index = state.textElements.findIndex((el: TextAnnotation) => el.id === id);
      if (index !== -1) {
        state.textElements[index] = { ...state.textElements[index], ...updates };
      }
    }),
    
    deleteTextElement: (id) => set((state) => {
  state.textElements = state.textElements.filter((el: TextAnnotation) => el.id !== id);
    }),
    
    startTeaching: (title) => set((state) => {
      state.isTeaching = true;
      state.currentSession = {
        id: Date.now().toString(),
        title,
        startTime: new Date(),
        duration: 0,
        layers: [],
        isRecording: false,
        participants: 1,
      };
    }),
    
    endTeaching: () => set((state) => {
      state.isTeaching = false;
      state.currentSession = null;
      state.isRecording = false;
    }),
    
    toggleRecording: () => set((state) => {
      state.isRecording = !state.isRecording;
    }),
    
    setZoom: (level) => set((state) => {
      state.zoomLevel = Math.max(0.5, Math.min(3, level));
    }),
    
    toggleGrid: () => set((state) => {
      state.showGrid = !state.showGrid;
    }),
    
    toggleRuler: () => set((state) => {
      state.showRuler = !state.showRuler;
    }),
  }))
);