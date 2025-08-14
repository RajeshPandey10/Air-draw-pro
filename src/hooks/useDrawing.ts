import { useCallback, useRef, useEffect } from 'react'
import { useAirDrawStore } from '../store/airdraw-store'
import type { Point, DrawingStroke } from '../types'

export function useDrawing() {
  // For preview indicator
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null)
  // For laser pointer indicator
  const laserTimeout = useRef<NodeJS.Timeout | null>(null)
  const laserPoint = useRef<Point | null>(null)
  // Redraw canvas function must be declared before hooks that use it
  const drawStroke = useCallback((stroke: DrawingStroke, ctx: CanvasRenderingContext2D) => {
    if (stroke.points.length === 0) return
    ctx.save()
    ctx.strokeStyle = stroke.color
    ctx.lineWidth = stroke.size
    ctx.globalAlpha = stroke.opacity
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over'
    ctx.beginPath()
    if (stroke.tool === 'line' || stroke.tool === 'arrow') {
      if (stroke.points.length >= 2) {
        const [start, end] = stroke.points
        ctx.moveTo(start.x, start.y)
        ctx.lineTo(end.x, end.y)
        ctx.stroke()
        // Arrowhead for arrow tool
        if (stroke.tool === 'arrow') {
          const angle = Math.atan2(end.y - start.y, end.x - start.x)
          const headlen = 10
          ctx.beginPath()
          ctx.moveTo(end.x, end.y)
          ctx.lineTo(end.x - headlen * Math.cos(angle - Math.PI / 6), end.y - headlen * Math.sin(angle - Math.PI / 6))
          ctx.moveTo(end.x, end.y)
          ctx.lineTo(end.x - headlen * Math.cos(angle + Math.PI / 6), end.y - headlen * Math.sin(angle + Math.PI / 6))
          ctx.stroke()
        }
      }
    } else if (stroke.tool === 'rectangle') {
      if (stroke.points.length >= 2) {
        const [start, end] = [stroke.points[0], stroke.points[stroke.points.length - 1]]
        ctx.rect(
          start.x,
          start.y,
          end.x - start.x,
          end.y - start.y
        )
        ctx.stroke()
      }
    } else if (stroke.tool === 'circle') {
      if (stroke.points.length >= 2) {
        const [center, edge] = stroke.points
        const radius = Math.sqrt(
          Math.pow(edge.x - center.x, 2) + Math.pow(edge.y - center.y, 2)
        )
        ctx.arc(center.x, center.y, radius, 0, Math.PI * 2)
        ctx.stroke()
      }
    } else if (stroke.points.length === 1) {
      // Single point - draw a dot
      const point = stroke.points[0]
      ctx.arc(point.x, point.y, stroke.size / 2, 0, Math.PI * 2)
      ctx.fill()
    } else {
      // Freehand tools: draw smooth curve
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y)
      for (let i = 1; i < stroke.points.length - 1; i++) {
        const currentPoint = stroke.points[i]
        const nextPoint = stroke.points[i + 1]
        const midPoint = {
          x: (currentPoint.x + nextPoint.x) / 2,
          y: (currentPoint.y + nextPoint.y) / 2,
        }
        ctx.quadraticCurveTo(currentPoint.x, currentPoint.y, midPoint.x, midPoint.y)
      }
      // Draw to the last point
      const lastPoint = stroke.points[stroke.points.length - 1]
      ctx.lineTo(lastPoint.x, lastPoint.y)
      ctx.stroke()
    }
    ctx.restore()
  }, [])

  const redrawCanvas = useCallback(() => {
    if (!canvasRef.current) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    const { layers } = useAirDrawStore.getState()
    const sortedLayers = [...layers].sort((a, b) => a.order - b.order)
    sortedLayers.forEach(layer => {
      if (!layer.visible) return
      ctx.save()
      ctx.globalAlpha = layer.opacity
      layer.strokes.forEach(stroke => {
        drawStroke(stroke, ctx)
      })
      ctx.restore()
    })
  }, [drawStroke])

  const { 
    selectedTool, 
    brushSize, 
    brushColor, 
    brushOpacity, 
    activeLayerId,
    isDrawing,
    actions 
  } = useAirDrawStore()

  // Debug: log tool switching
  useEffect(() => {
    console.log('Tool switched:', selectedTool)
  }, [selectedTool])
  
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const currentStroke = useRef<Point[]>([])
  const lastPoint = useRef<Point | null>(null)
  const isPointerDown = useRef(false)

  // For shape tools
  const shapeStart = useRef<Point | null>(null)
  const shapeEnd = useRef<Point | null>(null)
  // For select tool
  const selectedStrokeId = useRef<string | null>(null)

  const startDrawing = useCallback((point: Point, fromGesture = false) => {
    // Laser tool: show indicator, do not draw
    if (selectedTool === "laser") {
      laserPoint.current = point
      if (previewCanvasRef.current) {
        const ctx = previewCanvasRef.current.getContext('2d')
        if (ctx) {
          ctx.clearRect(0, 0, previewCanvasRef.current.width, previewCanvasRef.current.height)
          ctx.save()
          ctx.globalAlpha = 0.7
          ctx.beginPath()
          ctx.arc(point.x, point.y, 20, 0, Math.PI * 2)
          ctx.strokeStyle = brushColor
          ctx.lineWidth = 4
          ctx.stroke()
          ctx.restore()
        }
      }
      if (laserTimeout.current) clearTimeout(laserTimeout.current)
      laserTimeout.current = setTimeout(() => {
        if (previewCanvasRef.current) {
          const ctx = previewCanvasRef.current.getContext('2d')
          if (ctx) ctx.clearRect(0, 0, previewCanvasRef.current.width, previewCanvasRef.current.height)
        }
        laserPoint.current = null
      }, 500)
      return
    }
    if (!canvasRef.current) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    console.log('Pointer Down:', point, 'Tool:', selectedTool)

    if (["arrow", "line", "rectangle", "circle"].includes(selectedTool)) {
      shapeStart.current = point
      shapeEnd.current = null
      isPointerDown.current = true
      return
    }
    if (selectedTool === "select") {
      // Find stroke under pointer
      const { layers } = useAirDrawStore.getState()
      for (const layer of layers) {
        for (const stroke of layer.strokes) {
          for (const pt of stroke.points) {
            if (Math.abs(pt.x - point.x) < brushSize && Math.abs(pt.y - point.y) < brushSize) {
              selectedStrokeId.current = stroke.id
              console.log('Selected stroke:', stroke.id)
              return
            }
          }
        }
      }
      selectedStrokeId.current = null
      return
    }
    if (selectedTool === "text") {
    if (selectedTool === "text") {
      // Open text input at point (implementation needed in UI)
      console.log('Text tool clicked at:', point)
      // UI: Show floating input at point.x, point.y
      // On submit, call actions.addAnnotation({ ... }) and redrawCanvas()
      return
    }
    if (["arrow", "line", "rectangle", "circle"].includes(selectedTool)) {
      shapeStart.current = point
      shapeEnd.current = null
      isPointerDown.current = true
      // For preview, clear preview canvas
      if (previewCanvasRef.current) {
        const ctx = previewCanvasRef.current.getContext('2d')
        if (ctx) ctx.clearRect(0, 0, previewCanvasRef.current.width, previewCanvasRef.current.height)
      }
      return
    }
      // Open text input at point (implementation needed in UI)
      console.log('Text tool clicked at:', point)
      // You would trigger a modal/input in your UI here
      return
    }
    // Default: freehand tools
    currentStroke.current = [point]
    lastPoint.current = point
    isPointerDown.current = true
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.globalCompositeOperation = selectedTool === 'eraser' ? 'destination-out' : 'source-over'
    ctx.strokeStyle = brushColor
    ctx.lineWidth = brushSize
    ctx.globalAlpha = brushOpacity
    ctx.beginPath()
    ctx.moveTo(point.x, point.y)
    if (!fromGesture) {
      ctx.arc(point.x, point.y, brushSize / 2, 0, Math.PI * 2)
      ctx.fill()
    }
  }, [selectedTool, brushColor, brushSize, brushOpacity])

  const continueDrawing = useCallback((point: Point) => {
    // Laser tool: show indicator, do not draw
    if (selectedTool === "laser") {
      laserPoint.current = point
      if (previewCanvasRef.current) {
        const ctx = previewCanvasRef.current.getContext('2d')
        if (ctx) {
          ctx.clearRect(0, 0, previewCanvasRef.current.width, previewCanvasRef.current.height)
          ctx.save()
          ctx.globalAlpha = 0.7
          ctx.beginPath()
          ctx.arc(point.x, point.y, 20, 0, Math.PI * 2)
          ctx.strokeStyle = brushColor
          ctx.lineWidth = 4
          ctx.stroke()
          ctx.restore()
        }
      }
      if (laserTimeout.current) clearTimeout(laserTimeout.current)
      laserTimeout.current = setTimeout(() => {
        if (previewCanvasRef.current) {
          const ctx = previewCanvasRef.current.getContext('2d')
          if (ctx) ctx.clearRect(0, 0, previewCanvasRef.current.width, previewCanvasRef.current.height)
        }
        laserPoint.current = null
      }, 500)
      return
    }
    if (["arrow", "line", "rectangle", "circle"].includes(selectedTool)) {
      shapeEnd.current = point
      // Draw preview shape on preview canvas
      if (previewCanvasRef.current && shapeStart.current) {
        const ctx = previewCanvasRef.current.getContext('2d')
        if (ctx) {
          ctx.clearRect(0, 0, previewCanvasRef.current.width, previewCanvasRef.current.height)
          ctx.save()
          ctx.strokeStyle = brushColor
          ctx.lineWidth = brushSize
          ctx.globalAlpha = brushOpacity
          ctx.beginPath()
          if (selectedTool === "line" || selectedTool === "arrow") {
            ctx.moveTo(shapeStart.current.x, shapeStart.current.y)
            ctx.lineTo(point.x, point.y)
            ctx.stroke()
            if (selectedTool === "arrow") {
              const angle = Math.atan2(point.y-shapeStart.current.y, point.x-shapeStart.current.x)
              const headlen = 10
              ctx.beginPath()
              ctx.moveTo(point.x, point.y)
              ctx.lineTo(point.x-headlen*Math.cos(angle-Math.PI/6), point.y-headlen*Math.sin(angle-Math.PI/6))
              ctx.moveTo(point.x, point.y)
              ctx.lineTo(point.x-headlen*Math.cos(angle+Math.PI/6), point.y-headlen*Math.sin(angle+Math.PI/6))
              ctx.stroke()
            }
          } else if (selectedTool === "rectangle") {
            ctx.rect(
              shapeStart.current.x,
              shapeStart.current.y,
              point.x-shapeStart.current.x,
              point.y-shapeStart.current.y
            )
            ctx.stroke()
          } else if (selectedTool === "circle") {
            const radius = Math.sqrt(
              Math.pow(point.x-shapeStart.current.x,2)+Math.pow(point.y-shapeStart.current.y,2)
            )
            ctx.arc(shapeStart.current.x, shapeStart.current.y, radius, 0, Math.PI*2)
            ctx.stroke()
          }
          ctx.restore()
        }
      }
      return
    }
    if (!canvasRef.current || !isPointerDown.current) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    console.log('Pointer Move:', point, 'Tool:', selectedTool)
    if (["arrow", "line", "rectangle", "circle"].includes(selectedTool)) {
      shapeEnd.current = point
      redrawCanvas()
      // Draw preview shape
      ctx.save()
      ctx.strokeStyle = brushColor
      ctx.lineWidth = brushSize
      ctx.globalAlpha = brushOpacity
      ctx.beginPath()
      if (selectedTool === "line" || selectedTool === "arrow") {
        if (shapeStart.current) {
          ctx.moveTo(shapeStart.current.x, shapeStart.current.y)
          ctx.lineTo(point.x, point.y)
          ctx.stroke()
          // Arrowhead for arrow tool
          if (selectedTool === "arrow") {
            const angle = Math.atan2(point.y-shapeStart.current.y, point.x-shapeStart.current.x)
            const headlen = 10
            ctx.beginPath()
            ctx.moveTo(point.x, point.y)
            ctx.lineTo(point.x-headlen*Math.cos(angle-Math.PI/6), point.y-headlen*Math.sin(angle-Math.PI/6))
            ctx.moveTo(point.x, point.y)
            ctx.lineTo(point.x-headlen*Math.cos(angle+Math.PI/6), point.y-headlen*Math.sin(angle+Math.PI/6))
            ctx.stroke()
          }
        }
      } else if (selectedTool === "rectangle") {
        if (shapeStart.current) {
          ctx.rect(
            shapeStart.current.x,
            shapeStart.current.y,
            point.x-shapeStart.current.x,
            point.y-shapeStart.current.y
          )
          ctx.stroke()
        }
      } else if (selectedTool === "circle") {
        if (shapeStart.current) {
          const radius = Math.sqrt(
            Math.pow(point.x-shapeStart.current.x,2)+Math.pow(point.y-shapeStart.current.y,2)
          )
          ctx.arc(shapeStart.current.x, shapeStart.current.y, radius, 0, Math.PI*2)
          ctx.stroke()
        }
      }
      ctx.restore()
      return
    }
    if (selectedTool === "select" && selectedStrokeId.current) {
      // Move selected stroke (simple translation)
      const { layers } = useAirDrawStore.getState()
      for (const layer of layers) {
        for (const stroke of layer.strokes) {
          if (stroke.id === selectedStrokeId.current) {
            const dx = point.x - stroke.points[0].x
            const dy = point.y - stroke.points[0].y
            stroke.points = stroke.points.map(pt => ({x: pt.x+dx, y: pt.y+dy}))
            redrawCanvas()
            return
          }
        }
      }
    }
    if (!lastPoint.current) return
    currentStroke.current.push(point)
    const midPoint = {
      x: (lastPoint.current.x + point.x) / 2,
      y: (lastPoint.current.y + point.y) / 2,
    }
    ctx.quadraticCurveTo(lastPoint.current.x, lastPoint.current.y, midPoint.x, midPoint.y)
    ctx.stroke()
    lastPoint.current = point
  }, [selectedTool, brushColor, brushSize, brushOpacity, redrawCanvas])

  const endDrawing = useCallback(() => {
    // Laser tool: clear indicator
    if (selectedTool === "laser") {
      if (previewCanvasRef.current) {
        const ctx = previewCanvasRef.current.getContext('2d')
        if (ctx) ctx.clearRect(0, 0, previewCanvasRef.current.width, previewCanvasRef.current.height)
      }
      laserPoint.current = null
      isPointerDown.current = false
      return
    }
    if (["arrow", "line", "rectangle", "circle"].includes(selectedTool)) {
      if (!shapeStart.current || !shapeEnd.current) {
        isPointerDown.current = false
        if (previewCanvasRef.current) {
          const ctx = previewCanvasRef.current.getContext('2d')
          if (ctx) ctx.clearRect(0, 0, previewCanvasRef.current.width, previewCanvasRef.current.height)
        }
        return
      }
      let points: Point[] = []
      if (selectedTool === "line" || selectedTool === "arrow") {
        points = [shapeStart.current, shapeEnd.current]
      } else if (selectedTool === "rectangle") {
        points = [
          shapeStart.current,
          {x: shapeEnd.current.x, y: shapeStart.current.y},
          shapeEnd.current,
          {x: shapeStart.current.x, y: shapeEnd.current.y},
          shapeStart.current
        ]
      } else if (selectedTool === "circle") {
        points = [shapeStart.current, shapeEnd.current]
      }
      const stroke: DrawingStroke = {
        id: `stroke-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        points,
        color: brushColor,
        size: brushSize,
        opacity: brushOpacity,
        tool: selectedTool,
        timestamp: Date.now(),
        layerId: activeLayerId,
      }
      actions.addStroke(stroke)
      shapeStart.current = null
      shapeEnd.current = null
      isPointerDown.current = false
      if (previewCanvasRef.current) {
        const ctx = previewCanvasRef.current.getContext('2d')
        if (ctx) ctx.clearRect(0, 0, previewCanvasRef.current.width, previewCanvasRef.current.height)
      }
      redrawCanvas()
      return
    }
    if (!isPointerDown.current) return
    console.log('Pointer Up, Tool:', selectedTool)
    if (["arrow", "line", "rectangle", "circle"].includes(selectedTool)) {
      if (!shapeStart.current || !shapeEnd.current) {
        isPointerDown.current = false
        return
      }
      let points: Point[] = []
      if (selectedTool === "line" || selectedTool === "arrow") {
        points = [shapeStart.current, shapeEnd.current]
      } else if (selectedTool === "rectangle") {
        // Rectangle as 4 points
        points = [
          shapeStart.current,
          {x: shapeEnd.current.x, y: shapeStart.current.y},
          shapeEnd.current,
          {x: shapeStart.current.x, y: shapeEnd.current.y},
          shapeStart.current
        ]
      } else if (selectedTool === "circle") {
        // Circle as center and edge
        points = [shapeStart.current, shapeEnd.current]
      }
      const stroke: DrawingStroke = {
        id: `stroke-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        points,
        color: brushColor,
        size: brushSize,
        opacity: brushOpacity,
        tool: selectedTool,
        timestamp: Date.now(),
        layerId: activeLayerId,
      }
      actions.addStroke(stroke)
      shapeStart.current = null
      shapeEnd.current = null
      isPointerDown.current = false
      redrawCanvas()
      return
    }
    if (selectedTool === "select") {
      selectedStrokeId.current = null
      isPointerDown.current = false
      redrawCanvas()
      return
    }
    // Freehand tools
    if (currentStroke.current.length === 0) {
      isPointerDown.current = false
      return
    }
    const stroke: DrawingStroke = {
      id: `stroke-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      points: [...currentStroke.current],
      color: brushColor,
      size: brushSize,
      opacity: brushOpacity,
      tool: selectedTool,
      timestamp: Date.now(),
      layerId: activeLayerId,
    }
    actions.addStroke(stroke)
    currentStroke.current = []
    lastPoint.current = null
    isPointerDown.current = false
    redrawCanvas()
  }, [selectedTool, brushColor, brushSize, brushOpacity, activeLayerId, actions, redrawCanvas])

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (!canvasRef.current) return

    const rect = canvasRef.current.getBoundingClientRect()
    const point: Point = {
      x: (e.clientX - rect.left) * (canvasRef.current.width / rect.width),
      y: (e.clientY - rect.top) * (canvasRef.current.height / rect.height),
    }

    startDrawing(point)
  }, [startDrawing])

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!canvasRef.current || !isPointerDown.current) return

    const rect = canvasRef.current.getBoundingClientRect()
    const point: Point = {
      x: (e.clientX - rect.left) * (canvasRef.current.width / rect.width),
      y: (e.clientY - rect.top) * (canvasRef.current.height / rect.height),
    }

    continueDrawing(point)
  }, [continueDrawing])

  const handlePointerUp = useCallback(() => {
    endDrawing()
  }, [endDrawing])


  // Handle gesture-based drawing
  const handleGestureDrawing = useCallback((gestures: any[]) => {
    const pinchGesture = gestures.find(g => g.type === 'pinch')
    
    if (pinchGesture && pinchGesture.confidence > 0.7) {
      if (!isDrawing) {
        startDrawing(pinchGesture.position, true)
      } else {
        continueDrawing(pinchGesture.position)
      }
    } else if (isDrawing) {
      endDrawing()
    }
  }, [isDrawing, startDrawing, continueDrawing, endDrawing])

  useEffect(() => {
    redrawCanvas()
  }, [redrawCanvas])

  return {
  canvasRef,
  previewCanvasRef,
  handlePointerDown,
  handlePointerMove,
  handlePointerUp,
  handleGestureDrawing,
  redrawCanvas,
  drawStroke,
  }
}