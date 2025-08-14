import { useHotkeys } from 'react-hotkeys-hook'
import { useAirDrawStore } from '../store/airdraw-store'
import { toast } from 'sonner'

export function useKeyboardShortcuts() {
  const { actions, settings } = useAirDrawStore()

  // Undo
  useHotkeys('ctrl+z, cmd+z', (e) => {
    e.preventDefault()
    actions.undo()
    toast("Last action undone")
  })

  // Redo
  useHotkeys('ctrl+y, cmd+y, ctrl+shift+z, cmd+shift+z', (e) => {
    e.preventDefault()
    actions.redo()
    toast("Action redone")
  })

  // Clear canvas
  useHotkeys('ctrl+shift+c, cmd+shift+c', (e) => {
    e.preventDefault()
    actions.clearCanvas()
    toast("Current layer cleared")
  })

  // Tool shortcuts
  useHotkeys('p', () => actions.setTool('pen'))
  useHotkeys('h', () => actions.setTool('highlighter'))
  useHotkeys('e', () => actions.setTool('eraser'))
  useHotkeys('l', () => actions.setTool('laser'))
  useHotkeys('t', () => actions.setTool('text'))
  useHotkeys('s', () => actions.setTool('select'))

  // Brush size
  useHotkeys('[', () => {
    const { brushSize } = useAirDrawStore.getState()
    actions.setBrushSize(Math.max(1, brushSize - 2))
  })
  
  useHotkeys(']', () => {
    const { brushSize } = useAirDrawStore.getState()
    actions.setBrushSize(Math.min(60, brushSize + 2))
  })

  // Panel toggles
  useHotkeys('ctrl+1, cmd+1', (e) => {
    e.preventDefault()
    actions.togglePanel('tools')
  })

  useHotkeys('ctrl+2, cmd+2', (e) => {
    e.preventDefault()
    actions.togglePanel('layers')
  })

  useHotkeys('ctrl+3, cmd+3', (e) => {
    e.preventDefault()
    actions.togglePanel('export')
  })

  // Fullscreen
  useHotkeys('f11', (e) => {
    e.preventDefault()
    const { isFullscreen } = useAirDrawStore.getState()
    actions.setFullscreen(!isFullscreen)
  })

  // Grid toggle
  useHotkeys('ctrl+g, cmd+g', (e) => {
    e.preventDefault()
    actions.toggleGrid()
  })

  // Mirror toggle
  useHotkeys('ctrl+m, cmd+m', (e) => {
    e.preventDefault()
    actions.toggleMirror()
  })
}