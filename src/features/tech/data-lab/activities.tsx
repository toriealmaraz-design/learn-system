import { useState } from 'react'
import { Button } from '../../../components/button'
import { Icon } from '../../../components/icon'
import type {
  AverageActivity,
  BarBuildActivity,
  BarReadActivity,
  PieReadActivity,
  SortActivity,
  TallyActivity,
} from '../../../content/datalab'
import { normaliseAnswer } from '../../../lib/text'
import { BarChart, DataTable, PieChart, TallyMarks } from './charts'

interface ActivityViewProps<T> {
  activity: T
  onDone: () => void
}

type Question = { id: string; prompt: string; answers: string[]; explanation: string }

function QuestionRunner({
  questions,
  onAllCorrect,
}: {
  questions: Question[]
  onAllCorrect: () => void
}) {
  const [values, setValues] = useState<Record<string, string>>({})
  const [results, setResults] = useState<Record<string, boolean>>({})
  const [checked, setChecked] = useState(false)

  const allCorrect = checked && questions.every((question) => results[question.id])

  function check() {
    const next: Record<string, boolean> = {}
    for (const question of questions) {
      const given = normaliseAnswer(values[question.id] ?? '')
      next[question.id] =
        given.length > 0 && question.answers.some((answer) => normaliseAnswer(answer) === given)
    }
    setResults(next)
    setChecked(true)
    if (questions.every((question) => next[question.id])) onAllCorrect()
  }

  return (
    <div className="questions">
      {questions.map((question, index) => {
        const result = checked ? results[question.id] : undefined
        return (
          <div key={question.id} className="question">
            <label className="question__label" htmlFor={`question-${question.id}`}>
              <span className="question__number" aria-hidden="true">
                {index + 1}
              </span>
              {question.prompt}
            </label>
            <input
              id={`question-${question.id}`}
              className="input"
              value={values[question.id] ?? ''}
              onChange={(event) => setValues((prev) => ({ ...prev, [question.id]: event.target.value }))}
              autoComplete="off"
              spellCheck={false}
              aria-describedby={result !== undefined ? `feedback-${question.id}` : undefined}
            />
            {result !== undefined ? (
              <p
                id={`feedback-${question.id}`}
                className={`question__feedback ${result ? 'question__feedback--right' : 'question__feedback--wrong'}`}
                role="status"
              >
                <Icon name={result ? 'check' : 'x'} size={16} />
                <span>
                  {result ? 'Correct. ' : 'Not quite yet. '}
                  {result ? question.explanation : `${question.explanation} Change your answer and check again.`}
                </span>
              </p>
            ) : null}
          </div>
        )
      })}

      {!allCorrect ? (
        <div className="row">
          <Button onClick={check} icon={<Icon name="check" size={16} />}>
            Check answers
          </Button>
        </div>
      ) : (
        <p className="coding-success" role="status">
          All answers are correct. Activity complete!
        </p>
      )}
    </div>
  )
}

export function SortActivityView({ activity, onDone }: ActivityViewProps<SortActivity>) {
  const [assignment, setAssignment] = useState<Record<string, string>>({})
  const [selected, setSelected] = useState<string | null>(null)
  const [checked, setChecked] = useState(false)

  const unplaced = activity.items.filter((item) => !assignment[item.id])
  const allPlaced = unplaced.length === 0
  const wrongIds = checked
    ? activity.items.filter((item) => assignment[item.id] && assignment[item.id] !== item.groupId).map((item) => item.id)
    : []
  const allCorrect = checked && wrongIds.length === 0

  function assign(groupId: string) {
    if (!selected) return
    setAssignment((prev) => ({ ...prev, [selected]: groupId }))
    setSelected(null)
    setChecked(false)
  }

  function unassign(itemId: string) {
    setAssignment((prev) => {
      const next = { ...prev }
      delete next[itemId]
      return next
    })
    setChecked(false)
  }

  function check() {
    const wrong = activity.items.filter((item) => assignment[item.id] !== item.groupId)
    setChecked(true)
    if (wrong.length === 0) onDone()
  }

  return (
    <div className="sort">
      <div className="sort__pool" role="group" aria-label="Items to sort">
        {unplaced.length === 0 ? (
          <p className="subtle">Every item is sorted. Press “Check sorting” to see if it is right.</p>
        ) : (
          unplaced.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`sort__chip${selected === item.id ? ' sort__chip--selected' : ''}`}
              aria-pressed={selected === item.id}
              onClick={() => setSelected(selected === item.id ? null : item.id)}
            >
              {item.label}
            </button>
          ))
        )}
      </div>
      <p className="sort__hint">
        {selected
          ? `Now tap the group where “${activity.items.find((item) => item.id === selected)?.label ?? ''}” belongs.`
          : 'Tap an item, then tap the group it belongs to.'}
      </p>

      <div className="sort__groups">
        {activity.groups.map((group) => {
          const placed = activity.items.filter((item) => assignment[item.id] === group.id)
          return (
            <div key={group.id} className="sort__group">
              <div className="sort__group-head">
                <h4>{group.label}</h4>
                {selected ? (
                  <Button size="sm" variant="secondary" onClick={() => assign(group.id)}>
                    Put it here
                  </Button>
                ) : null}
              </div>
              <ul className="sort__placed">
                {placed.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`sort__placed-item${wrongIds.includes(item.id) ? ' sort__placed-item--wrong' : ''}`}
                      onClick={() => unassign(item.id)}
                      aria-label={`Take ${item.label} back out of ${group.label}`}
                    >
                      {item.label}
                      <Icon name="x" size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>

      {!allCorrect ? (
        <div className="row">
          <Button onClick={check} disabled={!allPlaced} icon={<Icon name="check" size={16} />}>
            Check sorting
          </Button>
          {checked && !allCorrect ? (
            <p className="question__feedback question__feedback--wrong" role="status">
              <Icon name="x" size={16} />
              <span>
                {wrongIds.length} item{wrongIds.length === 1 ? ' is' : 's are'} in the wrong group.
                Tap a marked item to take it out and try again.
              </span>
            </p>
          ) : null}
        </div>
      ) : (
        <p className="coding-success" role="status">
          Every item is in the right group. Activity complete!
        </p>
      )}
    </div>
  )
}

export function TallyActivityView({ activity, onDone }: ActivityViewProps<TallyActivity>) {
  const [values, setValues] = useState<Record<string, string>>({})
  const [results, setResults] = useState<Record<string, boolean>>({})
  const [checks, setChecks] = useState(0)

  const allCorrect = checks > 0 && activity.items.every((item) => results[item.id])

  function check() {
    const next: Record<string, boolean> = {}
    for (const item of activity.items) {
      next[item.id] = Number(values[item.id]) === item.count && (values[item.id] ?? '').trim() !== ''
    }
    setResults(next)
    setChecks((value) => value + 1)
    if (activity.items.every((item) => next[item.id])) onDone()
  }

  return (
    <div className="tally-table">
      <ul className="tally-rows">
        {activity.items.map((item) => {
          const result = checks > 0 ? results[item.id] : undefined
          return (
            <li key={item.id} className="tally-row">
              <div className="tally-row__marks">
                <TallyMarks count={item.count} label={item.label} />
              </div>
              <label className="tally-row__field">
                <span>{item.label}</span>
                <input
                  className="input tally-row__input"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={values[item.id] ?? ''}
                  onChange={(event) => setValues((prev) => ({ ...prev, [item.id]: event.target.value }))}
                />
              </label>
              {result !== undefined ? (
                <p className={`question__feedback ${result ? 'question__feedback--right' : 'question__feedback--wrong'}`}>
                  <Icon name={result ? 'check' : 'x'} size={16} />
                  <span>{result ? 'Correct' : checks >= 2 ? `Count them in fives: ${item.count}` : 'Count again in groups of five.'}</span>
                </p>
              ) : null}
            </li>
          )
        })}
      </ul>

      {!allCorrect ? (
        <div className="row">
          <Button onClick={check} icon={<Icon name="check" size={16} />}>
            Check counts
          </Button>
        </div>
      ) : (
        <p className="coding-success" role="status">
          Every count is right. Activity complete!
        </p>
      )}
    </div>
  )
}

export function BarBuildActivityView({ activity, onDone }: ActivityViewProps<BarBuildActivity>) {
  const [values, setValues] = useState<Record<string, number>>({})
  const [checked, setChecked] = useState(false)

  const chartData = activity.data.map((datum) => ({
    label: datum.label,
    value: values[datum.id] ?? 0,
  }))
  const tableData = activity.data.map((datum) => ({ label: datum.label, value: datum.value }))
  const allMatch = activity.data.every((datum) => (values[datum.id] ?? 0) === datum.value)

  function step(id: string, direction: 1 | -1) {
    setChecked(false)
    setValues((prev) => {
      const next = Math.min(activity.max, Math.max(0, (prev[id] ?? 0) + direction * activity.step))
      return { ...prev, [id]: next }
    })
  }

  function check() {
    setChecked(true)
    if (allMatch) onDone()
  }

  return (
    <div className="bar-build">
      <div className="bar-build__grid">
        <BarChart
          data={chartData}
          unit={activity.unit}
          title={`Bar chart of ${activity.unit} — made by you`}
          max={activity.max}
        />
        <DataTable
          data={tableData}
          unit={activity.unit}
          caption="Table of the same practice data"
          labelHeading="Day"
          valueHeading={activity.unit}
        />
      </div>

      <div className="bar-build__controls">
        {activity.data.map((datum) => (
          <div key={datum.id} className="bar-build__control">
            <span className="bar-build__name">{datum.label}</span>
            <div className="bar-build__stepper">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => step(datum.id, -1)}
                aria-label={`${datum.label}: make the bar shorter`}
                disabled={(values[datum.id] ?? 0) <= 0}
              >
                −
              </Button>
              <span className="bar-build__value" aria-live="polite">
                {values[datum.id] ?? 0}
              </span>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => step(datum.id, 1)}
                aria-label={`${datum.label}: make the bar taller`}
                disabled={(values[datum.id] ?? 0) >= activity.max}
              >
                +
              </Button>
            </div>
          </div>
        ))}
      </div>

      {checked && !allMatch ? (
        <p className="question__feedback question__feedback--wrong" role="status">
          <Icon name="x" size={16} />
          <span>Not every bar matches the table yet. Compare each bar with its row and adjust.</span>
        </p>
      ) : null}

      {allMatch && checked ? (
        <p className="coding-success" role="status">
          The chart matches the table. Activity complete!
        </p>
      ) : (
        <div className="row">
          <Button onClick={check} icon={<Icon name="check" size={16} />}>
            Check chart
          </Button>
        </div>
      )}
    </div>
  )
}

export function BarReadActivityView({ activity, onDone }: ActivityViewProps<BarReadActivity>) {
  return (
    <div className="chart-task">
      <BarChart data={activity.data} unit={activity.unit} title="Cedis saved each week" />
      <DataTable
        data={activity.data}
        unit={activity.unit}
        caption="The numbers behind the chart"
        labelHeading="Week"
        valueHeading="Saved"
      />
      <QuestionRunner questions={activity.questions} onAllCorrect={onDone} />
    </div>
  )
}

export function PieReadActivityView({ activity, onDone }: ActivityViewProps<PieReadActivity>) {
  return (
    <div className="chart-task">
      <PieChart data={activity.data} title="How 30 learners travel to school" />
      <DataTable
        data={activity.data}
        caption="The numbers behind the pie chart"
        labelHeading="Way to travel"
        valueHeading="Learners"
      />
      <QuestionRunner questions={activity.questions} onAllCorrect={onDone} />
    </div>
  )
}

export function AverageActivityView({ activity, onDone }: ActivityViewProps<AverageActivity>) {
  return (
    <div className="chart-task">
      <div className="average-values" aria-label="Numbers of books read by seven learners">
        {activity.values.map((value, index) => (
          <span key={`${index}-${value}`} className="average-chip">
            {value}
          </span>
        ))}
      </div>
      <QuestionRunner
        questions={activity.questions.map((question) => ({
          id: question.id,
          prompt: question.prompt,
          answers: [String(question.answer)],
          explanation: question.explanation,
        }))}
        onAllCorrect={onDone}
      />
    </div>
  )
}
