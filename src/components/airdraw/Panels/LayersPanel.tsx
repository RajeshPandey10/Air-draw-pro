
import { useAirDrawStore } from '../../../store/airdraw-store'
import { Button } from '../../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card'
import { Slider } from '../../../components/ui/slider'
import { Badge } from '../../../components/ui/badge'
import {
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Plus,
  Trash2,
  GripVertical,
  Copy
} from 'lucide-react'
import { cn } from '../../../lib/utils'

export function LayersPanel() {
  const {
    layers,
    activeLayerId,
    actions
  } = useAirDrawStore()

  const sortedLayers = [...layers].sort((a, b) => b.order - a.order)

  return (
    <div className="p-4 space-y-6">
      {/* Layer Controls */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium">Layers</CardTitle>
            <Button
              size="sm"
              onClick={() => actions.addLayer()}
              className="h-8 w-8 p-0"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {sortedLayers.map((layer) => {
            const isActive = layer.id === activeLayerId
            const strokeCount = layer.strokes.length
            const annotationCount = layer.annotations.length
            
            return (
              <div
                key={layer.id}
                className={cn(
                  "p-3 rounded-lg border cursor-pointer transition-all",
                  isActive 
                    ? "border-primary bg-primary/5" 
                    : "border-border hover:border-primary/50"
                )}
                onClick={() => actions.setActiveLayer(layer.id)}
              >
                <div className="flex items-center gap-2">
                  <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium truncate">
                        {layer.name}
                      </span>
                      {isActive && (
                        <Badge variant="secondary" className="text-xs">
                          Active
                        </Badge>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {strokeCount} strokes, {annotationCount} annotations
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 w-6 p-0"
                      onClick={(e) => {
                        e.stopPropagation()
                        actions.toggleLayerVisibility(layer.id)
                      }}
                    >
                      {layer.visible ? (
                        <Eye className="h-3 w-3" />
                      ) : (
                        <EyeOff className="h-3 w-3 text-muted-foreground" />
                      )}
                    </Button>
                    
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 w-6 p-0"
                      onClick={(e) => {
                        e.stopPropagation()
                        // Toggle lock functionality would go here
                      }}
                    >
                      {layer.locked ? (
                        <Lock className="h-3 w-3 text-muted-foreground" />
                      ) : (
                        <Unlock className="h-3 w-3" />
                      )}
                    </Button>
                  </div>
                </div>
                
                {/* Layer Opacity */}
                <div className="mt-2 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Opacity</span>
                    <span className="text-xs text-muted-foreground">
                      {Math.round(layer.opacity * 100)}%
                    </span>
                  </div>
                  <Slider
                    value={[layer.opacity * 100]}
                    onValueChange={([value]) => {
                      // Update layer opacity
                      const updatedLayers = layers.map(l => 
                        l.id === layer.id ? { ...l, opacity: value / 100 } : l
                      )
                      // This would need to be implemented in the store
                    }}
                    min={0}
                    max={100}
                    step={5}
                    className="w-full"
                  />
                </div>
              </div>
            )
          })}
        </CardContent>
      </Card>

      {/* Layer Actions */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Layer Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-start"
            onClick={() => {
              const activeLayer = layers.find(l => l.id === activeLayerId)
              if (activeLayer) {
                actions.addLayer(`${activeLayer.name} Copy`)
              }
            }}
          >
            <Copy className="h-4 w-4 mr-2" />
            Duplicate Layer
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-start text-destructive hover:text-destructive"
            onClick={() => actions.removeLayer(activeLayerId)}
            disabled={layers.length <= 1}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete Layer
          </Button>
        </CardContent>
      </Card>

      {/* Layer Blending */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Blending</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Blend Mod</label>
            <select className="w-full mt-1 p-2 rounded border border-border bg-background text-foreground">
              <option value="normal">Normal</option>
              <option value="multiply">Multiply</option>
              <option value="screen">Screen</option>
              <option value="overlay">Overlay</option>
              <option value="soft-light">Soft Light</option>
              <option value="hard-light">Hard Light</option>
              <option value="color-dodge">Color Dodge</option>
              <option value="color-burn">Color Burn</option>
            </select>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}