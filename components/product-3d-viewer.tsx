/* eslint-disable react-hooks/refs */
/* eslint-disable react-hooks/set-state-in-effect */
'use client'

import * as React from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useTheme } from 'next-themes'
import { useForm } from 'react-hook-form'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import z from 'zod'
import {
  Camera,
  Loader2,
  Maximize2,
  Minimize2,
  Palette,
  Pause,
  Phone,
  Play,
  RotateCcw,
  Ruler,
  Send,
  SlidersHorizontal,
  User,
  X,
} from 'lucide-react'

import contactApis from '@/apis/contact.api'
import mediaApis from '@/apis/media.api'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { toast } from '@/components/ui/toast'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useDebounce } from '@/hooks/use-debounce'
import {
  buildHumanScaleFigure,
  buildProductRack3D,
  detectRackStyle,
  getDefaultDimensions,
  RACK_COLOR_OPTIONS,
  RackColorPreset,
  RackStyle,
  type SelectableRackColor,
} from '@/lib/rack-3d-models'
import { cn } from '@/lib/utils'

const VN_PHONE_REGEX = /^(0|\+84)[35789]\d{8}$/

const Quick3DQuoteSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, { error: 'Vui lòng nhập họ và tên' })
    .max(120, { error: 'Họ và tên không được vượt quá 120 ký tự' }),
  phone: z
    .string()
    .trim()
    .min(1, { error: 'Vui lòng nhập số điện thoại' })
    .transform((v) => v.replace(/[\s.-]/g, ''))
    .refine((v) => VN_PHONE_REGEX.test(v), {
      error: 'Số điện thoại không hợp lệ (VD: 0971069294 hoặc +84971069294)',
    }),
})

type Quick3DQuoteFormValues = z.infer<typeof Quick3DQuoteSchema>

interface Product3DViewerProps {
  rackStyleKey: string
  categoryName?: string | null
  productName: string
  className?: string
}

export default function Product3DViewer({ rackStyleKey, categoryName, productName, className }: Product3DViewerProps) {
  const t = useTranslations('Product3DViewer')
  const { resolvedTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  const isDark = mounted ? resolvedTheme === 'dark' : false

  const detectedStyle = React.useMemo(() => detectRackStyle(rackStyleKey, categoryName), [rackStyleKey, categoryName])
  const baseDims = React.useMemo(() => getDefaultDimensions(detectedStyle), [detectedStyle])

  const [tiers, setTiers] = React.useState<number>(baseDims.defaultTiers)
  const [lengthCm, setLengthCm] = React.useState<number>(Math.round(baseDims.lengthMm / 10))
  const [depthCm, setDepthCm] = React.useState<number>(Math.round(baseDims.depthMm / 10))
  const [heightCm, setHeightCm] = React.useState<number>(Math.round(baseDims.heightMm / 10))
  const [colorPreset, setColorPreset] = React.useState<RackColorPreset>(RackColorPreset.DEFAULT)
  const [showHuman, setShowHuman] = React.useState(false)
  const [humanHeightCm, setHumanHeightCm] = React.useState(170)
  const [showCustomizer, setShowCustomizer] = React.useState(false)
  const [autoRotate, setAutoRotate] = React.useState(true)
  const [isFullscreen, setIsFullscreen] = React.useState(false)
  const [quoteModalOpen, setQuoteModalOpen] = React.useState(false)
  const [quotePreviewUrl, setQuotePreviewUrl] = React.useState<string | null>(null)
  const [quoteSubmitting, setQuoteSubmitting] = React.useState(false)

  const quoteForm = useForm<Quick3DQuoteFormValues>({
    resolver: zodResolver(Quick3DQuoteSchema),
    defaultValues: { fullName: '', phone: '' },
  })

  // Debounce kích thước & chiều cao người 1 giây để chỉ dựng lại cảnh 3D sau khi người dùng ngừng kéo (tránh giật lag)
  const debouncedLengthCm = useDebounce(lengthCm, 1000)
  const debouncedDepthCm = useDebounce(depthCm, 1000)
  const debouncedHeightCm = useDebounce(heightCm, 1000)
  const debouncedHumanHeightCm = useDebounce(humanHeightCm, 1000)

  React.useEffect(() => {
    setTiers(baseDims.defaultTiers)
    setLengthCm(Math.round(baseDims.lengthMm / 10))
    setDepthCm(Math.round(baseDims.depthMm / 10))
    setHeightCm(Math.round(baseDims.heightMm / 10))
    setColorPreset(RackColorPreset.DEFAULT)
  }, [baseDims.defaultTiers, baseDims.lengthMm, baseDims.depthMm, baseDims.heightMm])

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

  const handleResetConfig = React.useCallback(() => {
    setTiers(baseDims.defaultTiers)
    setLengthCm(Math.round(baseDims.lengthMm / 10))
    setDepthCm(Math.round(baseDims.depthMm / 10))
    setHeightCm(Math.round(baseDims.heightMm / 10))
    setColorPreset(RackColorPreset.DEFAULT)
  }, [baseDims])

  const handleToggleFullscreen = React.useCallback(() => {
    const el = containerRef.current
    if (!el) return
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {})
    } else {
      document.exitFullscreen?.().catch(() => {})
    }
  }, [])

  const handleCaptureSnapshot = React.useCallback(() => {
    const canvas = canvasHostRef.current?.querySelector('canvas')
    if (!canvas) return
    try {
      const dataUrl = canvas.toDataURL('image/png')
      const link = document.createElement('a')
      link.download = `ke-kim-phu-3d-${lengthCm}x${depthCm}x${heightCm}cm-${tiers}tang.png`
      link.href = dataUrl
      link.click()
      toast.add({
        title: t('captureSuccess'),
        type: 'success',
      })
    } catch {
      toast.add({
        title: t('captureError'),
        type: 'error',
      })
    }
  }, [lengthCm, depthCm, heightCm, tiers, t])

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

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true,
    })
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

    // 4. Dựng mô hình kệ 3D đúng tỷ lệ & màu sơn tùy chỉnh
    const { group: rackGroup } = buildProductRack3D(rackStyleKey, categoryName, {
      tiers,
      lengthMm: debouncedLengthCm * 10,
      depthMm: debouncedDepthCm * 10,
      heightMm: debouncedHeightCm * 10,
      colorPreset,
    })
    scene.add(rackGroup)

    // Mô hình người tỷ lệ thực đứng cạnh kệ để dễ hình dung kích cỡ
    if (showHuman) {
      const human = buildHumanScaleFigure(debouncedHumanHeightCm)
      human.position.set(debouncedLengthCm / 200 + 0.55, 0, debouncedDepthCm / 200 - 0.05)
      human.rotation.y = -0.25
      scene.add(human)
    }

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
  }, [
    rackStyleKey,
    categoryName,
    tiers,
    debouncedLengthCm,
    debouncedDepthCm,
    debouncedHeightCm,
    colorPreset,
    showHuman,
    debouncedHumanHeightCm,
    isDark,
  ])

  const tierOptions = React.useMemo(() => {
    const arr: number[] = []
    for (let i = baseDims.minTiers; i <= baseDims.maxTiers; i++) {
      arr.push(i)
    }
    return arr
  }, [baseDims.minTiers, baseDims.maxTiers])

  const activeColorPreset = React.useMemo<SelectableRackColor>(() => {
    if (colorPreset !== RackColorPreset.DEFAULT) return colorPreset
    switch (detectedStyle) {
      case RackStyle.SLOTTED_V:
        return RackColorPreset.LIGHT_GRAY
      case RackStyle.DISPLAY:
        return RackColorPreset.WHITE
      case RackStyle.SELECTIVE_PALLET:
      case RackStyle.MEDIUM_DUTY:
      default:
        return RackColorPreset.BLUE_ORANGE
    }
  }, [colorPreset, detectedStyle])

  const isModified =
    tiers !== baseDims.defaultTiers ||
    lengthCm !== Math.round(baseDims.lengthMm / 10) ||
    depthCm !== Math.round(baseDims.depthMm / 10) ||
    heightCm !== Math.round(baseDims.heightMm / 10) ||
    colorPreset !== RackColorPreset.DEFAULT

  const handleOpenQuoteModal = React.useCallback(() => {
    const canvas = canvasHostRef.current?.querySelector('canvas')
    if (canvas) {
      try {
        setQuotePreviewUrl(canvas.toDataURL('image/png'))
      } catch {
        setQuotePreviewUrl(null)
      }
    }
    quoteForm.reset({ fullName: '', phone: '' })
    setQuoteModalOpen(true)
  }, [quoteForm])

  const handleSubmitQuickQuote = quoteForm.handleSubmit(async (values) => {
    setQuoteSubmitting(true)
    try {
      let uploadedImageUrl: string | undefined

      const canvas = canvasHostRef.current?.querySelector('canvas')
      if (canvas) {
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob((b) => resolve(b), 'image/png'))
        if (blob) {
          const file = new File([blob], `3d-config-${lengthCm}x${depthCm}x${heightCm}-${tiers}tang.png`, {
            type: 'image/png',
          })
          const uploadRes = await mediaApis.uploadImage(file)
          uploadedImageUrl = uploadRes.payload.url
        }
      }

      const colorName = t(`colors.${activeColorPreset}`)
      const configNote = `Cấu hình 3D: ${productName} | Màu: ${colorName} | ${tiers} tầng | Kích thước: D ${lengthCm} × R ${depthCm} × C ${heightCm} cm`

      await contactApis.create({
        fullName: values.fullName,
        phone: values.phone,
        interestedProducts: [productName],
        note: configNote,
        imageUrl: uploadedImageUrl,
      })

      toast.add({
        title: t('quoteModal.successToast'),
        type: 'success',
      })
      setQuoteModalOpen(false)
      quoteForm.reset({ fullName: '', phone: '' })
    } catch {
      toast.add({
        title: t('quoteModal.errorToast'),
        type: 'error',
      })
    } finally {
      setQuoteSubmitting(false)
    }
  })

  const customizerPanel = showCustomizer ? (
    <div
      className={cn(
        'overflow-y-auto rounded-2xl border border-border/80 bg-card/95 p-3.5 shadow-2xl backdrop-blur-md space-y-3',
        isFullscreen
          ? 'absolute top-14 right-3 z-20 w-[min(420px,calc(100vw-1.5rem))] max-h-[min(580px,calc(100vh-6rem))]'
          : 'mt-3 w-full lg:mt-0 lg:absolute lg:top-0 lg:left-[calc(100%+12px)] lg:z-30 lg:w-[380px] xl:w-[420px] lg:max-h-full',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2.5">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-foreground">
          <Palette className="size-4 text-orange-500" />
          <span>{t('customizerTitle')}</span>
        </div>
        <div className="flex items-center gap-2">
          {isModified && (
            <button
              type="button"
              onClick={handleResetConfig}
              className="inline-flex items-center gap-1 rounded-lg border border-primary/30 bg-primary/10 px-2 py-1 text-[11px] font-bold text-primary hover:bg-primary hover:text-primary-foreground transition-colors cursor-pointer"
            >
              <RotateCcw className="size-3" />
              <span>{t('resetDefault')}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowCustomizer(false)}
            aria-label={t('closePanel')}
            className="inline-flex size-7 items-center justify-center rounded-lg border border-border/70 bg-background/80 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
          >
            <X className="size-3.5" />
          </button>
        </div>
      </div>

      {/* 1. Chọn màu sơn tĩnh điện */}
      <div className="space-y-2">
        <p className="text-xs font-bold text-muted-foreground">{t('colorLabel')}</p>
        <div className="flex flex-wrap gap-2">
          {RACK_COLOR_OPTIONS.map((opt) => {
            const isSelected = activeColorPreset === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setColorPreset(opt.id)}
                className={cn(
                  'inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all cursor-pointer',
                  isSelected
                    ? 'border-primary bg-primary/10 text-primary ring-1 ring-primary/30'
                    : 'border-border/80 bg-background text-foreground hover:border-primary/40',
                )}
              >
                <span className="inline-flex items-center -space-x-1">
                  <span
                    className="size-3.5 rounded-full border border-black/15"
                    style={{ backgroundColor: opt.primarySwatch }}
                  />
                  <span
                    className="size-3.5 rounded-full border border-black/15"
                    style={{ backgroundColor: opt.secondarySwatch }}
                  />
                </span>
                <span>{t(`colors.${opt.id}`)}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 1.5. Chọn số tầng */}
      {tierOptions.length > 1 && (
        <div className="space-y-2">
          <p className="text-xs font-bold text-muted-foreground">{t('tiersLabel')}</p>
          <div className="grid grid-cols-4 gap-1.5">
            {tierOptions.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setTiers(n)}
                className={cn(
                  'rounded-xl border px-2 py-1.5 text-xs font-bold transition-all cursor-pointer',
                  tiers === n
                    ? 'border-primary bg-primary text-primary-foreground shadow-2xs'
                    : 'border-border/80 bg-background text-foreground hover:border-primary/40',
                )}
              >
                {t('tierItem', { count: n })}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 2. Chỉnh kích thước Dài × Rộng × Cao (cm) — hỗ trợ cả nhập số và kéo thanh trượt */}
      <div className="grid grid-cols-1 gap-2.5">
        <div className="space-y-1.5 rounded-xl border border-border/70 bg-muted/30 p-2.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <label htmlFor="rack-3d-length" className="font-semibold text-muted-foreground">
              {t('lengthLabel')}
            </label>
            <input
              id="rack-3d-length"
              type="number"
              min={80}
              max={320}
              step={5}
              value={lengthCm}
              onChange={(e) => {
                const v = Number(e.target.value)
                if (!Number.isNaN(v)) setLengthCm(v)
              }}
              onBlur={() =>
                setLengthCm((prev) => Math.min(320, Math.max(80, prev || Math.round(baseDims.lengthMm / 10))))
              }
              className="w-20 rounded-lg border border-border/80 bg-background px-2 py-0.5 text-right font-mono text-xs font-bold text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary/30"
            />
          </div>
          <Slider
            min={80}
            max={320}
            step={10}
            value={[Math.min(320, Math.max(80, lengthCm))]}
            onValueChange={(val) => {
              const next = Array.isArray(val) ? val[0] : val
              if (typeof next === 'number') setLengthCm(next)
            }}
            aria-label={t('lengthLabel')}
            className="py-1"
          />
        </div>

        <div className="space-y-1.5 rounded-xl border border-border/70 bg-muted/30 p-2.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <label htmlFor="rack-3d-depth" className="font-semibold text-muted-foreground">
              {t('depthLabel')}
            </label>
            <input
              id="rack-3d-depth"
              type="number"
              min={30}
              max={120}
              step={5}
              value={depthCm}
              onChange={(e) => {
                const v = Number(e.target.value)
                if (!Number.isNaN(v)) setDepthCm(v)
              }}
              onBlur={() =>
                setDepthCm((prev) => Math.min(120, Math.max(30, prev || Math.round(baseDims.depthMm / 10))))
              }
              className="w-20 rounded-lg border border-border/80 bg-background px-2 py-0.5 text-right font-mono text-xs font-bold text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary/30"
            />
          </div>
          <Slider
            min={30}
            max={120}
            step={5}
            value={[Math.min(120, Math.max(30, depthCm))]}
            onValueChange={(val) => {
              const next = Array.isArray(val) ? val[0] : val
              if (typeof next === 'number') setDepthCm(next)
            }}
            aria-label={t('depthLabel')}
            className="py-1"
          />
        </div>

        <div className="space-y-1.5 rounded-xl border border-border/70 bg-muted/30 p-2.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <label htmlFor="rack-3d-height" className="font-semibold text-muted-foreground">
              {t('heightLabel')}
            </label>
            <input
              id="rack-3d-height"
              type="number"
              min={120}
              max={400}
              step={5}
              value={heightCm}
              onChange={(e) => {
                const v = Number(e.target.value)
                if (!Number.isNaN(v)) setHeightCm(v)
              }}
              onBlur={() =>
                setHeightCm((prev) => Math.min(400, Math.max(120, prev || Math.round(baseDims.heightMm / 10))))
              }
              className="w-20 rounded-lg border border-border/80 bg-background px-2 py-0.5 text-right font-mono text-xs font-bold text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary/30"
            />
          </div>
          <Slider
            min={120}
            max={400}
            step={10}
            value={[Math.min(400, Math.max(120, heightCm))]}
            onValueChange={(val) => {
              const next = Array.isArray(val) ? val[0] : val
              if (typeof next === 'number') setHeightCm(next)
            }}
            aria-label={t('heightLabel')}
            className="py-1"
          />
        </div>
      </div>

      {/* 2.5. Mô hình người đối chiếu chiều cao */}
      <div className="rounded-xl border border-border/70 bg-muted/30 p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-foreground">
            <User className="size-3.5 text-orange-500" />
            <span>{t('humanLabel')}</span>
          </div>
          <Switch checked={showHuman} onCheckedChange={setShowHuman} aria-label={t('humanLabel')} />
        </div>
        {showHuman && (
          <div className="space-y-1.5 pt-0.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-muted-foreground">{t('humanHeightLabel')}</span>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={140}
                  max={200}
                  step={1}
                  value={humanHeightCm}
                  onChange={(e) => {
                    const v = Number(e.target.value)
                    if (!Number.isNaN(v)) setHumanHeightCm(v)
                  }}
                  onBlur={() => setHumanHeightCm((prev) => Math.min(200, Math.max(140, prev || 170)))}
                  aria-label={t('humanHeightLabel')}
                  className="w-16 rounded-lg border border-border/80 bg-background px-2 py-0.5 text-right font-mono text-xs font-bold text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary/30"
                />
                <span className="text-xs font-semibold text-muted-foreground">cm</span>
              </div>
            </div>
            <Slider
              min={140}
              max={200}
              step={1}
              value={[Math.min(200, Math.max(140, humanHeightCm))]}
              onValueChange={(val) => {
                const next = Array.isArray(val) ? val[0] : val
                if (typeof next === 'number') setHumanHeightCm(next)
              }}
              aria-label={t('humanHeightLabel')}
              className="py-1"
            />
          </div>
        )}
      </div>

      {/* 3. Hành động nhanh: Chụp ảnh 3D & Gửi báo giá */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={handleCaptureSnapshot}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-background px-3.5 py-2 text-xs font-bold text-foreground hover:border-primary/50 hover:text-primary transition-colors cursor-pointer"
        >
          <Camera className="size-3.5 text-orange-500" />
          <span>{t('captureBtn')}</span>
        </button>

        <button
          type="button"
          onClick={handleOpenQuoteModal}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-xs hover:bg-primary/90 transition-colors cursor-pointer"
        >
          <Send className="size-3.5" />
          <span>{t('quoteBtn')}</span>
        </button>
      </div>
    </div>
  ) : null

  const quoteModal = quoteModalOpen ? (
    <div
      role="dialog"
      aria-modal="true"
      className={cn(
        'inset-0 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs',
        isFullscreen ? 'absolute z-30' : 'fixed z-50',
      )}
      onClick={() => !quoteSubmitting && setQuoteModalOpen(false)}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-border/80 bg-card p-5 text-foreground shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-black text-foreground">{t('quoteModal.title')}</h3>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{t('quoteModal.desc')}</p>
          </div>
          <button
            type="button"
            disabled={quoteSubmitting}
            onClick={() => setQuoteModalOpen(false)}
            aria-label={t('quoteModal.cancelBtn')}
            className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Xem trước ảnh cấu hình 3D + thông số */}
        {quotePreviewUrl && (
          <div className="overflow-hidden rounded-xl border border-border/80 bg-muted/40">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={quotePreviewUrl} alt={productName} className="h-40 w-full object-cover" />
            <div className="border-t border-border/60 px-3 py-1.5 text-[11px] font-semibold text-muted-foreground">
              {t('dimBadge', { length: lengthCm, depth: depthCm, height: heightCm })} •{' '}
              {t('tierItem', { count: tiers })} • {t(`colors.${activeColorPreset}`)}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmitQuickQuote} className="space-y-3">
          <div className="space-y-1.5">
            <label htmlFor="quick-3d-fullname" className="text-xs font-bold text-foreground">
              {t('quoteModal.nameLabel')} <span className="text-destructive">*</span>
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <input
                id="quick-3d-fullname"
                type="text"
                autoFocus
                placeholder={t('quoteModal.namePlaceholder')}
                {...quoteForm.register('fullName')}
                className="w-full rounded-xl border border-border/80 bg-background pl-9 pr-3 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
            {quoteForm.formState.errors.fullName && (
              <p className="text-xs font-medium text-destructive">{quoteForm.formState.errors.fullName.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="quick-3d-phone" className="text-xs font-bold text-foreground">
              {t('quoteModal.phoneLabel')} <span className="text-destructive">*</span>
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <input
                id="quick-3d-phone"
                type="tel"
                placeholder={t('quoteModal.phonePlaceholder')}
                {...quoteForm.register('phone')}
                className="w-full rounded-xl border border-border/80 bg-background pl-9 pr-3 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
            {quoteForm.formState.errors.phone && (
              <p className="text-xs font-medium text-destructive">{quoteForm.formState.errors.phone.message}</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              disabled={quoteSubmitting}
              onClick={() => setQuoteModalOpen(false)}
              className="rounded-xl border border-border px-3.5 py-2 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
            >
              {t('quoteModal.cancelBtn')}
            </button>
            <button
              type="submit"
              disabled={quoteSubmitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-xs hover:bg-primary/90 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {quoteSubmitting ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
              <span>{quoteSubmitting ? t('quoteModal.submitting') : t('quoteModal.submitBtn')}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  ) : null

  return (
    <div className="relative">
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

        {/* Thông số kích thước hiện tại (cm) */}
        <div className="pointer-events-none absolute top-3 left-3 z-10 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-border/60 bg-background/85 px-2.5 py-1 text-[11px] font-bold text-foreground backdrop-blur-md shadow-xs">
            <Ruler className="size-3.5 text-orange-500" />
            <span>{t('dimBadge', { length: lengthCm, depth: depthCm, height: heightCm })}</span>
          </span>
        </div>

        {/* Thanh công cụ xoay / chụp ảnh / tùy chỉnh / toàn màn hình */}
        <TooltipProvider delay={150}>
          <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
            <Tooltip>
              <TooltipTrigger
                type="button"
                onClick={() => setShowHuman((prev) => !prev)}
                aria-label={showHuman ? t('tooltips.hideHuman', { height: humanHeightCm }) : t('tooltips.showHuman')}
                className={cn(
                  'inline-flex size-8 items-center justify-center rounded-lg border backdrop-blur-md transition-colors cursor-pointer',
                  showHuman
                    ? 'border-orange-500/60 bg-orange-500/15 text-orange-600 dark:text-orange-400'
                    : 'border-border/60 bg-background/85 text-foreground hover:border-primary/50 hover:text-primary',
                )}
              >
                <User className="size-3.5" />
              </TooltipTrigger>
              <TooltipContent side="bottom" portalContainer={isFullscreen ? containerRef.current : undefined}>
                {showHuman ? t('tooltips.hideHuman', { height: humanHeightCm }) : t('tooltips.showHuman')}
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger
                type="button"
                onClick={handleCaptureSnapshot}
                aria-label={t('tooltips.capture')}
                className="inline-flex size-8 items-center justify-center rounded-lg border border-border/60 bg-background/85 text-foreground backdrop-blur-md hover:border-primary/50 hover:text-primary transition-colors cursor-pointer"
              >
                <Camera className="size-3.5" />
              </TooltipTrigger>
              <TooltipContent side="bottom" portalContainer={isFullscreen ? containerRef.current : undefined}>
                {t('tooltips.capture')}
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger
                type="button"
                onClick={() => setShowCustomizer((prev) => !prev)}
                aria-label={showCustomizer ? t('tooltips.hideCustomizer') : t('tooltips.showCustomizer')}
                className={cn(
                  'inline-flex size-8 items-center justify-center rounded-lg border backdrop-blur-md transition-colors cursor-pointer',
                  showCustomizer
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border/60 bg-background/85 text-foreground hover:border-primary/50 hover:text-primary',
                )}
              >
                <SlidersHorizontal className="size-3.5" />
              </TooltipTrigger>
              <TooltipContent side="bottom" portalContainer={isFullscreen ? containerRef.current : undefined}>
                {showCustomizer ? t('tooltips.hideCustomizer') : t('tooltips.showCustomizer')}
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger
                type="button"
                onClick={() => setAutoRotate((prev) => !prev)}
                aria-label={autoRotate ? t('tooltips.pauseRotate') : t('tooltips.playRotate')}
                className="inline-flex size-8 items-center justify-center rounded-lg border border-border/60 bg-background/85 text-foreground backdrop-blur-md hover:border-primary/50 hover:text-primary transition-colors cursor-pointer"
              >
                {autoRotate ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
              </TooltipTrigger>
              <TooltipContent side="bottom" portalContainer={isFullscreen ? containerRef.current : undefined}>
                {autoRotate ? t('tooltips.pauseRotate') : t('tooltips.playRotate')}
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger
                type="button"
                onClick={handleResetView}
                aria-label={t('tooltips.resetView')}
                className="inline-flex size-8 items-center justify-center rounded-lg border border-border/60 bg-background/85 text-foreground backdrop-blur-md hover:border-primary/50 hover:text-primary transition-colors cursor-pointer"
              >
                <RotateCcw className="size-3.5" />
              </TooltipTrigger>
              <TooltipContent side="bottom" portalContainer={isFullscreen ? containerRef.current : undefined}>
                {t('tooltips.resetView')}
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger
                type="button"
                onClick={handleToggleFullscreen}
                aria-label={isFullscreen ? t('tooltips.exitFullscreen') : t('tooltips.fullscreen')}
                className="inline-flex size-8 items-center justify-center rounded-lg border border-border/60 bg-background/85 text-foreground backdrop-blur-md hover:border-primary/50 hover:text-primary transition-colors cursor-pointer"
              >
                {isFullscreen ? <Minimize2 className="size-3.5" /> : <Maximize2 className="size-3.5" />}
              </TooltipTrigger>
              <TooltipContent side="bottom" portalContainer={isFullscreen ? containerRef.current : undefined}>
                {isFullscreen ? t('tooltips.exitFullscreen') : t('tooltips.fullscreen')}
              </TooltipContent>
            </Tooltip>
          </div>
        </TooltipProvider>

        {/* Gợi ý thao tác 3D */}
        <div className="pointer-events-none absolute bottom-3 right-3 z-10 hidden sm:block">
          <span className="inline-block rounded-lg bg-background/80 px-2.5 py-1 text-[11px] font-medium text-muted-foreground backdrop-blur-md">
            {t('dragHint')}
          </span>
        </div>

        {/* Bảng tùy chỉnh & Modal báo giá bên trong khi ở chế độ Toàn màn hình */}
        {isFullscreen && customizerPanel}
        {isFullscreen && quoteModal}
      </div>

      {/* Bảng tùy chỉnh & Modal báo giá ở ngoài frame xem 3D khi chưa phóng to toàn màn hình */}
      {!isFullscreen && customizerPanel}
      {!isFullscreen && quoteModal}
    </div>
  )
}
