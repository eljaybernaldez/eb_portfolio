import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { certificates } from '../data/certificates.js'

type Certificate = (typeof certificates)[number]

function HeroScene() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null)
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([])
  const dialogRef = useRef<HTMLDialogElement>(null)
  const activeNumber = certificates.length === 0 ? 0 : activeIndex + 1
  const selectedImageUrl = selectedCertificate?.imageUrl?.trim()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || !selectedImageUrl) return

    dialog.showModal()
    return () => {
      if (dialog.open) dialog.close()
    }
  }, [selectedImageUrl])

  useEffect(() => {
    function handleGlobalKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      if (event.defaultPrevented) return
      if (selectedCertificate || certificates.length < 2) return

      event.preventDefault()
      moveActive(event.key === 'ArrowLeft' ? -1 : 1, true)
    }

    window.addEventListener('keydown', handleGlobalKeyDown)
    return () => window.removeEventListener('keydown', handleGlobalKeyDown)
  }, [activeIndex, selectedCertificate])

  function moveActive(direction: -1 | 1, moveFocus = false) {
    const nextIndex = Math.max(0, Math.min(certificates.length - 1, activeIndex + direction))
    if (nextIndex === activeIndex) return

    setActiveIndex(nextIndex)
    if (moveFocus) {
      requestAnimationFrame(() => cardRefs.current[nextIndex]?.focus())
    }
  }

  function openCertificate(certificate: Certificate) {
    if (certificate.imageUrl?.trim()) {
      setSelectedCertificate(certificate)
      return
    }

    const link = certificate.link?.trim()
    if (link) window.open(link, '_blank', 'noopener,noreferrer')
  }

  function handleListKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      moveActive(-1, true)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      moveActive(1, true)
    }
  }

  return (
    <figure className="hero-scene">
      <div className="certificate-header">
        <span>CERTIFICATES</span>
        <span className="certificate-counter" aria-live="polite" aria-atomic="true">
          {String(activeNumber).padStart(2, '0')} / {String(certificates.length).padStart(2, '0')}
        </span>
      </div>

      <div
        className="certificate-wheel"
        role="listbox"
        aria-label="Certificates"
        aria-orientation="vertical"
        onKeyDown={handleListKeyDown}
      >
        {certificates.map((certificate, index) => {
          const offset = index - activeIndex
          const isActive = offset === 0
          const behindDistance = Math.max(0, offset)
          const imageUrl = certificate.imageUrl?.trim()
          const issuer = certificate.issuer?.trim()
          const year = certificate.year?.trim()
          const title = certificate.title?.trim()

          return (
            <button
              className={`certificate-card${isActive ? ' is-active' : offset > 0 && offset <= 2 ? ' is-behind' : ' is-hidden'}`}
              key={certificate.id}
              ref={(element) => { cardRefs.current[index] = element }}
              type="button"
              role="option"
              aria-selected={isActive}
              aria-label={[
                String(index + 1).padStart(2, '0'),
                title,
                issuer,
                year,
              ].filter(Boolean).join('. ')}
              tabIndex={isActive ? 0 : -1}
              style={{
                '--card-offset': offset,
                '--card-y': `${offset < 0 ? 50 : -behindDistance * 36}px`,
                '--card-depth': `${-behindDistance * 60}px`,
                '--card-scale': offset < 0 ? 0.96 : 1 - behindDistance * 0.05,
                '--card-opacity': offset < 0 || offset > 2 ? 0 : 1 - behindDistance * 0.3,
              } as React.CSSProperties}
              onClick={() => {
                if (isActive) openCertificate(certificate)
                else setActiveIndex(index)
              }}
            >
              <span className="certificate-card-content">
                <span className="certificate-card-heading">
                  <span className="certificate-number" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {title && <span className="certificate-title">{title}</span>}
                  {isActive && <span className="certificate-open" aria-hidden="true">↗</span>}
                </span>
                <span className="certificate-preview" aria-hidden="true">
                  {imageUrl ? (
                    <img src={imageUrl} alt="" />
                  ) : (
                    <span className="certificate-placeholder-lines">
                      <i />
                      <i />
                      <i />
                    </span>
                  )}
                </span>
                {(issuer || year) && (
                  <span className={`certificate-card-footer${year && !issuer ? ' year-only' : ''}`}>
                    {issuer && <span className="certificate-issuer">{issuer}</span>}
                    {year && <span className="certificate-year">{year}</span>}
                  </span>
                )}
              </span>
            </button>
          )
        })}
      </div>

      <div className="certificate-footer">
        <span>SELECT TO VIEW</span>
        <div className="certificate-controls">
          <button
            type="button"
            aria-label="Previous certificate"
            disabled={activeIndex === 0 || certificates.length === 0}
            onClick={() => moveActive(-1)}
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Next certificate"
            disabled={activeIndex >= certificates.length - 1}
            onClick={() => moveActive(1)}
          >
            ›
          </button>
        </div>
      </div>

      <dialog
        className="certificate-dialog"
        ref={dialogRef}
        aria-label={selectedCertificate?.title || 'Certificate image'}
        onClose={() => setSelectedCertificate(null)}
      >
        {selectedCertificate && selectedImageUrl && (
          <>
            <div className="certificate-dialog-header">
              {selectedCertificate.title?.trim() && <p>{selectedCertificate.title.trim()}</p>}
              <button
                type="button"
                aria-label="Close certificate"
                onClick={() => dialogRef.current?.close()}
              >
                ×
              </button>
            </div>
            <img src={selectedImageUrl} alt={selectedCertificate.title?.trim() || ''} />
          </>
        )}
      </dialog>
    </figure>
  )
}

export default HeroScene
