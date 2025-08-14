import React, { useRef, useEffect } from 'react'
import { useAirDrawStore } from '../../../store/airdraw-store'

export function TextLayer() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { layers } = useAirDrawStore()

  useEffect(() => {
    if (!canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Draw text annotations from all visible layers
    const sortedLayers = [...layers].sort((a, b) => a.order - b.order)
    
    sortedLayers.forEach(layer => {
      if (!layer.visible) return
      
      ctx.save()
      ctx.globalAlpha = layer.opacity
      
      layer.annotations.forEach(annotation => {
        const { position, text, color, size, font, style, background, type } = annotation
        
        // Set font
        ctx.font = `${style === 'bold' ? 'bold ' : ''}${size}px ${font || 'Inter, sans-serif'}`
        ctx.textBaseline = 'top'
        
        // Draw background for notes
        if (type === 'note' || background) {
          const metrics = ctx.measureText(text)
          const padding = 8
          const bgColor = background || 'rgba(255, 240, 150, 0.9)'
          
          ctx.fillStyle = bgColor
          ctx.fillRect(
            position.x - padding,
            position.y - padding,
            metrics.width + padding * 2,
            size + padding * 2
          )
          
          // Add shadow for note
          if (type === 'note') {
            ctx.shadowColor = 'rgba(0, 0, 0, 0.2)'
            ctx.shadowBlur = 4
            ctx.shadowOffsetX = 2
            ctx.shadowOffsetY = 2
          }
        }
        
        // Draw text
        ctx.fillStyle = color
        ctx.fillText(text, position.x, position.y)
        
        // Reset shadow
        ctx.shadowColor = 'transparent'
        ctx.shadowBlur = 0
        ctx.shadowOffsetX = 0
        ctx.shadowOffsetY = 0
      })
      
      ctx.restore()
    })
  }, [layers])

  // Handle canvas resizing
  useEffect(() => {
    const handleResize = () => {
      if (!canvasRef.current) return
      
      const container = canvasRef.current.parentElement
      if (!container) return
      
      const rect = container.getBoundingClientRect()
      canvasRef.current.width = rect.width
      canvasRef.current.height = rect.height
    }

    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 5 }}
    />
  )
}