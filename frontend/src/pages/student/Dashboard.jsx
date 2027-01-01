/**
 * Student Dashboard — Learning Portal
 *
 * Shows enrolled courses, progress, continue-learning, and marketplace discovery.
 */

import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen, TrendingUp, Flame, Award, PlayCircle,
  ArrowRight, Sparkles, Clock, CheckCircle2, Star
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { SkeletonStats, SkeletonGrid } from '../../components/Skeleton';
import axios from 'axios';

export default function StudentDashboard() {
  const { user, logout } = useAuth();

  const [courses, setCourses] = useState([]);
  const [basicCourses, setBasicCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('my');
  const [enrollingId, setEnrollingId] = useState(null);

  // Nexa assistant state
  const [nexaPrompt, setNexaPrompt] = useState('');
  const [nexaReply, setNexaReply] = useState('');
  const [nexaLoading, setNexaLoading] = useState(false);
  const [nexaConversationId, setNexaConversationId] = useState(null);
  const nexaInputRef = useRef(null);

  const handleNexaAsk = async () => {
    if (!nexaPrompt.trim() || nexaLoading) return;
    setNexaLoading(true);
    setNexaReply('');
    try {
      const token = localStorage.getItem('nexuslearn_token');
      const res = await axios.post('/nexa/chat', {
        prompt: nexaPrompt.trim(),
        conversationId: nexaConversationId,
      }, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
      const data = res.data?.data || res.data;
      setNexaReply(data?.reply || 'No response received.');
      if (data?.conversationId) setNexaConversationId(data.conversationId);
    } catch (e) {
      setNexaReply(e.response?.data?.message || 'Sorry, Nexa is unavailable right now. Please try again later.');
    } finally {
      setNexaLoading(false);
    }
  };

  const handleEnroll = async (courseId) => {
    const token = localStorage.getItem('nexuslearn_token');
    if (!token) { window.location.href = '/login'; return; }
    setEnrollingId(courseId);
    try {
      await axios.post(`/courses/${courseId}/enroll`, {}, { headers: { Authorization: `Bearer ${token}` } });
      const [basicRes, enrRes] = await Promise.all([
        axios.get('/courses', { params: { basic: 'true', limit: 20 } }),
        axios.get('/enrollments', { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      setBasicCourses(basicRes.data.data || []);
      setEnrollments(enrRes.data.data || []);
    } catch (e) {
      alert(e.response?.data?.message || 'Enrollment failed');
    } finally {
      setEnrollingId(null);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('nexuslearn_token');
    Promise.all([
      axios.get('/courses').then(r => setCourses(r.data.data || [])).catch(() => {}),
      axios.get('/courses', { params: { basic: 'true', limit: 20 } }).then(r => setBasicCourses(r.data.data || [])).catch(() => {}),
      token ? axios.get('/enrollments', { headers: { Authorization: `Bearer ${token}` } }).then(r => setEnrollments(r.data.data || [])).catch(() => {}) : Promise.resolve(),
    ]).finally(() => setLoading(false));
  }, []);

  // Derived data
  const enrolledCourseIds = new Set(enrollments.map(e => e.courseId));
  const inProgress = enrollments.filter(e => e.progress > 0 && e.progress < 100);
  const completed = enrollments.filter(e => e.progress >= 100);
  const notEnrolledCourses = courses.filter(c => !enrolledCourseIds.has(c.id));
  const avgProgress = enrollments.length > 0
    ? Math.round(enrollments.reduce((s, e) => s + (e.progress || 0), 0) / enrollments.length)
    : 0;
  const maxStreak = enrollments.length > 0
    ? Math.max(...enrollments.map(e => e.streakCount || 0))
    : 0;

  const stats = [
    { label: 'Enrolled', value: enrollments.length, icon: BookOpen, color: 'text-neon-purple-400', bg: 'bg-neon-purple-500/10' },
    { label: 'Completed', value: completed.length, icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { label: 'Avg Progress', value: `${avgProgress}%`, icon: TrendingUp, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { label: 'Day Streak', value: maxStreak, icon: Flame, color: 'text-amber-400', bg: 'bg-amber-500/10' },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in">
      {/* ── Welcome Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Welcome back, <span className="text-neon-purple-400">{user?.fullName?.split(' ')[0] || 'Learner'}</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-white/50 mt-1">
            {enrollments.length > 0
              ? `You have ${inProgress.length} course${inProgress.length !== 1 ? 's' : ''} in progress. Keep going!`
              : 'Start your learning journey today.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs bg-neon-purple-500/20 text-neon-purple-400 font-medium px-3 py-1.5 rounded-full capitalize">
            {user?.role?.toLowerCase()}
          </span>
        </div>
      </div>

      {/* ── Stats ── */}
      {loading ? (
        <SkeletonStats />
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="bg-white dark:bg-[#1E1B4B] border border-slate-200 dark:border-white/10 rounded-2xl p-4 hover:border-neon-purple-500/30 transition-all duration-200 group"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className={`w-10 h-10 ${stat.bg} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <Icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                  <span className="text-xs font-medium text-slate-400 dark:text-white/40 uppercase tracking-wider">
                    {stat.label}
                  </span>
                </div>
                <p className={`text-2xl font-bold text-slate-900 dark:text-white`}>{stat.value}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Tabs ── */}
      <div className="flex gap-1 border-b border-slate-200 dark:border-white/10">
        {[
          { key: 'my', label: 'My Courses', count: enrollments.length },
          { key: 'browse', label: 'Discover', count: notEnrolledCourses.length },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === tab.key
                ? 'border-neon-purple-500 text-neon-purple-400'
                : 'border-transparent text-slate-500 dark:text-white/50 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {tab.label}
            {tab.count > 0 && (
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                activeTab === tab.key ? 'bg-neon-purple-500/20 text-neon-purple-400' : 'bg-slate-200 dark:bg-white/10 text-slate-400 dark:text-white/40'
              }`}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── My Courses Tab ── */}
      {activeTab === 'my' && (
        <div className="space-y-8">
          {/* Continue Learning */}
          {inProgress.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <PlayCircle className="w-5 h-5 text-neon-purple-400" />
                  Continue Learning
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {inProgress.slice(0, 4).map((enr) => (
                  <Link
                    key={enr.id}
                    to={`/student/course/${enr.courseId}`}
                    className="group bg-gradient-to-br from-neon-purple-500/10 to-transparent border border-neon-purple-500/20 rounded-2xl p-5 hover:border-neon-purple-500/40 transition-all duration-200"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-neon-purple-400 transition-colors line-clamp-1">
                          {enr.course?.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-white/50 mt-0.5">
                          {enr.totalLessons || 0} lessons · {enr.progress}% complete
                        </p>
                      </div>
                      <div className="w-10 h-10 bg-neon-purple-500/20 rounded-xl flex items-center justify-center group-hover:bg-neon-purple-500/30 transition-colors flex-shrink-0 ml-3">
                        <PlayCircle className="w-5 h-5 text-neon-purple-400" />
                      </div>
                    </div>
                    <div className="h-2 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-neon-purple-500 to-neon-cyan-400 rounded-full transition-all duration-500"
                        style={{ width: `${enr.progress}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-slate-400 dark:text-white/40">{enr.progress}%</span>
                      <span className="text-xs text-neon-purple-400 font-medium group-hover:underline">Continue →</span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* All My Courses */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">My Courses</h2>
              {enrollments.length > 0 && (
                <span className="text-xs text-slate-400 dark:text-white/40">{enrollments.length} enrolled</span>
              )}
            </div>

            {loading ? (
              <SkeletonGrid cols={3} count={3} />
            ) : enrollments.length === 0 ? (
              <div className="bg-white dark:bg-[#1E1B4B] border border-slate-200 dark:border-white/10 rounded-2xl p-10 text-center">
                <div className="w-16 h-16 bg-neon-purple-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <BookOpen className="w-8 h-8 text-neon-purple-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">No courses yet</h3>
                <p className="text-sm text-slate-500 dark:text-white/50 mb-6 max-w-md mx-auto">
                  Browse the marketplace and enroll in courses to start learning. All basic courses are free!
                </p>
                <button
                  onClick={() => setActiveTab('browse')}
                  className="inline-flex items-center gap-2 bg-neon-purple-500 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:brightness-110 active:scale-[0.98] transition-all"
                >
                  Browse Courses <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {enrollments.map((enr) => (
                  <Link
                    key={enr.id}
                    to={`/student/course/${enr.courseId}`}
                    className="group bg-white dark:bg-[#1E1B4B] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden hover:border-neon-purple-500/30 transition-all duration-200"
                  >
                    {/* Course header */}
                    <div className="h-2 bg-slate-200 dark:bg-white/10">
                      <div
                        className="h-full bg-gradient-to-r from-neon-purple-500 to-neon-cyan-400 transition-all duration-500"
                        style={{ width: `${enr.progress || 0}%` }}
                      />
                    </div>
                    <div className="p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-neon-purple-400 transition-colors line-clamp-2">
                            {enr.course?.title}
                          </h3>
                          <p className="text-xs text-slate-400 dark:text-white/40 mt-1">
                            by {enr.course?.creator?.fullName || 'NexusLearn'}
                          </p>
                        </div>
                        {enr.progress >= 100 && (
                          <div className="w-8 h-8 bg-emerald-500/10 rounded-lg flex items-center justify-center flex-shrink-0 ml-2">
                            <Award className="w-4 h-4 text-emerald-400" />
                          </div>
                        )}
                      </div>

                      {/* Progress info */}
                      <div className="flex items-center justify-between text-xs text-slate-400 dark:text-white/40 mb-2">
                        <span>{enr.progress || 0}% complete</span>
                        <span>{enr.totalLessons || 0} lessons</span>
                      </div>

                      {/* Streak badge */}
                      {enr.streakCount > 0 && (
                        <div className="flex items-center gap-1 text-xs text-amber-400 mt-2">
                          <Flame className="w-3.5 h-3.5" />
                          <span>{enr.streakCount} day streak</span>
                        </div>
                      )}

                      {/* Basic badge */}
                      {enr.course?.isBasic && (
                        <span className="inline-block mt-2 text-[10px] bg-neon-cyan-500/10 text-neon-cyan-400 px-2 py-0.5 rounded-full font-medium">
                          Free Course
                        </span>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Basic Courses (auto-enrolled) */}
          {basicCourses.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-neon-cyan-400" />
                  Free Basic Courses
                </h2>
                <span className="text-xs text-slate-400 dark:text-white/40">{basicCourses.length} available</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {basicCourses.map((c) => {
                  const enr = enrollments.find(e => e.courseId === c.id);
                  return (
                    <Link
                      key={c.id}
                      to={`/student/course/${c.id}`}
                      className="group bg-white dark:bg-[#1E1B4B] border border-slate-200 dark:border-white/10 rounded-xl p-4 hover:border-neon-cyan-500/30 transition-all duration-200"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 bg-neon-cyan-500/10 rounded-lg flex items-center justify-center">
                          <BookOpen className="w-4 h-4 text-neon-cyan-400" />
                        </div>
                        <span className="text-[10px] bg-neon-cyan-500/10 text-neon-cyan-400 px-1.5 py-0.5 rounded-full font-medium">
                          Free
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white line-clamp-2 group-hover:text-neon-cyan-400 transition-colors">
                        {c.title}
                      </h3>
                      {enr && (
                        <div className="mt-2">
                          <div className="h-1.5 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-neon-cyan-400 rounded-full transition-all"
                              style={{ width: `${enr.progress || 0}%` }}
                            />
                          </div>
                          <p className="text-[10px] text-slate-400 dark:text-white/40 mt-1">{enr.progress || 0}% complete</p>
                        </div>
                      )}
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}

      {/* ── Discover Tab ── */}
      {activeTab === 'browse' && (
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Discover Courses</h2>
            <Link to="/marketplace" className="text-sm text-neon-purple-400 font-medium hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <SkeletonGrid cols={2} count={4} />
          ) : notEnrolledCourses.length === 0 ? (
            <div className="bg-white dark:bg-[#1E1B4B] border border-slate-200 dark:border-white/10 rounded-2xl p-10 text-center">
              <div className="w-16 h-16 bg-neon-purple-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Star className="w-8 h-8 text-neon-purple-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">All caught up!</h3>
              <p className="text-sm text-slate-500 dark:text-white/50">You've enrolled in all available courses.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {notEnrolledCourses.slice(0, 6).map((course) => (
                <div
                  key={course.id}
                  className="group bg-white dark:bg-[#1E1B4B] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden hover:border-neon-purple-500/30 transition-all duration-200"
                >
                  {/* Thumbnail */}
                  <div className="aspect-video bg-slate-100 dark:bg-[#0F172A] relative overflow-hidden">
                    {course.coverImageUrl ? (
                      <img src={course.coverImageUrl} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-4xl text-slate-300 dark:text-white/20 font-bold">{course.title.charAt(0)}</span>
                      </div>
                    )}
                    <span className="absolute top-3 left-3 bg-black/60 backdrop-blur-sm text-white text-xs font-medium px-2.5 py-1 rounded-full capitalize">
                      {course.type === 'IN_PERSON_LAB' ? 'Lab' : 'Digital'}
                    </span>
                  </div>
                  {/* Content */}
                  <div className="p-5">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1 line-clamp-2 group-hover:text-neon-purple-400 transition-colors">
                      {course.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-white/50 mb-3 line-clamp-2">{course.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-400 dark:text-white/40">
                        by {course.creator?.fullName || 'NexusLearn'}
                      </span>
                      <button
                        onClick={() => handleEnroll(course.id)}
                        disabled={enrollingId === course.id}
                        className="bg-neon-purple-500 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:brightness-110 active:scale-[0.98] transition-all duration-150 disabled:opacity-50"
                      >
                        {enrollingId === course.id ? 'Enrolling...' : 'Enroll Free'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ── Nexa Assistant ── */}
      <section className="bg-white dark:bg-[#1E1B4B] border border-slate-200 dark:border-white/10 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-neon-purple-500 rounded-xl flex items-center justify-center text-white font-bold text-lg">
            N
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Nexa Learning Assistant</h2>
            <p className="text-xs text-slate-400 dark:text-white/40">Your AI study companion</p>
          </div>
        </div>
        <p className="text-sm text-slate-500 dark:text-white/50 mb-4">
          Ask Nexa about your course progress, lesson topics, and study tips. Get instant help with your learning.
        </p>
        <div className="flex gap-2">
          <input
            ref={nexaInputRef}
            type="text"
            value={nexaPrompt}
            onChange={(e) => setNexaPrompt(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && nexaPrompt.trim() && !nexaLoading) handleNexaAsk(); }}
            placeholder="Ask Nexa anything about your courses..."
            disabled={nexaLoading}
            className="flex-1 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-white/30 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-neon-purple-500 disabled:opacity-50"
          />
          <button
            onClick={handleNexaAsk}
            disabled={!nexaPrompt.trim() || nexaLoading}
            className="bg-neon-purple-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {nexaLoading ? 'Thinking...' : 'Ask'}
          </button>
        </div>
        {nexaReply && (
          <div className="mt-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl p-4">
            <div className="flex items-start gap-2">
              <div className="w-6 h-6 bg-neon-purple-500 rounded-lg flex items-center justify-center text-white font-bold text-xs flex-shrink-0 mt-0.5">
                N
              </div>
              <p className="text-sm text-slate-700 dark:text-white/80 leading-relaxed whitespace-pre-wrap">{nexaReply}</p>
            </div>
          </div>
        )}
      </section>

      {/* ── User Footer ── */}
      <div className="pt-4 border-t border-slate-200 dark:border-white/5 flex items-center justify-between text-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-neon-purple-500/20 rounded-full flex items-center justify-center text-neon-purple-400 font-bold text-sm">
            {user?.fullName?.charAt(0) || 'S'}
          </div>
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-white">{user?.fullName}</p>
            <p className="text-xs text-slate-400 dark:text-white/40">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="text-sm text-slate-400 dark:text-white/40 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}