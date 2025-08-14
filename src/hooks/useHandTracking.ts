import { useCallback, useRef, useEffect } from 'react'
import { Hands } from '@mediapipe/hands'
import { drawConnectors, drawLandmarks,} from '@mediapipe/drawing_utils'
import { HAND_CONNECTIONS } from '@mediapipe/hands';
import { useAirDrawStore } from '../store/airdraw-store'
import type { Point, DetectedGesture } from '../types'

export function useHandTracking() {
  const { handTracking, camera, actions } = useAirDrawStore()
  const handsRef = useRef<Hands | null>(null)
  const smoothingBuffer = useRef<Point[]>([])
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null)

  const initializeHands = useCallback((videoElement: HTMLVideoElement) => {
    const hands = new Hands({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
    })

    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: handTracking.confidence,
      minTrackingConfidence: handTracking.confidence,
      selfieMode: camera.isMirrored,
    })

    hands.onResults((results) => {
      processHandResults(results)
    })

    handsRef.current = hands
    return hands
  }, [handTracking.confidence, camera.isMirrored])

  const processHandResults = useCallback((results: any) => {
    if (!overlayCanvasRef.current) return

    const canvas = overlayCanvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Clear overlay
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    const handsLms = results.multiHandLandmarks || []
    const gestures: DetectedGesture[] = []

    for (const landmarks of handsLms) {
      // Draw hand connections and landmarks
      drawConnectors(ctx, landmarks, HAND_CONNECTIONS, {
        color: '#60a5fa',
        lineWidth: 2,
      })
      drawLandmarks(ctx, landmarks, {
        color: '#fbbf24',
        lineWidth: 1,
        radius: 3,
      })

      // Detect gestures
      const detectedGestures = detectGestures(landmarks, canvas)
      gestures.push(...detectedGestures)

      // Draw gesture indicators
      drawGestureIndicators(ctx, detectedGestures)
    }

    actions.setHandTrackingState({
      landmarks: handsLms,
      gestures,
    })
  }, [actions])

  const detectGestures = useCallback((landmarks: any[], canvas: HTMLCanvasElement): DetectedGesture[] => {
    const gestures: DetectedGesture[] = []

    // Get key landmarks
    const thumbTip = landmarks[4]
    const indexTip = landmarks[8]
    const middleTip = landmarks[12]
    const ringTip = landmarks[16]
    const pinkyTip = landmarks[20]
    const wrist = landmarks[0]

    // Calculate distances
    const thumbIndexDistance = Math.hypot(
      thumbTip.x - indexTip.x,
      thumbTip.y - indexTip.y
    )

    const wristToIndex = Math.hypot(
      wrist.x - indexTip.x,
      wrist.y - indexTip.y
    )

    // Pinch detection
    const pinchThreshold = wristToIndex * 0.15
    if (thumbIndexDistance < pinchThreshold) {
      const position = smoothPoint({
        x: camera.isMirrored ? (1 - indexTip.x) * canvas.width : indexTip.x * canvas.width,
        y: indexTip.y * canvas.height,
      })

      gestures.push({
        type: 'pinch',
        confidence: Math.max(0, 1 - (thumbIndexDistance / pinchThreshold)),
        position,
      })
    }

    // Point gesture (index finger extended, others closed)
    const indexExtended = indexTip.y < landmarks[6].y // Index tip above PIP
    const middleClosed = middleTip.y > landmarks[10].y // Middle tip below PIP
    const ringClosed = ringTip.y > landmarks[14].y // Ring tip below PIP
    const pinkyClosed = pinkyTip.y > landmarks[18].y // Pinky tip below PIP

    if (indexExtended && middleClosed && ringClosed && pinkyClosed) {
      gestures.push({
        type: 'point',
        confidence: 0.9,
        position: {
          x: camera.isMirrored ? (1 - indexTip.x) * canvas.width : indexTip.x * canvas.width,
          y: indexTip.y * canvas.height,
        },
      })
    }

    return gestures
  }, [camera.isMirrored])

  const smoothPoint = useCallback((rawPoint: Point): Point => {
    smoothingBuffer.current.push(rawPoint)
    if (smoothingBuffer.current.length > 5) {
      smoothingBuffer.current.shift()
    }

    const avg = smoothingBuffer.current.reduce(
      (acc, pt) => {
        acc.x += pt.x
        acc.y += pt.y
        return acc
      },
      { x: 0, y: 0 }
    )

    avg.x /= smoothingBuffer.current.length
    avg.y /= smoothingBuffer.current.length
    return avg
  }, [])

  const drawGestureIndicators = useCallback((ctx: CanvasRenderingContext2D, gestures: DetectedGesture[]) => {
    gestures.forEach(gesture => {
      const { position, type, confidence } = gesture
      
      ctx.save()
      ctx.globalAlpha = confidence
      
      if (type === 'pinch') {
        // Draw pinch indicator
        ctx.beginPath()
        ctx.arc(position.x, position.y, 8, 0, Math.PI * 2)
        ctx.fillStyle = '#ef4444'
        ctx.fill()
        ctx.strokeStyle = '#ffffff'
        ctx.lineWidth = 2
        ctx.stroke()
      } else if (type === 'point') {
        // Draw point indicator
        ctx.beginPath()
        ctx.arc(position.x, position.y, 6, 0, Math.PI * 2)
        ctx.fillStyle = '#10b981'
        ctx.fill()
      }
      
      ctx.restore()
    })
  }, [])

  const calibrateHandTracking = useCallback(() => {
    // Implement calibration logic
    actions.setHandTrackingState({ isCalibrated: true })
  }, [actions])

  useEffect(() => {
    return () => {
      if (handsRef.current) {
        handsRef.current.close()
      }
    }
  }, [])

  return {
    overlayCanvasRef,
    initializeHands,
    calibrateHandTracking,
    processHandResults,
  }
}