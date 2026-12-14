import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { githubRepositories, projects } from '../data/projects'

const MAX_PARALLAX_TILT_DEGREES = 8
const POINTER_TILT_LERP = 0.12
const WHEEL_STEP_COOLDOWN_MS = 280
const SWIPE_THRESHOLD_PX = 32

function HeroScene() {
  const stageRef = useRef<HTMLDivElement>(null)
  const touchStartY = useRef<number | null>(null)
  const pointerPressedIndex = useRef<number | null>(null)
  const ignoreClick = useRef(false)
  const lastWheelStep = useRef(0)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const displayIndex = selectedIndex ?? activeIndex
  const displayProject = projects[displayIndex]

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    const pointerQuery = window.matchMedia('(min-width: 768px) and (hover: hover) and (pointer: fine)')
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!pointerQuery.matches || motionQuery.matches) return

    let frame = 0
    let targetX = 0
    let targetY = 0
    let tiltX = 0
    let tiltY = 0

    function animateTilt() {
      const activeStage = stageRef.current
      if (!activeStage) return
      tiltX += (targetX - tiltX) * POINTER_TILT_LERP
      tiltY += (targetY - tiltY) * POINTER_TILT_LERP
      activeStage.style.setProperty('--scene-tilt-x', `${tiltX.toFixed(2)}deg`)
      activeStage.style.setProperty('--scene-tilt-y', `${tiltY.toFixed(2)}deg`)

      if (Math.abs(targetX - tiltX) > 0.04 || Math.abs(targetY - tiltY) > 0.04) {
        frame = window.requestAnimationFrame(animateTilt)
      } else {
        tiltX = targetX
        tiltY = targetY
        frame = 0
      }
    }

    function updateTilt(event: PointerEvent) {
      const activeStage = stageRef.current
      if (!activeStage) return
      const bounds = activeStage.getBoundingClientRect()
      if (!bounds.width || !bounds.height) return

      targetY = ((event.clientX - bounds.left) / bounds.width - 0.5) * MAX_PARALLAX_TILT_DEGREES * 2
      targetX = ((event.clientY - bounds.top) / bounds.height - 0.5) * -MAX_PARALLAX_TILT_DEGREES * 2
      if (!frame) frame = window.requestAnimationFrame(animateTilt)
    }

    function resetTilt() {
      targetX = 0
      targetY = 0
      if (!frame) frame = window.requestAnimationFrame(animateTilt)
    }

    stage.addEventListener('pointermove', updateTilt)
    stage.addEventListener('pointerleave', resetTilt)

    return () => {
      stage.removeEventListener('pointermove', updateTilt)
      stage.removeEventListener('pointerleave', resetTilt)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    function handleWheel(event: WheelEvent) {
      if (selectedIndex !== null || Math.abs(event.deltaY) < 12) return
      const nextIndex = event.deltaY > 0 ? activeIndex + 1 : activeIndex - 1
      if (nextIndex < 0 || nextIndex >= projects.length) return

      event.preventDefault()
      const now = performance.now()
      if (now - lastWheelStep.current < WHEEL_STEP_COOLDOWN_MS) return
      lastWheelStep.current = now
      setActiveIndex(nextIndex)
    }

    stage.addEventListener('wheel', handleWheel, { passive: false })
    return () => stage.removeEventListener('wheel', handleWheel)
  }, [activeIndex, selectedIndex])

  useEffect(() => {
    if (selectedIndex === null) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setSelectedIndex(null)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedIndex])

  function changeProject(index: number) {
    const nextIndex = (index + projects.length) % projects.length
    setActiveIndex(nextIndex)
    setSelectedIndex(nextIndex)
  }

  function handleStageKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (selectedIndex !== null || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return
    const nextIndex = event.key === 'ArrowDown' ? activeIndex + 1 : activeIndex - 1
    if (nextIndex < 0 || nextIndex >= projects.length) return
    event.preventDefault()
    setActiveIndex(nextIndex)
    requestAnimationFrame(() => stageRef.current?.querySelectorAll<HTMLButtonElement>('.scene-project-select')[nextIndex]?.focus())
  }

  function handleCylinderIteration() {
    if (selectedIndex !== null) return
    setActiveIndex((index) => (index + 1) % projects.length)
  }

  return (
    <figure className="hero-scene">
      <div
        className="scene-stage"
        ref={stageRef}
        role="group"
        aria-label="Interactive project showcase"
        onKeyDown={handleStageKeyDown}
        onPointerDown={(event) => {
          if (event.pointerType === 'touch' || event.button === 0) touchStartY.current = event.clientY
        }}
        onPointerUp={(event) => {
          if (touchStartY.current === null || selectedIndex !== null) return
          const distance = touchStartY.current - event.clientY
          touchStartY.current = null
          if (Math.abs(distance) < SWIPE_THRESHOLD_PX) return
          const nextIndex = distance > 0 ? activeIndex + 1 : activeIndex - 1
          ignoreClick.current = true
          window.setTimeout(() => { ignoreClick.current = false }, 350)
          if (nextIndex >= 0 && nextIndex < projects.length) {
            setActiveIndex(nextIndex)
          }
        }}
        onClickCapture={(event) => {
          if (ignoreClick.current) {
            event.preventDefault()
            event.stopPropagation()
          }
        }}
      >
        <span className="scene-marker scene-marker-top" aria-hidden="true">PROJECTS / {String(projects.length).padStart(2, '0')}</span>
        <span className="scene-marker scene-marker-side" aria-hidden="true">SELECT TO EXPLORE</span>
        <span className="scene-corner scene-corner-top-left" aria-hidden="true" />
        <span className="scene-corner scene-corner-top-right" aria-hidden="true" />
        <span className="scene-corner scene-corner-bottom-left" aria-hidden="true" />
        <span className="scene-corner scene-corner-bottom-right" aria-hidden="true" />
        <div className="scene-artwork">
          <div className="scene-project-experience">
            <div className={`scene-project-selection${selectedIndex === null ? ' is-current' : ' is-leaving'}`} aria-hidden={selectedIndex !== null} inert={selectedIndex !== null}>
              <p className="scene-view-label">CHOOSE A PROJECT</p>
              <div className="scene-cylinder-perspective">
                <div className="scene-cylinder" style={{ '--cylinder-rotation': `${-activeIndex * 360 / projects.length}deg` } as CSSProperties}>
                  <div
                    className="scene-cylinder-track"
                    style={{ '--cylinder-step': `${-360 / projects.length}deg` } as CSSProperties}
                    onAnimationIteration={handleCylinderIteration}
                  >
                    {projects.map((project, index) => {
                      const distance = Math.min(Math.abs(index - activeIndex), projects.length - Math.abs(index - activeIndex))
                      const cardStyle = {
                        '--card-index': index,
                        '--card-rotation': `${index * 360 / projects.length}deg`,
                      } as CSSProperties
                      return (
                        <article className={`scene-cylinder-item${index === activeIndex ? ' is-active' : distance === 1 ? ' is-neighbor' : ' is-distant'}`} key={project.name} style={cardStyle}>
                          <button
                            className="scene-project-select"
                            type="button"
                            tabIndex={index === activeIndex ? 0 : -1}
                            aria-current={index === activeIndex ? 'true' : undefined}
                            aria-label={`Select project ${index + 1}: ${project.name}`}
                            onPointerDown={() => { pointerPressedIndex.current = index === activeIndex ? index : -1 }}
                            onFocus={() => setActiveIndex(index)}
                            onClick={() => {
                              const wasActive = pointerPressedIndex.current === null
                                ? index === activeIndex
                                : pointerPressedIndex.current === index
                              pointerPressedIndex.current = null
                              if (wasActive) setSelectedIndex(index)
                              else setActiveIndex(index)
                            }}
                          >
                            <span className="scene-project-number">{String(index + 1).padStart(2, '0')}</span>
                            <span className="scene-project-name">{project.name}</span>
                            {index === activeIndex && <span className="scene-project-tech">STACK / NOT LISTED</span>}
                          </button>
                          {index === activeIndex && (
                            <a className="scene-project-open" href={githubRepositories} target="_blank" rel="noreferrer" aria-label={`Browse GitHub repositories for ${project.name}`}>
                              ↗
                            </a>
                          )}
                        </article>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className={`scene-project-detail${selectedIndex !== null ? ' is-current' : ' is-leaving'}`} aria-hidden={selectedIndex === null} inert={selectedIndex === null}>
              <button className="scene-back-button" type="button" onClick={() => setSelectedIndex(null)}>
                <span aria-hidden="true">←</span> All projects
              </button>
              <p className="scene-view-label">PROJECT {String(displayIndex + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}</p>
              <h3>{displayProject.name}</h3>
              <div className="scene-preview-placeholder" role="img" aria-label={`Screenshot unavailable for ${displayProject.name}`}>
                <span>SCREENSHOT NOT PROVIDED</span>
              </div>
              <p className="scene-project-description">{displayProject.description}</p>
              <p className="scene-project-meta"><strong>Stack</strong><span>Not listed in the available project information</span></p>
              <a className="scene-repository-link" href={githubRepositories} target="_blank" rel="noreferrer">Browse GitHub repositories ↗</a>
              <div className="scene-project-navigation" aria-label="Move between projects">
                <button type="button" onClick={() => changeProject(displayIndex - 1)}>← Previous</button>
                <button type="button" onClick={() => changeProject(displayIndex + 1)}>Next →</button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <figcaption className="scene-caption">
        <span>PROJECT INDEX</span>
        <span className="scene-counter-wrap" aria-live="polite" aria-atomic="true">
          {selectedIndex === null
            ? <span className="scene-counter" key={activeIndex}>{String(activeIndex + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}</span>
            : 'DETAIL VIEW'}
        </span>
      </figcaption>
    </figure>
  )
}

export default HeroScene
