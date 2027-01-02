import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Pencil, Trash2, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AdminCourses() {
  const { api } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const r = await api.get('/courses');
      setCourses(r.data?.data || []);
    } catch {
      setCourses([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [api]);

  async function handleDelete(id) {
    if (!window.confirm('Delete this course and all its content?')) return;
    try {
      await api.delete(`/courses/${id}`);
      await load();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete');
    }
  }

  return (
    <div className="max-w-5xl animate-fade-in">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Courses</h1>
          <p className="text-slate-400 dark:text-white/40 text-sm mt-1">Manage existing courses.</p>
        </div>
        <button
          onClick={() => navigate('/admin/course/new')}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg text-sm"
        >
          <Plus className="w-4 h-4" /> New course
        </button>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1,2,3,4].map(i => <div key={i} className="h-14 bg-slate-200 dark:bg-white/10 rounded-xl animate-pulse" />)}
        </div>
      ) : courses.length === 0 ? (
        <div className="text-center py-16">
          <BookOpen className="w-12 h-12 text-slate-900 dark:text-white/20 mx-auto mb-3" />
          <p className="text-slate-500 dark:text-white/50 text-sm">No courses yet.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {courses.map(c => (
            <div key={c.id} className="flex items-center gap-3 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-white/5 rounded-xl p-3">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-slate-900 dark:text-white text-sm truncate">{c.title}</p>
                <p className="text-xs text-slate-400 dark:text-white/40">{c.type} · {c.status || 'published'}</p>
              </div>
              <button
                onClick={() => navigate(`/admin/course/${c.id}/edit`)}
                className="p-2 text-slate-600 dark:text-white/60 hover:bg-slate-100 dark:hover:bg-white/5 rounded"
                title="Edit"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(c.id)}
                className="p-2 text-red-400 hover:bg-red-500/10 rounded"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}