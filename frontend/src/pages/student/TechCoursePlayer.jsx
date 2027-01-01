/**
 * TechCoursePlayer — reference-style layout for tech/IT courses.
 * Course header + units/lessons list + article lesson view + progress sidebar.
 * Branding follows NexusLearn.
 */
import React, { useState, useCallback, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { BookOpen, CheckCircle2, Circle, ChevronLeft, ChevronRight, PlayCircle } from 'lucide-react';

function interactiveAppUrl(course) {
  if (!course) return null;
  const slug = (course.slug || '').toLowerCase();
  const m = slug.match(/^platform-zero-(.+)$/);
  if (m) return `/courses/platform-zero/index.html#/learn/${m[1]}`;
  return null;
}

function getProgressKey(courseId) { return `nexuslearn_progress_${courseId}`; }
function loadProgress(courseId) { try { return JSON.parse(localStorage.getItem(getProgressKey(courseId)) || '[]'); } catch { return []; } }
function saveProgress(courseId, ids) { localStorage.setItem(getProgressKey(courseId), JSON.stringify(ids)); }

export default function TechCoursePlayer({ course: courseProp }) {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const course = courseProp;
  const allLessons = course?.modules?.flatMap(m => m.lessons || []) || [];
  const [completed, setCompleted] = useState(() => loadProgress(courseId));
  const [current, setCurrent] = useState(null);

  useEffect(() => { saveProgress(courseId, completed); }, [courseId, completed]);

  const markComplete = useCallback((id) => {
    setCompleted(prev => prev.includes(id) ? prev : [...prev, id]);
  }, []);

  if (!course) return null;

  const pzUrl = interactiveAppUrl(course);
  if (pzUrl) {
    return (
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-6">
        <nav className="text-xs text-slate-400 dark:text-white/40 mb-4 flex items-center gap-2">
          <Link to="/student/dashboard" className="hover:text-slate-900 dark:hover:text-white">Courses</Link>
          <span>/</span>
          <span className="text-slate-700 dark:text-white/70">{course.title}</span>
        </nav>
        <header className="mb-4">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-2">{course.title}</h1>
          <p className="text-sm text-slate-500 dark:text-white/50 mb-2">{course.level || 'Beginner'} · Platform Zero interactive course</p>
          <p className="text-sm text-slate-600 dark:text-white/60 max-w-3xl">{course.description}</p>
        </header>
        <div className="h-[75vh] bg-black rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10">
          <iframe src={pzUrl} title={course.title} className="w-full h-full" frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" />
        </div>
      </div>
    );
  }

  const idx = current ? allLessons.findIndex(l => l.id === current.id) : -1;
  const prev = idx > 0 ? allLessons[idx - 1] : null;
  const next = idx >= 0 && idx < allLessons.length - 1 ? allLessons[idx + 1] : null;
  const pct = allLessons.length ? Math.round((completed.length / allLessons.length) * 100) : 0;
  const lastLesson = allLessons[allLessons.length - 1];

  const startLesson = allLessons.find(l => !completed.includes(l.id)) || allLessons[0];

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-6">
      {/* Breadcrumb */}
      <nav className="text-xs text-slate-400 dark:text-white/40 mb-4 flex items-center gap-2">
        <Link to="/student/dashboard" className="hover:text-slate-900 dark:hover:text-white">Courses</Link>
        <span>/</span>
        <span className="text-slate-700 dark:text-white/70">{course.title}</span>
      </nav>

      {/* Course header (shown when no lesson selected) */}
      {!current && (
        <header className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-2">{course.title}</h1>
          <p className="text-sm text-slate-500 dark:text-white/50 mb-2">
            {course.level || 'Beginner'} · {allLessons.length} lessons in {course.modules?.length || 0} units
          </p>
          <p className="text-sm text-slate-600 dark:text-white/60 max-w-3xl">{course.description}</p>
        </header>
      )}

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Main */}
        <div className="flex-1 min-w-0">
          {current ? (
            <article className="bg-white dark:bg-[#1E1B4B] border border-slate-200 dark:border-white/10 rounded-2xl p-6">
              <nav className="text-xs text-slate-400 dark:text-white/40 mb-3 flex items-center gap-2">
                <button onClick={() => setCurrent(null)} className="hover:text-slate-900 dark:hover:text-white">← {course.title}</button>
              </nav>
              <header className="mb-4">
                <p className="text-xs text-slate-400 dark:text-white/40 mb-1">
                  Lesson {idx + 1} of {allLessons.length}
                </p>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-1">{current.title}</h2>
                {current.description && <p className="text-sm text-slate-500 dark:text-white/50">{current.description}</p>}
              </header>
              <div className="prose dark:prose-invert max-w-none text-sm text-slate-700 dark:text-white/70 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: current.content || '' }} />
              <div className="mt-6 flex items-center justify-between gap-3">
                <button onClick={() => prev && setCurrent(prev)} disabled={!prev}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${prev ? 'bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white hover:bg-slate-200 dark:hover:bg-white/10' : 'opacity-40 cursor-not-allowed'}`}>
                  <ChevronLeft className="w-4 h-4" /> Previous
                </button>
                <button onClick={() => { markComplete(current.id); if (next) setCurrent(next); }}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#7C3AED] text-white hover:brightness-110 transition-all">
                  {next ? 'Complete & Next' : 'Complete'} <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          ) : (
            <div className="space-y-4">
              {course.modules?.map((mod, mi) => (
                <div key={mod.id} className="bg-white dark:bg-[#1E1B4B] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden">
                  <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-200 dark:border-white/10">
                    <span className="text-sm font-bold text-slate-400 dark:text-white/40">{mi + 1}</span>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white">{mod.title}</h3>
                  </div>
                  <ul className="divide-y divide-slate-200 dark:divide-white/5">
                    {mod.lessons?.map((lesson) => {
                      const done = completed.includes(lesson.id);
                      return (
                        <li key={lesson.id}>
                          <button onClick={() => setCurrent(lesson)}
                            className="w-full flex items-start gap-3 px-5 py-4 text-left hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                            {done ? <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" /> : <Circle className="w-4 h-4 text-slate-300 dark:text-white/20 mt-0.5 flex-shrink-0" />}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-slate-900 dark:text-white">{lesson.title}</p>
                              {lesson.description && <p className="text-xs text-slate-500 dark:text-white/50 mt-0.5 line-clamp-2">{lesson.description}</p>}
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <aside className="w-full lg:w-[340px] flex-shrink-0 space-y-4">
          <div className="bg-white dark:bg-[#1E1B4B] border border-slate-200 dark:border-white/10 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-2xl font-bold text-slate-900 dark:text-white">{pct}%</span>
              <span className="text-xs text-slate-400 dark:text-white/40">{completed.length === 0 ? 'Not started yet' : `${completed.length}/${allLessons.length} done`}</span>
            </div>
            <div className="h-2 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden mb-3">
              <div className="h-full bg-[#7C3AED] rounded-full transition-all" style={{ width: `${pct}%` }} />
            </div>
            <p className="text-xs text-slate-500 dark:text-white/50 mb-4">
              Ends with <span className="text-slate-900 dark:text-white font-medium">{lastLesson?.title}</span>.
            </p>
            {startLesson && (
              <button onClick={() => setCurrent(startLesson)}
                className="w-full flex items-center justify-center gap-2 bg-[#7C3AED] text-white font-semibold py-2.5 rounded-xl hover:brightness-110 transition-all">
                <PlayCircle className="w-4 h-4" /> {completed.length === 0 ? 'Start' : 'Continue'}: {startLesson.title}
              </button>
            )}
          </div>

          <div className="bg-white dark:bg-[#1E1B4B] border border-slate-200 dark:border-white/10 rounded-2xl p-4 space-y-2">
            {course.modules?.map((mod, mi) => {
              const modDone = mod.lessons?.filter(l => completed.includes(l.id)).length || 0;
              return (
                <details key={mod.id} open={mi === 0} className="group">
                  <summary className="flex items-center justify-between cursor-pointer text-sm font-semibold text-slate-900 dark:text-white py-2">
                    <span>{mi + 1} {mod.title}</span>
                    <span className="text-xs text-slate-400 dark:text-white/40">{modDone}/{mod.lessons?.length || 0}</span>
                  </summary>
                  <ul className="mt-1 space-y-1 pl-2">
                    {mod.lessons?.map(l => (
                      <li key={l.id}>
                        <button onClick={() => setCurrent(l)} className={`text-xs w-full text-left px-2 py-1.5 rounded-lg transition-colors ${current?.id === l.id ? 'bg-[#7C3AED]/20 text-[#7C3AED]' : 'text-slate-600 dark:text-white/60 hover:bg-slate-100 dark:hover:bg-white/5'}`}>
                          {completed.includes(l.id) && <CheckCircle2 className="w-3 h-3 inline mr-1 text-emerald-400" />}
                          {l.title}
                        </button>
                      </li>
                    ))}
                  </ul>
                </details>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
