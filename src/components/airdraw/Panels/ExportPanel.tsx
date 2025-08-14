import React, { useState } from 'react'
import { useAirDrawStore } from '../../../store/airdraw-store'
import { Button } from '../../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select'
import { Switch } from '../../../components/ui/switch'
import { Label } from '../../../components/ui/label'
import { Slider } from '../../../components/ui/slider'
import { Badge } from '../../../components/ui/badge'
import {
  Download,
  Copy,
  Share2,
  FileImage,
  Video,
  Printer,
  Cloud,
  Eye
} from 'lucide-react'
import { toast } from 'sonner'
import type { ExportOptions } from '../../../types'

export function ExportPanel() {
  const { layers, camera } = useAirDrawStore()
  const [exportOptions, setExportOptions] = useState<ExportOptions>({
    format: 'png',
    quality: 100,
    includeBackground: true,
    includeLayers: layers.map(l => l.id),
    resolution: { width: 1920, height: 1080 },
    transparent: false,
  })
  const [isExporting, setIsExporting] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const handleExport = async () => {
    setIsExporting(true)
    try {
      // Create temporary canvas for export
      const canvas = document.createElement('canvas')
      canvas.width = exportOptions.resolution.width
      canvas.height = exportOptions.resolution.height
      const ctx = canvas.getContext('2d')
      
      if (!ctx) throw new Error('Could not create canvas context')

      // Clear canvas
      if (!exportOptions.transparent) {
        ctx.fillStyle = exportOptions.includeBackground ? '#000000' : '#ffffff'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
      }

      // Draw background (camera/video)
      if (exportOptions.includeBackground && camera.isActive) {
        const video = document.querySelector('video')
        if (video) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
        }
      }

      // Draw selected layers
      const selectedLayers = layers.filter(layer => 
        exportOptions.includeLayers.includes(layer.id) && layer.visible
      )
      
      selectedLayers.sort((a, b) => a.order - b.order).forEach(layer => {
        ctx.save()
        ctx.globalAlpha = layer.opacity
        
        // Draw strokes
        layer.strokes.forEach(stroke => {
          if (stroke.points.length === 0) return
          
          ctx.strokeStyle = stroke.color
          ctx.lineWidth = stroke.size * (canvas.width / 1280) // Scale for resolution
          ctx.globalAlpha = stroke.opacity * layer.opacity
          ctx.lineCap = 'round'
          ctx.lineJoin = 'round'
          
          ctx.beginPath()
          if (stroke.points.length === 1) {
            const point = stroke.points[0]
            const scaledX = point.x * (canvas.width / 1280)
            const scaledY = point.y * (canvas.height / 720)
            ctx.arc(scaledX, scaledY, stroke.size / 2, 0, Math.PI * 2)
            ctx.fill()
          } else {
            stroke.points.forEach((point, index) => {
              const scaledX = point.x * (canvas.width / 1280)
              const scaledY = point.y * (canvas.height / 720)
              
              if (index === 0) {
                ctx.moveTo(scaledX, scaledY)
              } else {
                ctx.lineTo(scaledX, scaledY)
              }
            })
            ctx.stroke()
          }
        })
        
        // Draw annotations
        layer.annotations.forEach(annotation => {
          const scaledX = annotation.position.x * (canvas.width / 1280)
          const scaledY = annotation.position.y * (canvas.height / 720)
          const scaledSize = annotation.size * (canvas.width / 1280)
          
          ctx.font = `${annotation.style === 'bold' ? 'bold ' : ''}${scaledSize}px ${annotation.font || 'Arial'}`
          ctx.fillStyle = annotation.color
          ctx.globalAlpha = layer.opacity
          
          if (annotation.background) {
            const metrics = ctx.measureText(annotation.text)
            ctx.fillStyle = annotation.background
            ctx.fillRect(
              scaledX - 5,
              scaledY - scaledSize - 5,
              metrics.width + 10,
              scaledSize + 10
            )
            ctx.fillStyle = annotation.color
          }
          
          ctx.fillText(annotation.text, scaledX, scaledY)
        })
        
        ctx.restore()
      })

      // Convert to blob and download
      const blob = await new Promise<Blob>((resolve) => {
        canvas.toBlob((blob) => {
          resolve(blob!)
        }, `image/${exportOptions.format}`, exportOptions.quality / 100)
      })

      // Create download link
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `airdraw-${Date.now()}.${exportOptions.format}`
      a.click()
      
      // Set preview
      setPreviewUrl(url)
      
      toast(`Export Successful: Image exported as ${exportOptions.format.toUpperCase()}`)
      
    } catch (error) {
      toast(
        <>
          <span className="font-bold text-destructive">Export Failed</span>
          <div>{error instanceof Error ? error.message : "Unknown error"}</div>
        </>
      )
    } finally {
      setIsExporting(false)
    }
  }

  const handleCopyToClipboard = async () => {
    try {
      if (!previewUrl) {
        await handleExport()
        return
      }
      
      const response = await fetch(previewUrl)
      const blob = await response.blob()
      
      await navigator.clipboard.write([
        new ClipboardItem({ [blob.type]: blob })
      ])
      
      toast(
        <>
          <span className="font-bold">Copied to Clipboard</span>
          <div>Image copied successfully</div>
        </>
      )
    } catch (error) {
      toast(
        <>
          <span className="font-bold text-destructive">Copy Failed</span>
          <div>Could not copy to clipboard</div>
        </>
      )
    }
  }

  return (
    <div className="p-4 space-y-6">
      {/* Export Format */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Export Format</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Format</Label>
            <Select
              value={exportOptions.format}
              onValueChange={(value: any) => 
                setExportOptions(prev => ({ ...prev, format: value }))
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="png">PNG (Recommended)</SelectItem>
                <SelectItem value="jpg">JPEG</SelectItem>
                <SelectItem value="svg">SVG (Vector)</SelectItem>
                <SelectItem value="pdf">PDF</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Resolution</Label>
            <Select
              value={`${exportOptions.resolution.width}x${exportOptions.resolution.height}`}
              onValueChange={(value) => {
                const [width, height] = value.split('x').map(Number)
                setExportOptions(prev => ({ 
                  ...prev, 
                  resolution: { width, height } 
                }))
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1280x720">HD (1280×720)</SelectItem>
                <SelectItem value="1920x1080">Full HD (1920×1080)</SelectItem>
                <SelectItem value="2560x1440">2K (2560×1440)</SelectItem>
                <SelectItem value="3840x2160">4K (3840×2160)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {exportOptions.format === 'jpg' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Quality</Label>
                <span className="text-sm text-muted-foreground">
                  {exportOptions.quality}%
                </span>
              </div>
              <Slider
                value={[exportOptions.quality]}
                onValueChange={([value]) => 
                  setExportOptions(prev => ({ ...prev, quality: value }))
                }
                min={10}
                max={100}
                step={5}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Export Options */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Options</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="include-background">Include Background</Label>
            <Switch
              id="include-background"
              checked={exportOptions.includeBackground}
              onCheckedChange={(checked) =>
                setExportOptions(prev => ({ ...prev, includeBackground: checked }))
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="transparent">Transparent Background</Label>
            <Switch
              id="transparent"
              checked={exportOptions.transparent}
              onCheckedChange={(checked) =>
                setExportOptions(prev => ({ ...prev, transparent: checked }))
              }
              disabled={exportOptions.format === 'jpg'}
            />
          </div>

          <div className="space-y-2">
            <Label>Include Layers</Label>
            <div className="space-y-2">
              {layers.map(layer => (
                <div key={layer.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={exportOptions.includeLayers.includes(layer.id)}
                      onCheckedChange={(checked) => {
                        setExportOptions(prev => ({
                          ...prev,
                          includeLayers: checked
                            ? [...prev.includeLayers, layer.id]
                            : prev.includeLayers.filter(id => id !== layer.id)
                        }))
                      }}
                    />
                    <span className="text-sm">{layer.name}</span>
                  </div>
                  <Badge variant={layer.visible ? "default" : "secondary"}>
                    {layer.strokes.length + layer.annotations.length} items
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Preview */}
      {previewUrl && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="aspect-video bg-muted rounded-lg overflow-hidden">
              <img 
                src={previewUrl} 
                alt="Export preview" 
                className="w-full h-full object-contain"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Export Actions */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Export</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Button
            onClick={handleExport}
            disabled={isExporting}
            className="w-full"
          >
            <Download className="h-4 w-4 mr-2" />
            {isExporting ? 'Exporting...' : 'Download Image'}
          </Button>

          <Button
            variant="outline"
            onClick={handleCopyToClipboard}
            className="w-full"
          >
            <Copy className="h-4 w-4 mr-2" />
            Copy to Clipboard
          </Button>

          <Button
            variant="outline"
            className="w-full"
            onClick={() => {
              toast(
                <>
                  <span className="font-bold">Coming Soon</span>
                  <div>Share functionality will be available soon</div>
                </>
              )
            }}
          >
            <Share2 className="h-4 w-4 mr-2" />
            Share
          </Button>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-2">
          <Button variant="outline" size="sm" className="flex flex-col gap-1 h-16">
            <Video className="h-4 w-4" />
            <span className="text-xs">Record Video</span>
          </Button>
          
          <Button variant="outline" size="sm" className="flex flex-col gap-1 h-16">
            <Printer className="h-4 w-4" />
            <span className="text-xs">Print</span>
          </Button>
          
          <Button variant="outline" size="sm" className="flex flex-col gap-1 h-16">
            <Cloud className="h-4 w-4" />
            <span className="text-xs">Save to Cloud</span>
          </Button>
          
          <Button variant="outline" size="sm" className="flex flex-col gap-1 h-16">
            <Eye className="h-4 w-4" />
            <span className="text-xs">Preview</span>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}