import { useState, useRef, useEffect, useMemo } from 'react'
import HeroSection from './sections/HeroSection'
import PlantingSection from './sections/PlantingSection'
import GerminationSection from './sections/GerminationSection'
import TreeSection from './sections/TreeSection'
import CupSection from './sections/CupSection'

/* ============================================================
   CONFIGURAÇÃO DAS SEÇÕES
   Cada seção define:
   - images: array de caminhos (transição em ordem)
   - pages: quantas "viewports" de scroll essa seção ocupa
   ============================================================ */
const basePath = import.meta.env.BASE_URL || '/'

const SECTIONS = [
  {
    id: 'hero',
    images: [`${basePath}frames/hero/Semente.png`],
    pages: 1,
  },
  {
    id: 'planting',
    images: [
      `${basePath}frames/planting/sementeplantando.png`,
      `${basePath}frames/planting/cafeplantado.png`,
    ],
    pages: 3,
  },
  {
    id: 'germination',
    images: [
      `${basePath}frames/germination/germinando1.png`,
      `${basePath}frames/germination/germinando2.png`,
    ],
    pages: 3,
  },
  {
    id: 'tree',
    images: [`${basePath}frames/tree/pecafe.png`],
    pages: 2,
  },
  {
    id: 'cup',
    images: [
      `${basePath}frames/cup/cadecaindo1.png`,
      `${basePath}frames/cup/cafecaindo2.png`,
      `${basePath}frames/cup/cafecaindo3.png`,
    ],
    pages: 4,
  },
]

// Total de páginas (viewports) de scroll
const TOTAL_PAGES = SECTIONS.reduce((sum, s) => sum + s.pages, 0)

/* ============================================================
   HOOK: useScrollProgress
   Lê scroll com rAF para performance suave
   ============================================================ */
function useScrollProgress() {
  const [scrollY, setScrollY] = useState(0)
  const [windowHeight, setWindowHeight] = useState(
    typeof window !== 'undefined' ? window.innerHeight : 800
  )
  const rafRef = useRef(null)

  useEffect(() => {
    setWindowHeight(window.innerHeight)
    const handleResize = () => setWindowHeight(window.innerHeight)
    window.addEventListener('resize', handleResize)

    const handleScroll = () => {
      if (rafRef.current) return
      rafRef.current = requestAnimationFrame(() => {
        setScrollY(window.scrollY)
        rafRef.current = null
      })
    }
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleResize)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  return { scrollY, windowHeight }
}

/* ============================================================
   HOOK: useSectionProgress
   Calcula para cada seção:
   - progress: 0..1 (quanto da seção já foi scrollada)
   - imageIndex: qual imagem mostrar
   - imageOpacity: opacidade da imagem atual (para crossfade)
   - textOpacity: 0..1 (texto aparece na imagem FINAL)
   - active: se a seção está visível
   ============================================================ */
function useSectionProgress(scrollY, windowHeight) {
  return useMemo(() => {
    let pageOffset = 0

    return SECTIONS.map((section) => {
      const sectionStart = pageOffset * windowHeight
      const sectionHeight = section.pages * windowHeight
      const sectionEnd = sectionStart + sectionHeight

      const rawProgress = windowHeight > 0
        ? (scrollY - sectionStart) / sectionHeight
        : 0
      const progress = Math.max(0, Math.min(1, rawProgress))

      const imageCount = section.images.length
      let textOpacity = 0
      let opacities = new Array(imageCount).fill(0)

      // Reservamos 1.5 viewports no final da seção para a "Leitura" (onde as imagens param de transicionar)
      // para seções curtas (ex: hero), limitamos a 50% da seção.
      const readingPhase = Math.min(0.5, 1.5 / section.pages)
      const transitionPhase = 1 - readingPhase

      let p = 0
      if (progress <= transitionPhase) {
        p = progress / transitionPhase // 0 a 1 durante a transição
      } else {
        p = 1 // Travado para leitura no final
      }

      if (imageCount === 1) {
        opacities[0] = 1
        textOpacity = p // Texto faz fade-in suave
      } else {
        const exactIndex = p * (imageCount - 1)
        const currentIndex = Math.floor(exactIndex)
        const nextIndex = Math.min(currentIndex + 1, imageCount - 1)
        const fade = exactIndex - currentIndex

        opacities[currentIndex] = 1 - fade
        if (nextIndex !== currentIndex) {
          opacities[nextIndex] = fade
        }

        // O texto aparece exatamente sincronizado com o fade-in da *última* imagem!
        textOpacity = opacities[imageCount - 1]
      }

      // Herói tem texto sempre visível
      if (section.id === 'hero') {
        textOpacity = 1
      }

      const active = scrollY >= sectionStart - windowHeight * 0.5
                  && scrollY < sectionEnd + windowHeight * 0.5

      pageOffset += section.pages

      return {
        id: section.id,
        images: section.images,
        progress,
        opacities,
        textOpacity,
        active,
        sectionStart,
        sectionHeight,
      }
    })
  }, [scrollY, windowHeight])
}

/* ============================================================
   PRÉ-CARREGAMENTO DE IMAGENS
   ============================================================ */
function usePreloadImages() {
  useEffect(() => {
    const allImages = SECTIONS.flatMap((s) => s.images)
    allImages.forEach((src) => {
      const img = new Image()
      img.src = src
    })
  }, [])
}

/* ============================================================
   COMPONENTE: ImageLayer
   Renderiza uma imagem fullscreen
   ============================================================ */
function ImageLayer({ src, opacity }) {
  if (opacity <= 0.001) return null // Otimização

  return (
    <div
      className="image-layer"
      style={{ opacity }}
    >
      <img src={src} alt="" draggable={false} />
    </div>
  )
}

/* ============================================================
   COMPONENTE: SectionBackground
   Mostra a(s) imagem(ns) de fundo de uma seção com crossfade
   ============================================================ */
function SectionBackground({ sectionData, visible }) {
  const { images, opacities } = sectionData

  return (
    <div className={`media-bg ${visible ? 'media-bg--visible' : ''}`}>
      {images.map((src, i) => (
        <ImageLayer
          key={src}
          src={src}
          opacity={opacities[i]}
        />
      ))}
    </div>
  )
}

/* ============================================================
   COMPONENTE: SectionContent
   Texto overlay que aparece na imagem final de cada seção
   ============================================================ */
function SectionContent({ sectionId, textOpacity }) {
  const style = {
    opacity: textOpacity,
    transform: `translateY(${(1 - textOpacity) * 30}px)`,
    transition: 'none', // controlado pelo scroll, sem transition CSS
  }

  const components = {
    hero: HeroSection,
    planting: PlantingSection,
    germination: GerminationSection,
    tree: TreeSection,
    cup: CupSection,
  }

  const Component = components[sectionId]
  if (!Component) return null

  // Classes de posicionamento
  const overlayClass = {
    hero: 'section-overlay section-overlay--center',
    planting: 'section-overlay',
    germination: 'section-overlay section-overlay--right',
    tree: 'section-overlay',
    cup: 'section-overlay section-overlay--center',
  }

  return (
    <div className={overlayClass[sectionId] || 'section-overlay'}>
      <div style={style}>
        <Component />
      </div>
    </div>
  )
}

/* ============================================================
   COMPONENTE: ProgressBar
   ============================================================ */
function ProgressBar({ progress }) {
  return (
    <div
      className="progress-bar"
      style={{ transform: `scaleX(${progress})` }}
    />
  )
}

/* ============================================================
   COMPONENTE: ScrollIndicator
   ============================================================ */
function ScrollIndicator({ visible }) {
  return (
    <div className={`scroll-indicator ${!visible ? 'hidden' : ''}`}>
      <span className="scroll-indicator-text">Role para descobrir</span>
      <div className="scroll-indicator-line" />
    </div>
  )
}

/* ============================================================
   COMPONENTE: SideDots
   Indicador lateral de progresso
   ============================================================ */
function SideDots({ progresses, activeIndex }) {
  return (
    <div className="side-dots">
      {progresses.map((p, i) => {
        const isActive = i === activeIndex
        return (
          <div key={p.id} className={`side-dot ${isActive ? 'active' : ''}`}>
            {isActive && (
              <svg className="side-dot-progress" width="24" height="24" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" className="side-dot-bg" />
                <circle
                  cx="12" cy="12" r="10"
                  className="side-dot-fill"
                  style={{ strokeDashoffset: 62.83 - (62.83 * p.progress) }}
                />
              </svg>
            )}
          </div>
        )
      })}
    </div>
  )
}

/* ============================================================
   APP PRINCIPAL
   ============================================================ */
export default function App() {
  const { scrollY, windowHeight } = useScrollProgress()
  const [loaded, setLoaded] = useState(false)
  const sectionProgresses = useSectionProgress(scrollY, windowHeight)

  // Pré-carrega todas as imagens
  usePreloadImages()

  // Loading screen
  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 1200)
    return () => clearTimeout(timer)
  }, [])

  // Progresso global para a barra
  const maxScroll = (TOTAL_PAGES - 1) * windowHeight
  const globalProgress = maxScroll > 0 ? Math.min(1, scrollY / maxScroll) : 0

  // Determinar seção ativa (para background)
  let activeSectionIndex = 0
  let pageAcc = 0
  for (let i = 0; i < SECTIONS.length; i++) {
    const sectionStart = pageAcc * windowHeight
    const sectionEnd = sectionStart + SECTIONS[i].pages * windowHeight
    if (scrollY >= sectionStart && scrollY < sectionEnd) {
      activeSectionIndex = i
      break
    }
    pageAcc += SECTIONS[i].pages
    if (i === SECTIONS.length - 1) activeSectionIndex = i
  }

  const heroTextOpacity = sectionProgresses[0]?.textOpacity ?? 0

  return (
    <>
      {/* Loading Screen */}
      <div className={`loading-screen ${loaded ? 'loaded' : ''}`}>
        <div className="loading-bean" />
        <span className="loading-text">Preparando sua experiência...</span>
      </div>

      {/* Progress Bar */}
      <ProgressBar progress={globalProgress} />

      {/* Side Dots Indicator */}
      <SideDots progresses={sectionProgresses} activeIndex={activeSectionIndex} />

      {/* Scroll Indicator */}
      <ScrollIndicator visible={heroTextOpacity < 0.3} />

      {/* ===== BACKGROUNDS (fixos, empilhados, crossfade entre seções) ===== */}
      <div className="media-backgrounds">
        {sectionProgresses.map((sp, i) => (
          <SectionBackground
            key={sp.id}
            sectionData={sp}
            visible={activeSectionIndex === i}
          />
        ))}
      </div>

      {/* ===== CONTEÚDO SCROLLÁVEL ===== */}
      <main className="scroll-content">
        {SECTIONS.map((section, i) => (
          <section
            key={section.id}
            className="scroll-section"
            style={{ height: `${section.pages * 100}vh` }}
          >
            <div className="scroll-section-sticky">
              <SectionContent
                sectionId={section.id}
                textOpacity={sectionProgresses[i]?.textOpacity ?? 0}
              />
            </div>
          </section>
        ))}
      </main>
    </>
  )
}
