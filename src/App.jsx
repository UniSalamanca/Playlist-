import { useEffect, useRef, useState, useCallback } from 'react'
import './App.css'

const SPOTIFY_PLAYLIST_URI = 'spotify:playlist:1kFH0MRExrAeh1RCn1sFoU'
const SPOTIFY_PLAYLIST_URL = 'https://open.spotify.com/playlist/1kFH0MRExrAeh1RCn1sFoU'
const SPOTIFY_SCRIPT_SRC = 'https://open.spotify.com/embed/iframe-api/v1'

// La fecha correcta: 23 de agosto de 2025
const CORRECT_DAY = '23'
const CORRECT_MONTH = '08'
const CORRECT_YEAR = '2025'

const STORAGE_UNLOCKED = 'playlist-laura-unlocked'
const STORAGE_OPENED = 'playlist-laura-opened'

const DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0'))
const MONTHS = [
  { value: '01', label: 'enero' },
  { value: '02', label: 'febrero' },
  { value: '03', label: 'marzo' },
  { value: '04', label: 'abril' },
  { value: '05', label: 'mayo' },
  { value: '06', label: 'junio' },
  { value: '07', label: 'julio' },
  { value: '08', label: 'agosto' },
  { value: '09', label: 'septiembre' },
  { value: '10', label: 'octubre' },
  { value: '11', label: 'noviembre' },
  { value: '12', label: 'diciembre' },
]
const YEARS = Array.from({ length: 11 }, (_, i) => String(2020 + i))

// ---------- Pantalla 1: candado con fecha ----------

function LockScreen({ onUnlock }) {
  const [day, setDay] = useState('')
  const [month, setMonth] = useState('')
  const [year, setYear] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()

    if (!day || !month || !year) {
      setError('Elige una fecha completa para continuar.')
      return
    }

    if (day === CORRECT_DAY && month === CORRECT_MONTH && year === CORRECT_YEAR) {
      setError('')
      onUnlock()
      return
    }

    setError('Esa no es la fecha correcta. Piensa en un día especial para nosotros.')
  }

  function updateField(setter) {
    return (event) => {
      setter(event.target.value)
      if (error) setError('')
    }
  }

  return (
    <main className="page lock-page">
      <section className="paper-card lock-card">
        <p className="eyebrow">Una carta privada</p>
        <h1>Para Mi Amorcito</h1>
        <p className="soft-text">
          Antes de abrir esta playlist, elige la fecha que solo nosotros entendemos.
        </p>

        <form onSubmit={handleSubmit} className="access-form" noValidate>
          <label id="access-date-label">Fecha especial</label>

          <div className="date-select-row" role="group" aria-labelledby="access-date-label">
            <select
              aria-label="Día"
              className="date-select"
              value={day}
              onChange={updateField(setDay)}
              aria-invalid={Boolean(error)}
            >
              <option value="" disabled>Día</option>
              {DAYS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>

            <select
              aria-label="Mes"
              className="date-select date-select-month"
              value={month}
              onChange={updateField(setMonth)}
              aria-invalid={Boolean(error)}
            >
              <option value="" disabled>Mes</option>
              {MONTHS.map((m) => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>

            <select
              aria-label="Año"
              className="date-select"
              value={year}
              onChange={updateField(setYear)}
              aria-invalid={Boolean(error)}
            >
              <option value="" disabled>Año</option>
              {YEARS.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          <p className="hint-text">Pista: es un día de agosto de 2025.</p>

          {error && (
            <p id="access-error" className="error-message" role="alert" aria-live="assertive">
              {error}
            </p>
          )}

          <button type="submit" className="primary-button">
            Abrir carta
          </button>
        </form>
      </section>
    </main>
  )
}

// ---------- Pantalla 2: carta de introducción ----------

function IntroLetter({ onOpen }) {
  return (
    <main className="page">
      <section className="paper-card intro-card">
        <div className="wax-seal" aria-hidden="true">L</div>
        <p className="eyebrow">23 de agosto de 2025</p>
        <h1>Una playlist para ti</h1>

        <p className="letter-text">
          Hice esta playlist porque hay cosas que no siempre sé decir, pero que estas
          canciones pueden explicar por mí.
        </p>

        <p className="letter-text">
          Cada canción tiene una parte de lo que siento, de lo que me recuerdas y de lo
          bonito que es tenerte en mi vida.
        </p>

        <button className="primary-button" onClick={onOpen}>
          Reproducir cassette
        </button>
      </section>
    </main>
  )
}

// ---------- Cassette interactivo ----------

function Cassette({ isPlaying, onToggle, disabled, isChangingTrack }) {
  return (
    <div
      className={`cassette ${isPlaying ? 'cassette-playing' : ''} ${disabled ? 'cassette-disabled' : ''} ${isChangingTrack ? 'cassette-track-change' : ''}`}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-pressed={isPlaying}
      aria-disabled={disabled}
      aria-label={isPlaying ? 'Pausar cassette' : 'Reproducir cassette'}
      onClick={() => !disabled && onToggle()}
      onKeyDown={(event) => {
        if (disabled) return
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onToggle()
        }
      }}
    >
      <div className="cassette-label">
        <span>Para Laura</span>
        <strong>Una playlist para ti</strong>
      </div>

      <div className="cassette-window">
        <div className="reel reel-left"><span /><span /><span /></div>
        <div className="tape-line" />
        <div className="reel reel-right"><span /><span /><span /></div>
      </div>

      <div className="cassette-bottom">
        <div />
        <div />
        <div />
      </div>
    </div>
  )
}

// ---------- Pantalla 3: reproductor de Spotify ----------

function SpotifyEmbed({ onReset }) {
  const embedRef = useRef(null)
  const controllerRef = useRef(null)
  const currentTrackRef = useRef(null)
  const changeTimeoutRef = useRef(null)
  const [status, setStatus] = useState('loading') // loading | ready | error
  const [isPlaying, setIsPlaying] = useState(false)
  const [isChangingTrack, setIsChangingTrack] = useState(false)
  const [playerMessage, setPlayerMessage] = useState('El reproductor se está preparando...')

  function noteTrackChange(playingURI) {
    if (!playingURI) return
    if (currentTrackRef.current === null) {
      // primera canción detectada: no animamos, solo guardamos
      currentTrackRef.current = playingURI
      return
    }
    if (currentTrackRef.current !== playingURI) {
      currentTrackRef.current = playingURI
      setIsChangingTrack(true)
      clearTimeout(changeTimeoutRef.current)
      changeTimeoutRef.current = window.setTimeout(() => setIsChangingTrack(false), 700)
    }
  }

  useEffect(() => {
    let cancelled = false
    let timeoutId

    function createSpotifyController(IFrameAPI) {
      if (!embedRef.current || controllerRef.current || cancelled) return

      const options = {
        uri: SPOTIFY_PLAYLIST_URI,
        width: '100%',
        height: '380',
        theme: 'dark',
      }

      IFrameAPI.createController(embedRef.current, options, (EmbedController) => {
        if (cancelled) return

        controllerRef.current = EmbedController
        setStatus('ready')
        setPlayerMessage('Listo. Presiona play en el cassette o en el reproductor.')
        clearTimeout(timeoutId)

        EmbedController.addListener('playback_started', (event) => {
          setIsPlaying(true)
          setPlayerMessage('Reproduciendo desde Spotify.')
          noteTrackChange(event?.data?.playingURI)
        })

        EmbedController.addListener('playback_update', (event) => {
          const paused = Boolean(event?.data?.isPaused)
          setIsPlaying(!paused)
          noteTrackChange(event?.data?.playingURI)
        })
      })
    }

    function startWhenReady() {
      if (window.SpotifyIframeApi) {
        createSpotifyController(window.SpotifyIframeApi)
        return
      }

      const previousCallback = window.onSpotifyIframeApiReady
      window.onSpotifyIframeApiReady = (IFrameAPI) => {
        window.SpotifyIframeApi = IFrameAPI
        if (typeof previousCallback === 'function') previousCallback(IFrameAPI)
        createSpotifyController(IFrameAPI)
      }

      const alreadyInjected = document.querySelector(`script[src="${SPOTIFY_SCRIPT_SRC}"]`)
      if (!alreadyInjected) {
        const script = document.createElement('script')
        script.src = SPOTIFY_SCRIPT_SRC
        script.async = true
        script.onerror = () => {
          if (!cancelled) {
            setStatus('error')
            setPlayerMessage('No se pudo cargar el reproductor de Spotify.')
          }
        }
        document.body.appendChild(script)
      }
    }

    startWhenReady()

    timeoutId = window.setTimeout(() => {
      if (!cancelled && !controllerRef.current) {
        setStatus('error')
        setPlayerMessage('El reproductor está tardando demasiado. Intenta abrir Spotify directamente.')
      }
    }, 8000)

    return () => {
      cancelled = true
      clearTimeout(timeoutId)
      clearTimeout(changeTimeoutRef.current)
      if (controllerRef.current) {
        controllerRef.current.destroy()
        controllerRef.current = null
      }
    }
  }, [])

  const togglePlay = useCallback(() => {
    if (!controllerRef.current) return
    controllerRef.current.togglePlay()
    setPlayerMessage('Si el navegador bloquea el inicio automático, toca play dentro del reproductor.')
  }, [])

  const restart = useCallback(() => {
    if (!controllerRef.current) return
    controllerRef.current.restart()
    setIsPlaying(true)
    setPlayerMessage('Cassette reiniciado desde el comienzo.')
  }, [])

  return (
    <main className="page player-page">
      <section className="player-grid">
        <article className="paper-card player-panel">
          <p className="eyebrow">Cassette digital</p>
          <h1>Una playlist para ti</h1>
          <p className="soft-text">
            Amorcito, esta cinta no está hecha de plástico ni de cinta magnética. Está hecha de
            canciones que me recuerdan a ti.
          </p>

          <Cassette
            isPlaying={isPlaying}
            onToggle={togglePlay}
            disabled={status !== 'ready'}
            isChangingTrack={isChangingTrack}
          />

          <p className="player-message" role="status" aria-live="polite">
            {playerMessage}
          </p>

          <div className="control-row">
            <button
              type="button"
              className="round-button"
              onClick={togglePlay}
              disabled={status !== 'ready'}
            >
              {isPlaying ? 'Pausar' : 'Reproducir'}
            </button>
            <button
              type="button"
              className="round-button"
              onClick={restart}
              disabled={status !== 'ready'}
            >
              Reiniciar
            </button>
            <a
              className="round-button link-button"
              href={SPOTIFY_PLAYLIST_URL}
              target="_blank"
              rel="noreferrer"
            >
              Abrir Spotify
            </a>
          </div>

          <button type="button" className="reset-link" onClick={onReset}>
            Cerrar la carta
          </button>
        </article>

        <article className="paper-card spotify-panel">
          <p className="eyebrow">Reproductor</p>
          {status === 'error' && (
            <p className="error-message" role="alert">
              No se pudo cargar el reproductor incrustado. Usa el botón "Abrir Spotify".
            </p>
          )}
          <div ref={embedRef} className="spotify-embed" />
        </article>
      </section>
    </main>
  )
}

// ---------- App ----------

export default function App() {
  const [unlocked, setUnlocked] = useState(() => localStorage.getItem(STORAGE_UNLOCKED) === 'yes')
  const [opened, setOpened] = useState(() => localStorage.getItem(STORAGE_OPENED) === 'yes')

  function unlock() {
    localStorage.setItem(STORAGE_UNLOCKED, 'yes')
    setUnlocked(true)
  }

  function openCassette() {
    localStorage.setItem(STORAGE_OPENED, 'yes')
    setOpened(true)
  }

  function reset() {
    localStorage.removeItem(STORAGE_UNLOCKED)
    localStorage.removeItem(STORAGE_OPENED)
    setOpened(false)
    setUnlocked(false)
  }

  if (!unlocked) return <LockScreen onUnlock={unlock} />
  if (!opened) return <IntroLetter onOpen={openCassette} />
  return <SpotifyEmbed onReset={reset} />
}