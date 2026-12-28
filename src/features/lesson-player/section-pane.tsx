import { useMemo } from 'react'
import { Button } from '../../components/button'
import { Icon } from '../../components/icon'
import type { Lesson, LessonSection } from '../../content/schema'
import { saveProfileSettings, type ProfileSettings } from '../../lib/storage/settings'
import { splitSentences } from '../../lib/text'
import { useReadAloud } from '../../lib/tts'

const SPEEDS = [
  { value: 0.6, label: 'Very slow' },
  { value: 0.8, label: 'Slow' },
  { value: 1, label: 'Normal' },
  { value: 1.2, label: 'Fast' },
]

type SectionPaneProps = {
  lesson: Lesson
  activeIndex: number
  onSelect: (sectionIndex: number) => void
  settings: ProfileSettings
  profileId: string
  readKeyPrefix: string
}

export function SectionPane({
  lesson,
  activeIndex,
  onSelect,
  settings,
  profileId,
  readKeyPrefix,
}: SectionPaneProps) {
  return (
    <div className="sections">
      {lesson.sections.map((section, index) => {
        const active = index === activeIndex
        if (!active) {
          return (
            <button
              key={section.id}
              type="button"
              className="section-collapsed"
              onClick={() => onSelect(index)}
              aria-expanded={false}
            >
              <span className="section-collapsed__label">
                Part {index + 1} of {lesson.sections.length}
              </span>
              <span className="section-collapsed__heading">{section.heading}</span>
              <span className="section-collapsed__icon" aria-hidden="true">
                <Icon name="chevronDown" size={20} />
              </span>
            </button>
          )
        }
        return (
          <SectionArticle
            key={section.id}
            section={section}
            index={index}
            total={lesson.sections.length}
            settings={settings}
            profileId={profileId}
            readKey={`${readKeyPrefix}:${section.id}`}
          />
        )
      })}
    </div>
  )
}

function SectionArticle({
  section,
  index,
  total,
  settings,
  profileId,
  readKey,
}: {
  section: LessonSection
  index: number
  total: number
  settings: ProfileSettings
  profileId: string
  readKey: string
}) {
  const { state, playSentences, pause, resume, stop } = useReadAloud()
  const sentences = useMemo(() => splitSentences(section.text), [section.text])
  const speakingThis = state.speaking && state.key === readKey
  const pausedThis = state.paused && state.key === readKey

  function handleRead() {
    playSentences(sentences, {
      rate: settings.ttsRate,
      voiceURI: settings.ttsVoiceURI,
      key: readKey,
    })
  }

  return (
    <article className="section section--active" aria-labelledby={`section-${section.id}-title`}>
      <p className="eyebrow">
        Part {index + 1} of {total}
      </p>
      <h2 id={`section-${section.id}-title`} className="section__heading">
        {section.heading}
      </h2>

      {section.image ? (
        <img className="section__image" src={section.image.src} alt={section.image.alt} />
      ) : null}

      {section.audioUrl ? (
        <div className="section__audio-wrap">
          <p className="subtle">Listen to the recording, then read the words below.</p>
          <audio className="section__audio" controls preload="none" src={section.audioUrl}>
            This recording cannot be played in this browser. Read the text instead.
          </audio>
        </div>
      ) : null}

      <p className="section__text">
        {sentences.map((sentence, sentenceIndex) => {
          const lit = speakingThis && state.activeSentence === sentenceIndex
          return (
            <span
              key={`${sentenceIndex}-${sentence.slice(0, 12)}`}
              className={`sentence${lit ? ' sentence--reading' : ''}`}
              aria-current={lit ? 'true' : undefined}
            >
              {sentence}{' '}
            </span>
          )
        })}
      </p>

      {!section.audioUrl ? (
        <div className="read-controls">
          {!state.supported ? (
            <p className="subtle">
              This device has no read-aloud voice. The text is still here for you to read.
            </p>
          ) : (
            <>
              <div className="read-controls__buttons">
                {speakingThis ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={pause}
                    icon={<Icon name="pause" size={18} />}
                  >
                    Pause
                  </Button>
                ) : pausedThis ? (
                  <Button size="sm" onClick={resume} icon={<Icon name="play" size={18} />}>
                    Resume
                  </Button>
                ) : (
                  <Button size="sm" onClick={handleRead} icon={<Icon name="volume" size={18} />}>
                    Read aloud
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={stop}
                  disabled={!speakingThis && !pausedThis}
                  icon={<Icon name="stop" size={16} />}
                >
                  Stop
                </Button>
              </div>

              <div className="read-controls__selects">
                <label className="read-select">
                  <span>Speed</span>
                  <select
                    className="select"
                    value={SPEEDS.some((speed) => speed.value === settings.ttsRate) ? settings.ttsRate : 1}
                    onChange={(event) =>
                      void saveProfileSettings(profileId, { ttsRate: Number(event.target.value) })
                    }
                  >
                    {SPEEDS.map((speed) => (
                      <option key={speed.value} value={speed.value}>
                        {speed.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="read-select">
                  <span>Voice</span>
                  <select
                    className="select"
                    value={settings.ttsVoiceURI ?? ''}
                    onChange={(event) =>
                      void saveProfileSettings(profileId, {
                        ttsVoiceURI: event.target.value === '' ? null : event.target.value,
                      })
                    }
                    disabled={state.voices.length === 0}
                  >
                    <option value="">Default voice</option>
                    {state.voices.map((voice) => (
                      <option key={voice.uri} value={voice.uri}>
                        {voice.name} ({voice.lang})
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </>
          )}
        </div>
      ) : null}
    </article>
  )
}
