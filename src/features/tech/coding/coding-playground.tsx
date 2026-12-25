import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { Button } from '../../../components/button'
import { Icon } from '../../../components/icon'
import { Tabs } from '../../../components/tabs'
import { useToast } from '../../../components/toast'
import { codingLevelsForClass, type CodingLevel } from '../../../content/coding'
import { CLASS_LABELS } from '../../../content/classes'
import { db, type CodingProgress } from '../../../lib/db'
import { useActiveProfile } from '../../../lib/profile-context'
import { saveCodingDraft, saveCodingRun } from '../../../lib/storage/tech'
import { BlocksPuzzle } from './blocks-puzzle'
import { FunctionChallenge } from './function-challenge'
import { HtmlChallenge } from './html-challenge'
import './coding.css'

const NO_ITEMS: CodingProgress[] = []

export function CodingPlayground() {
  const { profile, profileId } = useActiveProfile()
  const toast = useToast()
  const levels = useMemo(() => codingLevelsForClass(profile.classId), [profile.classId])

  // Wait for saved code and pass marks before showing a challenge, so its editor starts with the saved code.
  const progressQuery = useLiveQuery(async () => ({
    items: await db.coding.where('profileId').equals(profileId).toArray(),
  }), [profileId])

  const [levelChoice, setLevelChoice] = useState<string | null>(null)
  const [challengeChoice, setChallengeChoice] = useState<string | null>(null)

  const levelId = levelChoice && levels.some((level) => level.id === levelChoice) ? levelChoice : levels[0]?.id
  const level: CodingLevel | undefined = levels.find((candidate) => candidate.id === levelId)
  const challenge =
    level?.challenges.find((candidate) => candidate.id === challengeChoice) ?? level?.challenges[0]
  const progress = progressQuery?.items ?? NO_ITEMS
  const passedIds = useMemo(
    () => new Set(progress.filter((item) => item.passed).map((item) => item.challengeId)),
    [progress],
  )

  async function handlePassed(challengeId: string, code: string) {
    const result = await saveCodingRun(profileId, challengeId, { passed: true, code })
    if (result.newBadges.length > 0) {
      toast.push('New badge earned. Check it on your home page.', 'success')
    }
  }

  function handleDraft(challengeId: string, code: string) {
    return saveCodingDraft(profileId, challengeId, code)
  }

  if (!level || !challenge) {
    return (
      <div className="page coding">
        <p className="muted">Coding challenges are not available for this class yet.</p>
      </div>
    )
  }

  const passedInLevel = level.challenges.filter((item) => passedIds.has(item.id)).length
  const challengeIndex = level.challenges.findIndex((item) => item.id === challenge.id)
  const nextChallenge = level.challenges[challengeIndex + 1]
  const saved = progress.find((item) => item.challengeId === challenge.id)?.code
  const passed = passedIds.has(challenge.id) || progressQuery?.items.some((item) => item.challengeId === challenge.id && item.passed)

  return (
    <div className="page coding">
      <nav aria-label="Breadcrumb">
        <Link to="/tech" className="back-link">
          <Icon name="arrowLeft" size={18} />
          Tech track
        </Link>
      </nav>

      <header className="coding__head">
        <p className="eyebrow">
          Coding playground · {profile.classId} ({CLASS_LABELS[profile.classId]})
        </p>
        <h1>{level.title}</h1>
        <p className="muted">{level.tagline}</p>
      </header>

      {levels.length > 1 ? (
        <Tabs
          idPrefix="coding-level"
          label="Coding levels"
          value={level.id}
          onChange={(id) => {
            setLevelChoice(id)
            setChallengeChoice(null)
          }}
          tabs={levels.map((item) => ({
            id: item.id,
            label: item.title,
            badge: (
              <span className="coding-tab-count">
                {item.challenges.filter((candidate) => passedIds.has(candidate.id)).length}/
                {item.challenges.length}
              </span>
            ),
          }))}
        />
      ) : null}

      <ol className="coding-challenges" aria-label="Challenges">
        {level.challenges.map((item, index) => {
          const isPassed = passedIds.has(item.id)
          const active = item.id === challenge.id
          return (
            <li key={item.id}>
              <button
                type="button"
                className={`coding-challenge-chip${active ? ' coding-challenge-chip--active' : ''}${isPassed ? ' coding-challenge-chip--passed' : ''}`}
                aria-current={active ? 'true' : undefined}
                onClick={() => setChallengeChoice(item.id)}
              >
                <span className="coding-challenge-chip__mark" aria-hidden="true">
                  {isPassed ? <Icon name="check" size={14} /> : index + 1}
                </span>
                <span>{item.title}</span>
              </button>
            </li>
          )
        })}
      </ol>

      <section className="coding__challenge" aria-labelledby="challenge-title">
        <div className="coding__challenge-head">
          <div>
            <p className="eyebrow">
              Challenge {challengeIndex + 1} of {level.challenges.length} ·{' '}
              {level.challenges.filter((item) => passedIds.has(item.id)).length} of {level.challenges.length}{' '}
              passed in this level
            </p>
            <h2 id="challenge-title">{challenge.title}</h2>
            <p className="coding__goal">{challenge.goal}</p>
          </div>
          {passed ? (
            <span className="pill pill--brand">
              <Icon name="check" size={16} />
              Passed
            </span>
          ) : null}
        </div>

        {progressQuery === undefined ? (
          <p className="muted" role="status">
            Loading your saved code…
          </p>
        ) : level.kind === 'blocks' && 'tests' in challenge && 'allowed' in challenge ? (
          <BlocksPuzzle
            key={challenge.id}
            challenge={challenge}
            savedCode={saved}
            onPassed={(code) => handlePassed(challenge.id, code)}
            onDraft={(code) => handleDraft(challenge.id, code)}
          />
        ) : level.kind === 'html' && 'starter' in challenge && 'tests' in challenge && !('functionName' in challenge) ? (
          <HtmlChallenge
            key={challenge.id}
            challenge={challenge}
            savedCode={saved}
            onPassed={(code) => handlePassed(challenge.id, code)}
            onDraft={(code) => handleDraft(challenge.id, code)}
          />
        ) : 'functionName' in challenge ? (
          <FunctionChallenge
            key={challenge.id}
            challenge={challenge}
            language={level.id === 'python' ? 'python' : 'js'}
            savedCode={saved}
            onPassed={(code) => handlePassed(challenge.id, code)}
            onDraft={(code) => handleDraft(challenge.id, code)}
          />
        ) : null}

        <div className="coding__next">
          {nextChallenge ? (
            <Button
              variant={passed ? 'primary' : 'secondary'}
              onClick={() => setChallengeChoice(nextChallenge.id)}
              icon={<Icon name="arrowRight" size={18} />}
            >
              Next challenge: {nextChallenge.title}
            </Button>
          ) : (
            <p className="subtle">
              That is the last challenge in this level. {passedInLevel === level.challenges.length ? 'Every challenge is passed.' : ''}
            </p>
          )}
        </div>
      </section>
    </div>
  )
}
