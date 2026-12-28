import { useState } from 'react'
import { Button } from '../../../components/button'
import { Icon } from '../../../components/icon'
import { deleteSurvey, saveSurvey } from '../../../lib/storage/tech'
import { useSurveys } from '../../../lib/storage/hooks'
import { BarChart, DataTable } from './charts'

interface DraftOption {
  label: string
  count: string
}

const START_OPTIONS: DraftOption[] = [
  { label: 'Mango', count: '' },
  { label: 'Orange', count: '' },
  { label: 'Banana', count: '' },
]

export function SurveyBuilder({ profileId }: { profileId: string }) {
  const surveys = useSurveys(profileId)
  const [question, setQuestion] = useState('Which fruit do you like best?')
  const [options, setOptions] = useState<DraftOption[]>(START_OPTIONS)
  const [message, setMessage] = useState('')

  const preview = options
    .filter((option) => option.label.trim().length > 0)
    .map((option) => ({ label: option.label.trim(), value: Math.max(0, Number(option.count) || 0) }))

  function updateOption(index: number, patch: Partial<DraftOption>) {
    setOptions((prev) => prev.map((option, position) => (position === index ? { ...option, ...patch } : option)))
    setMessage('')
  }

  async function handleSave() {
    if (question.trim().length === 0) {
      setMessage('Give your survey question a title first.')
      return
    }
    if (preview.length < 2) {
      setMessage('Add at least two options with labels.')
      return
    }
    await saveSurvey(
      profileId,
      question,
      preview.map((option) => ({ label: option.label, count: option.value })),
    )
    setMessage('Saved. Your chart is below — it shows made-up practice data only.')
    setOptions((prev) => prev.map((option) => ({ ...option, count: '' })))
  }

  return (
    <section className="survey" aria-labelledby="survey-title">
      <div className="survey__head">
        <p className="eyebrow">Your own survey</p>
        <h2 id="survey-title">Count your own results</h2>
        <p className="muted">
          Think of a question with a few choices, count how many people chose each one, then type
          your numbers. Do not type anyone’s name: only the counts are saved, and they stay on this
          device.
        </p>
      </div>

      <div className="survey__form">
        <label className="field">
          <span className="survey__label">Survey question</span>
          <input
            className="input"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            maxLength={80}
          />
        </label>

        <ul className="survey__options">
          {options.map((option, index) => (
            <li key={index} className="survey__option">
              <label className="field survey__option-label">
                <span className="survey__label">Option {index + 1}</span>
                <input
                  className="input"
                  value={option.label}
                  onChange={(event) => updateOption(index, { label: event.target.value })}
                  maxLength={30}
                  placeholder="Choice name"
                />
              </label>
              <label className="field survey__option-count">
                <span className="survey__label">Count</span>
                <input
                  className="input"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={option.count}
                  onChange={(event) => updateOption(index, { count: event.target.value })}
                  placeholder="0"
                />
              </label>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setOptions((prev) => prev.filter((_, position) => position !== index))}
                disabled={options.length <= 2}
                aria-label={`Remove option ${index + 1}`}
                icon={<Icon name="trash" size={16} />}
              />
            </li>
          ))}
        </ul>

        <div className="row">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setOptions((prev) => [...prev, { label: '', count: '' }])}
            disabled={options.length >= 6}
            icon={<Icon name="plus" size={16} />}
          >
            Add option
          </Button>
          <Button onClick={() => void handleSave()} icon={<Icon name="check" size={16} />}>
            Save survey
          </Button>
        </div>
        {message ? (
          <p className="survey__message" role="status">
            {message}
          </p>
        ) : null}
      </div>

      {preview.length > 0 ? (
        <div className="survey__preview">
          <BarChart data={preview} title={`Preview: ${question || 'your survey'}`} />
          <DataTable data={preview} caption="Preview table of your counts" labelHeading="Choice" valueHeading="Count" />
        </div>
      ) : null}

      {surveys.length > 0 ? (
        <div className="survey__saved">
          <h3>Saved surveys</h3>
          <ul className="survey__list">
            {surveys.map((survey) => {
              const data = survey.options.map((option) => ({ label: option.label, value: option.count }))
              return (
                <li key={survey.id} className="survey__item">
                  <div className="survey__item-head">
                    <h4>{survey.question}</h4>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => void deleteSurvey(survey.id)}
                      icon={<Icon name="trash" size={16} />}
                    >
                      Delete
                    </Button>
                  </div>
                  <div className="survey__item-body">
                    <BarChart data={data} title={`Practice data: ${survey.question}`} />
                    <DataTable data={data} caption={`Table for: ${survey.question}`} labelHeading="Choice" valueHeading="Count" />
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      ) : null}
    </section>
  )
}
