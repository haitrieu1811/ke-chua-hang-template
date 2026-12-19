/* eslint-disable react-hooks/set-state-in-effect */
'use client'

import * as React from 'react'
import { useTheme } from 'next-themes'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { Maximize2, Minimize2, Pause, Play, RotateCcw, Ruler } from 'lucide-react'

import { buildProductRack3D, detectRackStyle, getDefaultDimensions } from '@/lib/rack-3d-models'
import { cn } from '@/lib/utils'

interface Product3DViewerProps {
  rackStyleKey: string
  categoryName?: string | null
  productName: string
  className?: string
}

export default function Product3DViewer({ rackStyleKey, categoryName, productName, className }: Product3DViewerProps) {
  const { resolvedTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  const isDark = mounted ? resolvedTheme === 'dark' : false

  const detectedStyle = React.useMemo(() => detectRackStyle(rackStyleKey, categoryName), [rackStyleKey, categoryName])
  const baseDims = React.useMemo(() => getDefaultDimensions(detectedStyle), [detectedStyle])

  const [tiers, setTiers] = React.useState<number>(baseDims.defaultTiers)
  const [autoRotate, setAutoRotate] = React.useState(true)
  const [isFullscreen, setIsFullscreen] = React.useState(false)

  React.useEffect(() => {
    setTiers(baseDims.defaultTiers)
  }, [baseDims.defaultTiers])

  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const canvasHostRef = React.useRef<HTMLDivElement | null>(null)
  const controlsRef = React.useRef<OrbitControls | null>(null)
  const cameraRef = React.useRef<THREE.PerspectiveCamera | null>(null)
  const defaultCameraPosRef = React.useRef<THREE.Vector3>(new THREE.Vector3(2.8, 2.0, 3.2))
  const defaultTargetRef = React.useRef<THREE.Vector3>(new THREE.Vector3(0, 1.0, 0))

  React.useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate
    }
  }, [autoRotate])

  React.useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  const handleResetView = React.useCallback(() => {
    if (!cameraRef.current || !controlsRef.current) return
    cameraRef.current.position.copy(defaultCameraPosRef.current)
    controlsRef.current.target.copy(defaultTargetRef.current)
    controlsRef.current.update()
  }, [])

  const handleToggleFullscreen = React.useCallback(() => {
    const el = containerRef.current
    if (!el) return
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {})
    } else {
      document.exitFullscreen?.().catch(() => {})
    }
  }, [])

  React.useEffect(() => {
    const host = canvasHostRef.current
    if (!host) return

    const width = host.clientWidth || 640
    const height = host.clientHeight || 480

    // 1. Scene & Studio Background
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(isDark ? '#0f172a' : '#e8edf4')

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60)
    cameraRef.current = camera

    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(width, height)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = isDark ? 1.1 : 1.05
    host.innerHTML = ''
    host.appendChild(renderer.domElement)

    // 2. Studio Lighting
    const ambient = new THREE.AmbientLight(0xffffff, isDark ? 0.85 : 1.05)
    scene.add(ambient)

    const hemi = new THREE.HemisphereLight(0xffffff, isDark ? 0x1e293b : 0x94a3b8, 0.85)
    scene.add(hemi)

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35)
    keyLight.position.set(4.5, 7.5, 5.5)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.set(1024, 1024)
    keyLight.shadow.camera.near = 1
    keyLight.shadow.camera.far = 20
    keyLight.shadow.camera.left = -4
    keyLight.shadow.camera.right = 4
    keyLight.shadow.camera.top = 4
    keyLight.shadow.camera.bottom = -4
    keyLight.shadow.bias = -0.0005
    scene.add(keyLight)

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.55)
    fillLight.position.set(-4, 3, -3.5)
    scene.add(fillLight)

    // 3. Sàn bóng đổ mềm + lưới tỷ lệ (1 ô = 0.5m)
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14),
      new THREE.ShadowMaterial({ opacity: isDark ? 0.45 : 0.2 }),
    )
    shadowPlane.rotation.x = -Math.PI / 2
    shadowPlane.receiveShadow = true
    scene.add(shadowPlane)

    const grid = new THREE.GridHelper(8, 16, isDark ? 0x334155 : 0x94a3b8, isDark ? 0x1e293b : 0xcbd5e1)
    grid.position.y = 0.002
    scene.add(grid)

    // 4. Dựng mô hình kệ 3D đúng tỷ lệ
    const { group: rackGroup } = buildProductRack3D(rackStyleKey, categoryName, tiers)
    scene.add(rackGroup)

    // Tự căn camera vừa khung nhìn theo kích thước thật của kệ
    const box = new THREE.Box3().setFromObject(rackGroup)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())
    const maxDim = Math.max(size.x, size.y, size.z)
    const dist = maxDim * 1.55

    defaultTargetRef.current.copy(center)
    defaultCameraPosRef.current.set(center.x + dist * 0.72, center.y + dist * 0.36, center.z + dist * 0.82)
    camera.position.copy(defaultCameraPosRef.current)

    // 5. OrbitControls 360°
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.copy(defaultTargetRef.current)
    controls.enableDamping = true
    controls.dampingFactor = 0.07
    controls.minDistance = maxDim * 0.65
    controls.maxDistance = maxDim * 3.2
    controls.maxPolarAngle = Math.PI / 2 - 0.03
    controls.autoRotate = autoRotate
    controls.autoRotateSpeed = 1.4
    controls.update()
    controlsRef.current = controls

    const onResize = () => {
      if (!host) return
      const w = host.clientWidth || 640
      const h = host.clientHeight || 480
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }

    const resizeObserver = new ResizeObserver(onResize)
    resizeObserver.observe(host)

    let animId = 0
    const animate = () => {
      animId = requestAnimationFrame(animate)
      controls.update()
      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(animId)
      resizeObserver.disconnect()
      controls.dispose()
      renderer.dispose()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rackStyleKey, categoryName, tiers, isDark])

  const tierOptions = React.useMemo(() => {
    const arr: number[] = []
    for (let i = baseDims.minTiers; i <= baseDims.maxTiers; i++) {
      arr.push(i)
    }
    return arr
  }, [baseDims.minTiers, baseDims.maxTiers])

  return (
    <div
      ref={containerRef}
      aria-label={`Mô hình 3D ${productName}`}
      className={cn(
        'relative aspect-4/3 w-full overflow-hidden rounded-2xl border border-border/80 bg-muted shadow-md select-none',
        isFullscreen && 'aspect-auto h-screen w-screen rounded-none border-none',
        className,
      )}
    >
      <div ref={canvasHostRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Thông số kích thước chuẩn (mm) */}
      <div className="pointer-events-none absolute top-3 left-3 z-10 flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-border/60 bg-background/85 px-2.5 py-1 text-[11px] font-bold text-foreground backdrop-blur-md shadow-xs">
          <Ruler className="size-3.5 text-orange-500" />
          <span>
            D {baseDims.lengthMm} × R {baseDims.depthMm} × C {baseDims.heightMm} mm
          </span>
        </span>
      </div>

      {/* Thanh công cụ xoay / reset / toàn màn hình */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setAutoRotate((prev) => !prev)}
          title={autoRotate ? 'Tạm dừng tự xoay' : 'Tự động xoay 360°'}
          className="inline-flex size-8 items-center justify-center rounded-lg border border-border/60 bg-background/85 text-foreground backdrop-blur-md hover:border-primary/50 hover:text-primary transition-colors cursor-pointer"
        >
          {autoRotate ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
        </button>
        <button
          type="button"
          onClick={handleResetView}
          title="Đặt lại góc nhìn"
          className="inline-flex size-8 items-center justify-center rounded-lg border border-border/60 bg-background/85 text-foreground backdrop-blur-md hover:border-primary/50 hover:text-primary transition-colors cursor-pointer"
        >
          <RotateCcw className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={handleToggleFullscreen}
          title={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
          className="inline-flex size-8 items-center justify-center rounded-lg border border-border/60 bg-background/85 text-foreground backdrop-blur-md hover:border-primary/50 hover:text-primary transition-colors cursor-pointer"
        >
          {isFullscreen ? <Minimize2 className="size-3.5" /> : <Maximize2 className="size-3.5" />}
        </button>
      </div>

      {/* Chọn số tầng trực tiếp trên mô hình 3D */}
      <div className="absolute bottom-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1 rounded-xl border border-border/60 bg-background/85 p-1 backdrop-blur-md shadow-xs">
          {tierOptions.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setTiers(n)}
              className={cn(
                'rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer',
                tiers === n
                  ? 'bg-primary text-primary-foreground shadow-2xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {n} tầng
            </button>
          ))}
        </div>

        <span className="pointer-events-none hidden sm:inline-block rounded-lg bg-background/80 px-2.5 py-1 text-[11px] font-medium text-muted-foreground backdrop-blur-md">
          Kéo xoay 360° • Cuộn để phóng to
        </span>
      </div>
    </div>
  )
}
