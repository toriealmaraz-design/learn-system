import { getLocalPupilSession } from '../../lib/pupil/session'
import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Icon } from '../../components/icon'
import { SUBJECTS, TECH_TOOLS } from '../../content/catalog-meta'
import './landing.css'

const STEPS = [
  { icon: 'checkCircle' as const, title: 'Join', text: 'Create your username and password, answer a few questions, then wait for admin approval.' },
  { icon: 'book' as const, title: 'Learn', text: 'Read a short lesson with pictures, examples, and read-aloud support.' },
  { icon: 'target' as const, title: 'Practise', text: 'Answer questions, get gentle feedback, and try again until it makes sense.' },
]

const STATS = [
  { value: 'B1–SHS3', label: 'Full class ladder' },
  { value: '460+', label: 'Lessons and drafts' },
  { value: '4', label: 'Core subjects' },
  { value: 'Offline', label: 'Works without data' },
]

const SAMPLE = {
  prompt: 'A farmer has 12 mangoes. She puts them into 3 equal baskets. How many mangoes are in each basket?',
  options: ['3', '4', '6', '9'],
  answer: '4',
  hint: 'Try sharing 12 into 3 equal groups.',
  explanation: '12 divided by 3 is 4. Each basket gets 4 mangoes.',
}

export function LandingPage() {
  const [choice, setChoice] = useState<string | null>(null)
  const [checked, setChecked] = useState(false)

  const correct = choice === SAMPLE.answer

  // A signed-in pupil goes straight to the dashboard.
  if (getLocalPupilSession()) return <Navigate to="/home" replace />

  return (
    <div className="landing">
      <header className="landing-header">
        <div className="landing-header__inner">
          <Link className="brand" to="/" aria-label="Study Portal home">
            <span className="brand__mark" aria-hidden="true">S</span>
            <span className="brand__word">Study <span className="brand__word-accent">Portal</span></span>
          </Link>
          <nav className="landing-header__nav" aria-label="Main">
            <Link className="btn btn--ghost btn--sm" to="/signin">Sign in</Link>
            <Link className="btn btn--primary btn--sm" to="/signin?tab=signup">Create an account</Link>
          </nav>
        </div>
      </header>

      <main id="main" className="landing-main">
        <section className="landing-hero page">
          <div className="landing-hero__grid" aria-hidden="true" />
          <div className="landing-hero__copy">
            <p className="eyebrow landing-eyebrow"><span className="landing-dot" aria-hidden="true" /> Study Portal · Ghana</p>
            <h1 className="landing-hero__title">
              A proper learning system for every class.
              <span className="landing-hero__accent"> Learn it. Try it. Remember it.</span>
            </h1>
            <p className="landing-hero__lead">
              Short lessons, practice with feedback, tests and certificates. Built for phone screens and slow connections.
            </p>
            <div className="landing-hero__actions">
              <Link className="btn btn--primary btn--lg" to="/signin?tab=signup">Create an account</Link>
              <Link className="btn btn--secondary btn--lg" to="/signin">Sign in</Link>
            </div>
            <p className="subtle">Free to use. No class code needed — an admin approves your account.</p>
            <dl className="landing-stats">
              {STATS.map((stat) => (
                <div key={stat.label} className="landing-stat">
                  <dt className="landing-stat__value">{stat.value}</dt>
                  <dd className="landing-stat__label">{stat.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="landing-sample landing-glass landing-frame" aria-labelledby="sample-title">
            <div className="landing-sample__head">
              <span className="pill pill--brand">Try a question</span>
              <span className="subtle">Maths • Basic 4</span>
            </div>
            <h2 id="sample-title" className="card__title">Practice with feedback</h2>
            <p className="landing-sample__prompt">{SAMPLE.prompt}</p>
            <div className="landing-sample__options" role="radiogroup" aria-label="Sample answer choices">
              {SAMPLE.options.map((option) => (
                <label key={option} className={`landing-sample__option ${choice === option ? 'is-selected' : ''} ${checked && option === SAMPLE.answer ? 'is-correct' : ''} ${checked && choice === option && !correct ? 'is-wrong' : ''}`}>
                  <input
                    type="radio"
                    name="sample"
                    value={option}
                    checked={choice === option}
                    onChange={() => { setChoice(option); setChecked(false) }}
                  />
                  <span>{option} mangoes</span>
                </label>
              ))}
            </div>
            <div className="row">
              <button className="btn btn--primary btn--sm" type="button" onClick={() => setChecked(true)} disabled={!choice}>
                Check answer
              </button>
              {choice && !checked ? <span className="subtle">Choose an answer, then check.</span> : null}
            </div>
            {checked ? (
              <div className={`landing-sample__feedback ${correct ? 'is-correct' : 'is-wrong'}`} role="status" aria-live="polite">
                <p className="landing-sample__feedback-title">{correct ? 'Correct. Well done.' : 'Not quite. Try again.'}</p>
                <p>{correct ? SAMPLE.explanation : SAMPLE.hint}</p>
              </div>
            ) : null}
          </div>
        </section>

        <section className="page landing-section" aria-labelledby="how-title">
          <p className="eyebrow">How it works</p>
          <h2 id="how-title">Three simple steps</h2>
          <div className="landing-steps">
            {STEPS.map((step, index) => (
              <div key={step.title} className="landing-step landing-glass landing-lane">
                <div className="landing-step__top">
                  <span className="landing-step__num">{index + 1}</span>
                  <Icon name={step.icon} size={24} />
                </div>
                <h3 className="card__title">{step.title}</h3>
                <p className="muted">{step.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="page landing-section landing-preview" aria-labelledby="preview-title">
          <div className="landing-preview__copy">
            <p className="eyebrow">A lesson that makes sense</p>
            <h2 id="preview-title">Read on one side. Practise on the other.</h2>
            <p className="muted">
              Each lesson explains the idea in small steps, then asks you to try it. On a phone, you can switch between Learn and Practise.
            </p>
            <ul className="landing-checks">
              <li><Icon name="checkCircle" size={20} /><span>Short explanations with examples</span></li>
              <li><Icon name="checkCircle" size={20} /><span>Read-aloud support for every lesson</span></li>
              <li><Icon name="checkCircle" size={20} /><span>Hints and retry, without shame</span></li>
              <li><Icon name="checkCircle" size={20} /><span>Tests, certificates and guardian progress</span></li>
            </ul>
          </div>
          <div className="landing-preview__card landing-glass landing-frame">
            <div className="landing-preview__tabs" aria-hidden="true">
              <span className="landing-preview__tab is-active">Learn</span>
              <span className="landing-preview__tab">Practise</span>
            </div>
            <div className="landing-preview__lesson">
              <p className="eyebrow">Science • Basic 7</p>
              <h3 className="card__title">What is a cell?</h3>
              <p className="muted">A cell is the smallest part of a living thing that can carry out life processes.</p>
              <div className="landing-preview__note">
                <strong>Example</strong>
                <p className="muted">Your body is made of many cells working together, like bricks in a building.</p>
              </div>
              <div className="landing-preview__question">
                <p className="landing-preview__qtitle">Quick check</p>
                <p>Which statement is true?</p>
                <p className="landing-preview__answer"><Icon name="checkCircle" size={18} /> A cell is the smallest living part of an organism.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="page landing-section" aria-labelledby="subjects-title">
          <p className="eyebrow">Subjects</p>
          <h2 id="subjects-title">Start with the subjects that matter</h2>
          <p className="muted landing-section__lead">From Primary to SHS, lessons build step by step across the full class ladder.</p>
          <div className="landing-subjects landing-subjects--core">
            {SUBJECTS.map((subject) => (
              <div key={subject.id} className="landing-subject landing-glass landing-lane">
                <div className="landing-subject__icon"><Icon name={subject.icon} size={24} /></div>
                <h3 className="card__title">{subject.name}</h3>
                <p className="muted">{subject.blurb}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="page landing-section" aria-labelledby="tech-title">
          <p className="eyebrow">Tech track</p>
          <h2 id="tech-title">Skills for the computer room</h2>
          <div className="landing-subjects">
            {TECH_TOOLS.map((tool) => (
              <div key={tool.id} className="landing-subject landing-glass landing-lane">
                <div className="landing-subject__icon landing-subject__icon--gold"><Icon name={tool.icon} size={24} /></div>
                <h3 className="card__title">{tool.name}</h3>
                <p className="muted">{tool.levels.B4}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="page landing-section landing-guardians" aria-labelledby="guardians-title">
          <div>
            <p className="eyebrow">For guardians</p>
            <h2 id="guardians-title">Safe, simple, and clear</h2>
            <p className="muted landing-section__lead">
              Study Portal is made for learning. It does not show adverts, and pupils do not chat with strangers.
            </p>
          </div>
          <div className="landing-guardians__grid">
            <div className="landing-glass landing-lane landing-info">
              <h3 className="card__title">What data is collected</h3>
              <ul className="landing-checks landing-checks--plain">
                <li><span>Pupil name or nickname, username, and class.</span></li>
                <li><span>Lesson progress, practice answers, and review schedule.</span></li>
                <li><span>Test attempts and certificate records.</span></li>
              </ul>
            </div>
            <div className="landing-glass landing-lane landing-info">
              <h3 className="card__title">Why we collect it</h3>
              <ul className="landing-checks landing-checks--plain">
                <li><span>To sign the pupil in and show the right lessons.</span></li>
                <li><span>To save progress and know what to review next.</span></li>
                <li><span>To help the teacher see who needs support.</span></li>
              </ul>
            </div>
            <div className="landing-glass landing-lane landing-info">
              <h3 className="card__title">Your choices</h3>
              <ul className="landing-checks landing-checks--plain">
                <li><span>A guardian must agree before a pupil account is approved.</span></li>
                <li><span>Guardians can sign in to a read-only progress view.</span></li>
                <li><span>You can ask the teacher to correct or remove a pupil's account.</span></li>
              </ul>
            </div>
          </div>
        </section>

        <section className="page landing-section">
          <div className="landing-cta landing-glass landing-frame">
            <div>
              <p className="eyebrow">Ready when you are</p>
              <h2>Start learning in a few minutes.</h2>
            </div>
            <div className="landing-hero__actions">
              <Link className="btn btn--primary btn--lg" to="/signin?tab=signup">Create an account</Link>
              <Link className="btn btn--secondary btn--lg" to="/signin">Sign in</Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-footer__inner page">
          <div>
            <p className="landing-footer__brand">Study Portal</p>
            <p className="muted">Learn it. Try it. Remember it.</p>
          </div>
          <div className="landing-footer__links">
            <Link to="/privacy">Privacy</Link>
            <Link to="/help">Help</Link>
            <Link to="/signin">Admin sign in</Link>
          </div>
          <p className="subtle landing-footer__note">Made for learning in Ghana. No adverts. No pupil chat.</p>
        </div>
      </footer>
    </div>
  )
}
