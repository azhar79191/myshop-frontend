import { useCallback, useEffect, useRef, useState } from 'react'
import { Headphones, X, Mic, ArrowUpRight } from 'lucide-react'
import { T, useLanguage } from '../../i18n/Language'
import { useLocation } from '../../routing/localizedRouter'
import WhatsAppButton from './WhatsAppButton'
import VoiceAssistant from './VoiceAssistant'
import '../../styles/contactDock.css'
export default function ContactDock() {
  const [expanded, setExpanded] = useState(false),
    [voiceOpen, setVoiceOpen] = useState(false)
  const container = useRef(null),
    launcher = useRef(null),
    voiceChoice = useRef(null)
  const { t } = useLanguage()
  const { pathname } = useLocation()
  const closeVoice = useCallback(() => {
    setVoiceOpen(false)
    launcher.current?.focus()
  }, [])
  useEffect(() => {
    setExpanded(false)
  }, [pathname])
  useEffect(() => {
    if (!expanded) return undefined
    voiceChoice.current?.focus()
    const close = (event) => {
      if (event.type === 'keydown' && event.key !== 'Escape') return
      if (event.type === 'pointerdown' && container.current?.contains(event.target)) return
      setExpanded(false)
      if (event.type === 'keydown') launcher.current?.focus()
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [expanded])
  return (
    <>
      <div ref={container} className="contact-dock" hidden={voiceOpen}>
        {expanded && (
          <section
            id="contact-options"
            aria-label={t('Choose how to contact us')}
            className="contact-options"
          >
            <div className="contact-options-heading">
              <span className="contact-eyebrow">
                <T>HERE TO HELP</T>
              </span>
              <h2>
                <T>Let’s talk</T>
              </h2>
              <p>
                <T>Speak in Punjabi or chat on WhatsApp.</T>
              </p>
            </div>
            <button
              ref={voiceChoice}
              type="button"
              className="contact-choice contact-choice-voice"
              onClick={() => {
                setExpanded(false)
                setVoiceOpen(true)
              }}
            >
              <span className="contact-choice-icon">
                <Mic aria-hidden="true" />
              </span>
              <span className="contact-choice-copy">
                <strong lang="pa-Arab">بولو کسان</strong>
                <span>
                  <T>Record your question in Punjabi</T>
                </span>
              </span>
              <ArrowUpRight className="contact-choice-arrow" aria-hidden="true" />
            </button>
            <WhatsAppButton onSelect={() => setExpanded(false)} />
          </section>
        )}
        <button
          ref={launcher}
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-label={t(expanded ? 'Close contact options' : 'Open contact options')}
          aria-expanded={expanded}
          aria-controls="contact-options"
          className="contact-launcher !p-2 lg:!p-[0.5rem_1.25rem_0.5rem_0.5rem] !min-h-[3rem] lg:!min-h-[3.75rem] !rounded-full lg:!rounded-[999px] !gap-0 lg:!gap-3"
        >
          <span className="contact-launcher-icon !w-9 !h-9 lg:!w-11 lg:!h-11">
            {expanded ? <X aria-hidden="true" /> : <Headphones aria-hidden="true" />}
          </span>
          <span className="contact-launcher-copy hidden lg:flex lg:flex-col">
            <T>Talk to us</T>
            <span className="contact-launcher-caption">
              <T>Voice & WhatsApp</T>
            </span>
          </span>
        </button>
      </div>
      <VoiceAssistant open={voiceOpen} onClose={closeVoice} />
    </>
  )
}
