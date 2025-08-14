import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { subscribeWithSelector } from 'zustand/middleware'
import type { 
  DrawingLayer, 
  DrawingStroke, 
  TextAnnotation, 
  DrawingTool, 
  CameraState, 
  HandTrackingState,
  AppSettings,
  TeachingSession 
} from '../types'

interface AirDrawState {
  // Drawing State
  layers: DrawingLayer[]
  activeLayerId: string
  selectedTool: DrawingTool
  brushSize: number
  brushColor: string
  brushOpacity: number
  isDrawing: boolean
  undoStack: string[]
  redoStack: string[]
  
  // Camera & Hand Tracking
  camera: CameraState
  handTracking: HandTrackingState
  
  // UI State
  isPanelOpen: boolean
  activePanel: 'tools' | 'layers' | 'export' | 'settings' | null
  isFullscreen: boolean
  showGrid: boolean
  gridSize: number
  
  // Teaching Features
  session: TeachingSession | null
  isTeachingMode: boolean
  
  // Settings
  settings: AppSettings
  
  // Actions
  actions: {
    // Layer Management
    addLayer: (name?: string) => void
    removeLayer: (layerId: string) => void
    setActiveLayer: (layerId: string) => void
    toggleLayerVisibility: (layerId: string) => void
    reorderLayers: (layerIds: string[]) => void
    
    // Drawing Actions
    setTool: (tool: DrawingTool) => void
    setBrushSize: (size: number) => void
    setBrushColor: (color: string) => void
    setBrushOpacity: (opacity: number) => void
    addStroke: (stroke: DrawingStroke) => void
    addAnnotation: (annotation: TextAnnotation) => void
    
    // History Management
    undo: () => void
    redo: () => void
    clearCanvas: () => void
    
    // Camera Actions
    setCameraState: (state: Partial<CameraState>) => void
    toggleMirror: () => void
    
    // Hand Tracking Actions
    setHandTrackingState: (state: Partial<HandTrackingState>) => void
    
    // UI Actions
    togglePanel: (panel: 'tools' | 'layers' | 'export' | 'settings') => void
    setFullscreen: (fullscreen: boolean) => void
    toggleGrid: () => void
    
    // Teaching Actions
    startTeachingSession: (title: string) => void
    endTeachingSession: () => void
    
    // Settings Actions
    updateSettings: (settings: Partial<AppSettings>) => void
  }
}

export const useAirDrawStore = create<AirDrawState>()(
  subscribeWithSelector(
    immer((set, get) => ({
      // Initial State
      layers: [
        {
          id: 'default',
          name: 'Main Layer',
          visible: true,
          locked: false,
          opacity: 1,
          strokes: [],
          annotations: [],
          order: 0,
        }
      ],
      activeLayerId: 'default',
      selectedTool: 'pen',
      brushSize: 6,
      brushColor: '#10b981',
      brushOpacity: 1,
      isDrawing: false,
      undoStack: [],
      redoStack: [],
      
      camera: {
        isActive: false,
        hasPermission: false,
        error: null,
        mode: 'hand-tracking',
        isMirrored: true,
        resolution: { width: 1280, height: 720 },
        stream: null,
      },
      
      handTracking: {
        isEnabled: true,
        confidence: 0.7,
        landmarks: null,
        gestures: [],
        isCalibrated: false,
      },
      
      isPanelOpen: true,
      activePanel: 'tools',
      isFullscreen: false,
      showGrid: false,
      gridSize: 20,
      
      session: null,
      isTeachingMode: false,
      
      settings: {
        theme: 'dark',
        language: 'en',
        autoSave: true,
        smoothing: true,
        pressureSensitivity: false,
        shortcuts: {
          undo: 'ctrl+z',
          redo: 'ctrl+y',
          clear: 'ctrl+shift+c',
          export: 'ctrl+e',
        },
      },
      
      // Actions
      actions: {
        addLayer: (name = 'New Layer') => set((state) => {
          const newLayer: DrawingLayer = {
            id: `layer-${Date.now()}`,
            name,
            visible: true,
            locked: false,
            opacity: 1,
            strokes: [],
            annotations: [],
            order: state.layers.length,
          }
          state.layers.push(newLayer)
          state.activeLayerId = newLayer.id
        }),
        
        removeLayer: (layerId) => set((state) => {
          if (state.layers.length <= 1) return
          state.layers = state.layers.filter(layer => layer.id !== layerId)
          if (state.activeLayerId === layerId) {
            state.activeLayerId = state.layers[0]?.id || ''
          }
        }),
        
        setActiveLayer: (layerId) => set((state) => {
          state.activeLayerId = layerId
        }),
        
        toggleLayerVisibility: (layerId) => set((state) => {
          const layer = state.layers.find(l => l.id === layerId)
          if (layer) {
            layer.visible = !layer.visible
          }
        }),
        
        reorderLayers: (layerIds) => set((state) => {
          const reorderedLayers = layerIds.map((id, index) => {
            const layer = state.layers.find(l => l.id === id)
            if (layer) {
              layer.order = index
              return layer
            }
            return null
          }).filter(Boolean) as DrawingLayer[]
          state.layers = reorderedLayers
        }),
        
        setTool: (tool) => set((state) => {
          state.selectedTool = tool
        }),
        
        setBrushSize: (size) => set((state) => {
          state.brushSize = size
        }),
        
        setBrushColor: (color) => set((state) => {
          state.brushColor = color
        }),
        
        setBrushOpacity: (opacity) => set((state) => {
          state.brushOpacity = opacity
        }),
        
        addStroke: (stroke) => set((state) => {
          const layer = state.layers.find(l => l.id === state.activeLayerId)
          if (layer && !layer.locked) {
            layer.strokes.push(stroke)
            // Add to undo stack
            state.undoStack.push(JSON.stringify(state.layers))
            if (state.undoStack.length > 50) {
              state.undoStack.shift()
            }
            state.redoStack = []
          }
        }),
        
        addAnnotation: (annotation) => set((state) => {
          const layer = state.layers.find(l => l.id === state.activeLayerId)
          if (layer && !layer.locked) {
            layer.annotations.push(annotation)
          }
        }),
        
        undo: () => set((state) => {
          if (state.undoStack.length > 0) {
            const currentState = JSON.stringify(state.layers)
            state.redoStack.push(currentState)
            const previousState = state.undoStack.pop()
            if (previousState) {
              state.layers = JSON.parse(previousState)
            }
          }
        }),
        
        redo: () => set((state) => {
          if (state.redoStack.length > 0) {
            const currentState = JSON.stringify(state.layers)
            state.undoStack.push(currentState)
            const nextState = state.redoStack.pop()
            if (nextState) {
              state.layers = JSON.parse(nextState)
            }
          }
        }),
        
        clearCanvas: () => set((state) => {
          let cleared = false;
          state.layers.forEach(layer => {
            if (!layer.locked) {
              layer.strokes = [];
              layer.annotations = [];
              cleared = true;
            }
          });
          if (cleared) {
            state.undoStack.push(JSON.stringify(state.layers));
            state.redoStack = [];
          }
        }),
        
        setCameraState: (newState) => set((state) => {
          Object.assign(state.camera, newState)
        }),
        
        toggleMirror: () => set((state) => {
          state.camera.isMirrored = !state.camera.isMirrored
        }),
        
        setHandTrackingState: (newState) => set((state) => {
          Object.assign(state.handTracking, newState)
        }),
        
        togglePanel: (panel) => set((state) => {
          if (state.activePanel === panel) {
            state.isPanelOpen = !state.isPanelOpen
          } else {
            state.activePanel = panel
            state.isPanelOpen = true
          }
        }),
        
        setFullscreen: (fullscreen) => set((state) => {
          state.isFullscreen = fullscreen
        }),
        
        toggleGrid: () => set((state) => {
          state.showGrid = !state.showGrid
        }),
        
        startTeachingSession: (title) => set((state) => {
          state.session = {
            id: `session-${Date.now()}`,
            title,
            startTime: new Date(),
            duration: 0,
            layers: JSON.parse(JSON.stringify(state.layers)),
            isRecording: false,
            participants: 1,
          }
          state.isTeachingMode = true
        }),
        
        endTeachingSession: () => set((state) => {
          state.session = null
          state.isTeachingMode = false
        }),
        
        updateSettings: (newSettings) => set((state) => {
          Object.assign(state.settings, newSettings)
        }),
      },
    }))
  )
)