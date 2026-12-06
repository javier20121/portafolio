import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import './RRSSCarousel.css'

type Crop = {
  source: '/rrss.png' | '/RRSS-07.png'
  x: number
  y: number
  width: number
  height: number
  alt: string
}

type CarouselCard = {
  root: THREE.Group
  angle: number
  imageMaterial: THREE.MeshBasicMaterial
  frameMaterial: THREE.MeshBasicMaterial
}

const CROPS: Crop[] = [
  { source: '/rrss.png', x: 0.038, y: 0.254, width: 0.211, height: 0.294, alt: 'Consejos de higiene bucodental' },
  { source: '/rrss.png', x: 0.269, y: 0.254, width: 0.211, height: 0.294, alt: 'Publicación sobre hilo dental' },
  { source: '/rrss.png', x: 0.500, y: 0.254, width: 0.211, height: 0.294, alt: 'Promoción de herramientas' },
  { source: '/rrss.png', x: 0.730, y: 0.254, width: 0.211, height: 0.294, alt: 'Publicidad de herramientas para construcción' },
  { source: '/rrss.png', x: 0.038, y: 0.580, width: 0.211, height: 0.294, alt: 'Promoción de reparación de celulares' },
  { source: '/rrss.png', x: 0.269, y: 0.580, width: 0.211, height: 0.294, alt: 'Publicidad de cambio de módulos' },
  { source: '/rrss.png', x: 0.500, y: 0.580, width: 0.211, height: 0.294, alt: 'Diseño de promoción para supermercado' },
  { source: '/rrss.png', x: 0.730, y: 0.580, width: 0.211, height: 0.294, alt: 'Promoción de delivery' },
  { source: '/RRSS-07.png', x: 0.054, y: 0.255, width: 0.424, height: 0.597, alt: 'Pieza promocional para evento de iglesia' },
  { source: '/RRSS-07.png', x: 0.500, y: 0.255, width: 0.211, height: 0.279, alt: 'Recordatorio para mascotas' },
  { source: '/RRSS-07.png', x: 0.730, y: 0.255, width: 0.211, height: 0.279, alt: 'Promoción de baño y corte para mascotas' },
  { source: '/RRSS-07.png', x: 0.500, y: 0.580, width: 0.211, height: 0.294, alt: 'Promoción para restaurante' },
  { source: '/RRSS-07.png', x: 0.730, y: 0.580, width: 0.211, height: 0.294, alt: 'Pieza promocional de streaming y pizza' },
]

const MAX_TEXTURE_DIMENSION = 768
const CARD_WIDTH = 1.55

function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.decoding = 'async'
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(`No se pudo cargar la imagen ${source}`))
    image.src = source
  })
}

function createCropTexture(
  image: HTMLImageElement,
  crop: Crop,
  maxAnisotropy: number,
): { texture: THREE.CanvasTexture; aspect: number } {
  const sourceWidth = crop.width * image.naturalWidth
  const sourceHeight = crop.height * image.naturalHeight
  const aspect = sourceWidth / sourceHeight
  const scale = Math.min(1, MAX_TEXTURE_DIMENSION / Math.max(sourceWidth, sourceHeight))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(sourceWidth * scale))
  canvas.height = Math.max(1, Math.round(sourceHeight * scale))

  const context = canvas.getContext('2d')
  if (!context) throw new Error('No se pudo crear el contexto 2D para recortar las imágenes.')

  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = 'high'
  context.drawImage(
    image,
    crop.x * image.naturalWidth,
    crop.y * image.naturalHeight,
    sourceWidth,
    sourceHeight,
    0,
    0,
    canvas.width,
    canvas.height,
  )

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = maxAnisotropy
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.magFilter = THREE.LinearFilter
  return { texture, aspect }
}

export default function RRSSCarousel() {
  const stageRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>('loading')

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100)
    const ring = new THREE.Group()
    ring.rotation.x = -0.08
    ring.rotation.z = 0.045
    scene.add(ring)

    const textures = new Set<THREE.Texture>()
    const geometries = new Set<THREE.BufferGeometry>()
    const materials = new Set<THREE.Material>()
    const cards: CarouselCard[] = []
    let renderer: THREE.WebGLRenderer | undefined
    let animationFrame = 0
    let resizeObserver: ResizeObserver | undefined
    let intersectionObserver: IntersectionObserver | undefined
    let disposed = false
    let isVisible = false
    let activePointer: number | undefined
    let dragging = false
    let lastPointerX = 0
    let lastPointerTime = 0
    let velocity = 0
    let autoRotation = 0
    let dragRotation = 0
    let previousFrameTime = 0

    const renderScene = () => {
      if (!renderer) return

      ring.rotation.y = autoRotation + dragRotation
      cards.forEach((card) => {
        const facing = Math.max(0, Math.cos(card.angle + ring.rotation.y))
        const focus = facing ** 5
        card.root.scale.setScalar(0.82 + focus * 0.18)
        card.imageMaterial.opacity = 0.38 + focus * 0.62
        card.frameMaterial.opacity = 0.52 + focus * 0.48
      })
      renderer.render(scene, camera)
    }

    const animate = (time: number) => {
      animationFrame = 0
      if (disposed || !renderer || !isVisible || document.hidden) return

      const deltaSeconds = previousFrameTime
        ? Math.min((time - previousFrameTime) / 1000, 0.05)
        : 0
      previousFrameTime = time

      if (!reducedMotion && !dragging) {
        autoRotation += deltaSeconds * 0.14
        if (Math.abs(velocity) >= 0.0008) {
          dragRotation += velocity * deltaSeconds * 60
          velocity *= Math.pow(0.92, deltaSeconds * 60)
        } else {
          velocity = 0
        }
      }

      renderScene()
      if (!reducedMotion) animationFrame = requestAnimationFrame(animate)
    }

    const updateAnimation = () => {
      const shouldAnimate = !reducedMotion && isVisible && !document.hidden && !disposed
      if (shouldAnimate && !animationFrame) {
        previousFrameTime = 0
        animationFrame = requestAnimationFrame(animate)
      } else if (!shouldAnimate && animationFrame) {
        cancelAnimationFrame(animationFrame)
        animationFrame = 0
        previousFrameTime = 0
      }
    }

    const disposeGraphics = () => {
      if (animationFrame) cancelAnimationFrame(animationFrame)
      animationFrame = 0
      resizeObserver?.disconnect()
      resizeObserver = undefined
      intersectionObserver?.disconnect()
      intersectionObserver = undefined
      document.removeEventListener('visibilitychange', updateAnimation)

      geometries.forEach((geometry) => geometry.dispose())
      materials.forEach((material) => material.dispose())
      textures.forEach((texture) => texture.dispose())
      geometries.clear()
      materials.clear()
      textures.clear()
      cards.length = 0

      if (renderer) {
        renderer.dispose()
        renderer.domElement.remove()
        renderer = undefined
      }
    }

    const fail = (error: unknown) => {
      if (disposed) return
      console.error('[RRSSCarousel] No se pudo iniciar el carrusel:', error)
      disposeGraphics()
      setStatus('fallback')
    }

    const resize = () => {
      if (!renderer) return
      const width = Math.max(1, stage.clientWidth)
      const height = Math.max(1, stage.clientHeight)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.position.z = width < 600 ? 7.2 : 8.2
      camera.updateProjectionMatrix()
      renderScene()
    }

    const onPointerDown = (event: PointerEvent) => {
      if (!renderer || (event.pointerType === 'mouse' && event.button !== 0)) return
      dragging = true
      activePointer = event.pointerId
      lastPointerX = event.clientX
      lastPointerTime = event.timeStamp
      velocity = 0
      stage.dataset.dragging = 'true'
      stage.setPointerCapture(event.pointerId)
    }

    const onPointerMove = (event: PointerEvent) => {
      if (!dragging || activePointer !== event.pointerId) return
      const deltaX = event.clientX - lastPointerX
      const elapsed = Math.max(8, event.timeStamp - lastPointerTime)
      const deltaRotation = deltaX * 0.008
      dragRotation += deltaRotation
      velocity = deltaRotation * (16 / elapsed)
      lastPointerX = event.clientX
      lastPointerTime = event.timeStamp
      renderScene()
    }

    const onPointerUp = (event: PointerEvent) => {
      if (!dragging || activePointer !== event.pointerId) return
      dragging = false
      activePointer = undefined
      delete stage.dataset.dragging
      if (stage.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId)
      if (reducedMotion) {
        velocity = 0
      }
    }

    stage.addEventListener('pointerdown', onPointerDown)
    stage.addEventListener('pointermove', onPointerMove)
    stage.addEventListener('pointerup', onPointerUp)
    stage.addEventListener('pointercancel', onPointerUp)

    const initialize = async () => {
      try {
        const sources = [...new Set(CROPS.map((crop) => crop.source))]
        const loadedImages = await Promise.all(sources.map((source) => loadImage(source)))
        if (disposed) return
        const images = new Map(sources.map((source, index) => [source, loadedImages[index]]))

        renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
          powerPreference: 'low-power',
        })
        renderer.outputColorSpace = THREE.SRGBColorSpace
        renderer.setClearColor(0x000000, 0)
        stage.appendChild(renderer.domElement)

        const maxAnisotropy = renderer.capabilities.getMaxAnisotropy()
        const radius = (CARD_WIDTH + 0.12) / (2 * Math.tan(Math.PI / CROPS.length))

        CROPS.forEach((crop, index) => {
          const image = images.get(crop.source)
          if (!image) throw new Error(`No se encontró la imagen de origen ${crop.source}`)

          const { texture, aspect } = createCropTexture(image, crop, maxAnisotropy)
          textures.add(texture)
          const width = CARD_WIDTH * Math.min(1, aspect)
          const height = width / aspect
          const angle = (index / CROPS.length) * Math.PI * 2
          const cardRoot = new THREE.Group()
          cardRoot.position.set(Math.sin(angle) * radius, 0, Math.cos(angle) * radius)
          cardRoot.rotation.y = angle

          const frameGeometry = new THREE.PlaneGeometry(width + 0.07, height + 0.07)
          const imageGeometry = new THREE.PlaneGeometry(width, height)
          geometries.add(frameGeometry)
          geometries.add(imageGeometry)

          const frameMaterial = new THREE.MeshBasicMaterial({
            color: 0xf6f2f8,
            transparent: true,
            opacity: 1,
            side: THREE.FrontSide,
            depthWrite: false,
          })
          const imageMaterial = new THREE.MeshBasicMaterial({
            map: texture,
            transparent: true,
            opacity: 1,
            side: THREE.FrontSide,
            depthWrite: false,
            toneMapped: false,
          })
          materials.add(frameMaterial)
          materials.add(imageMaterial)

          const frame = new THREE.Mesh(frameGeometry, frameMaterial)
          const imagePlane = new THREE.Mesh(imageGeometry, imageMaterial)
          imagePlane.position.z = 0.008
          cardRoot.add(frame, imagePlane)
          ring.add(cardRoot)
          cards.push({ root: cardRoot, angle, imageMaterial, frameMaterial })
        })

        resizeObserver = new ResizeObserver(resize)
        resizeObserver.observe(stage)
        resize()

        renderScene()
        intersectionObserver = new IntersectionObserver(([entry]) => {
          isVisible = entry.isIntersecting
          updateAnimation()
        })
        intersectionObserver.observe(stage)
        document.addEventListener('visibilitychange', updateAnimation)
        updateAnimation()
        setStatus('ready')
      } catch (error) {
        fail(error)
      }
    }

    void initialize()

    return () => {
      disposed = true
      stage.removeEventListener('pointerdown', onPointerDown)
      stage.removeEventListener('pointermove', onPointerMove)
      stage.removeEventListener('pointerup', onPointerUp)
      stage.removeEventListener('pointercancel', onPointerUp)
      if (activePointer !== undefined && stage.hasPointerCapture(activePointer)) {
        stage.releasePointerCapture(activePointer)
      }
      delete stage.dataset.dragging
      disposeGraphics()
    }
  }, [])

  return (
    <section className="rrss-carousel" aria-labelledby="rrss-carousel-title">
      <header className="rrss-carousel__intro">
        <p className="rrss-carousel__eyebrow">Portfolio · Social media</p>
        <h2 id="rrss-carousel-title">RRSS</h2>
        <p className="rrss-carousel__description">Piezas de diseño para redes sociales</p>
      </header>

      <div
        ref={stageRef}
        className="rrss-carousel__stage"
        aria-label="Carrusel 3D de piezas para redes sociales. Arrastra para girar."
      >
        {status === 'loading' && (
          <p className="rrss-carousel__status" role="status">Cargando piezas…</p>
        )}
      </div>

      {status === 'fallback' && (
        <div className="rrss-carousel__fallback" role="alert">
          <p>No se pudo iniciar el carrusel 3D. Puedes ver las composiciones originales aquí:</p>
          <img src="/rrss.png" alt="Composición de publicaciones para redes sociales" />
          <img src="/RRSS-07.png" alt="Composición adicional de piezas para redes sociales" />
        </div>
      )}

      <ul className="rrss-carousel__accessible-list">
        {CROPS.map((crop, index) => (
          <li key={`${crop.source}-${index}`}>{crop.alt}</li>
        ))}
      </ul>
    </section>
  )
}