import { useRef, useState } from 'react'
import { Play, AlertCircle } from 'lucide-react'
import { Localized, T } from '../../../i18n/Language'
import { getVideoSources } from '../../../utils/videoPlayback'
import '../media.css'

export default function GalleryVideo({ item }) {
  const video = useRef(null)
  const sources = getVideoSources(item.video)
  const [sourceIndex, setSourceIndex] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const [started, setStarted] = useState(false)
  const [failed, setFailed] = useState(false)
  const fail = () => {
    setStarted(false)
    if (sourceIndex + 1 < sources.length) setSourceIndex(sourceIndex + 1)
    else setFailed(true)
  }
  const play = async () => {
    try {
      // Call directly from the tap handler, preserving mobile user activation.
      await video.current?.play()
    } catch (error) {
      if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') fail()
    }
  }
  if (failed || !sources.length)
    return (
      <div className="media-playback-error" role="alert">
        <AlertCircle size={34} />
        <p>
          <T>This media could not be loaded.</T>
        </p>
        <p>
          <T>Try again or open the video directly.</T>
        </p>
        <button
          type="button"
          onClick={() => {
            setFailed(false)
            setSourceIndex(0)
            setStarted(false)
            setAttempt((value) => value + 1)
          }}
        >
          <T>Try again</T>
        </button>
        {item.video && (
          <a href={item.video} target="_blank" rel="noopener noreferrer">
            <T>Open original video</T>
          </a>
        )}
      </div>
    )
  return (
    <div className="media-video-player">
      <Localized
        as="video"
        ref={video}
        key={`${sourceIndex}:${attempt}`}
        src={sources[sourceIndex]}
        poster={item.poster || undefined}
        controls
        playsInline
        preload="metadata"
        onPlaying={() => setStarted(true)}
        onError={fail}
        aria-label={item.title}
      >
        <T>Your browser does not support video playback.</T>
      </Localized>
      {!started && (
        <button type="button" className="media-video-play" onClick={play}>
          <Play size={22} aria-hidden="true" />
          <T>Play video</T>
        </button>
      )}
    </div>
  )
}
