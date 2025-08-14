import { useCallback, useRef, useEffect } from 'react'
import { Camera } from '@mediapipe/camera_utils'
import { useAirDrawStore } from '../store/airdraw-store'
import { toast } from 'sonner'

export function useCamera() {
  const { camera, actions } = useAirDrawStore()
  const videoRef = useRef<HTMLVideoElement>(null)
  const cameraRef = useRef<Camera | null>(null)

  const startCamera = useCallback(async (onFrame?: () => Promise<void>) => {
    try {
      actions.setCameraState({ error: null })
      
      if (cameraRef.current) {
        await cameraRef.current.stop()
        cameraRef.current = null
      }

      if (!videoRef.current) {
        throw new Error('Video element not found')
      }

      const cameraInstance = new Camera(videoRef.current, {
        onFrame: onFrame || (() => Promise.resolve()),
        width: camera.resolution.width,
        height: camera.resolution.height,
      })

      await cameraInstance.start()
      cameraRef.current = cameraInstance

      actions.setCameraState({
        isActive: true,
        hasPermission: true,
        error: null,
      })

  toast("Camera Started: Hand tracking is now active")

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Camera access failed'
      actions.setCameraState({
        isActive: false,
        hasPermission: false,
        error: errorMessage,
      })
      
  toast(`Camera Error: ${errorMessage}`)
    }
  }, [camera.resolution, actions])

  const stopCamera = useCallback(async () => {
    if (cameraRef.current) {
      await cameraRef.current.stop()
      cameraRef.current = null
    }
    actions.setCameraState({ isActive: false })
  }, [actions])

  const uploadFile = useCallback((file: File) => {
    if (!videoRef.current) return

    const url = URL.createObjectURL(file)
    videoRef.current.src = url
    videoRef.current.play()

    actions.setCameraState({
      isActive: false,
      error: null,
    })

  toast(`File Uploaded: Using ${file.name} as background`)
  }, [actions])

  const switchToDrawingBoard = useCallback(() => {
    actions.setCameraState({
      isActive: false,
      mode: 'mouse',
      error: null,
    })
    
    if (videoRef.current) {
      videoRef.current.style.display = 'none'
    }

  toast("Drawing Board Active: Use mouse or touch to draw")
  }, [actions])

  useEffect(() => {
    return () => {
      if (cameraRef.current) {
        cameraRef.current.stop()
      }
    }
  }, [])

  return {
    videoRef,
    startCamera,
    stopCamera,
    uploadFile,
    switchToDrawingBoard,
  }
}