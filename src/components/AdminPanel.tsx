import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, Play, CheckCircle, Video, Eye, EyeOff, Calendar, 
  Settings, Save, Trash2, Edit, Plus, RefreshCw, Layers, Award,
  Lock, Unlock, ShieldAlert, Sparkles, AlertCircle, ArrowUpRight,
  FolderLock, Tag, Check, X, FileEdit, TrendingUp, BarChart3
} from 'lucide-react';
import { Course, SocialVideo } from '../types';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
  PieChart,
  Pie
} from 'recharts';

interface AdminPanelProps {
  courses: Course[];
  videos: SocialVideo[];
  categories: string[];
  onSaveCourses: (updated: Course[]) => void;
  onSaveVideos: (updated: SocialVideo[]) => void;
  onSaveCategories: (updated: string[]) => void;
  onEditCourse: (course: Course) => void;
  onDeleteCourse: (id: string, e?: React.MouseEvent) => void;
  onEditVideo: (video: SocialVideo) => void;
  onDeleteVideo: (id: string, e?: React.MouseEvent) => void;
  onAddCourse: () => void;
  onAddVideo: () => void;
  simulateStudentView: boolean;
  onToggleSimulateStudentView: (active: boolean) => void;
}

export default function AdminPanel({
  courses,
  videos,
  categories,
  onSaveCourses,
  onSaveVideos,
  onSaveCategories,
  onEditCourse,
  onDeleteCourse,
  onEditVideo,
  onDeleteVideo,
  onAddCourse,
  onAddVideo,
  simulateStudentView,
  onToggleSimulateStudentView
}: AdminPanelProps) {
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [activeCategoryView, setActiveCategoryView] = useState<'all' | 'categories'>('all');
  
  // Category management dynamic states
  const [newCatInput, setNewCatInput] = useState('');
  const [editingCatIndex, setEditingCatIndex] = useState<number | null>(null);
  const [editingCatValue, setEditingCatValue] = useState('');
  const [categoryToDelete, setCategoryToDelete] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Simulated metrics
  const [activeStudentsCount, setActiveStudentsCount] = useState<number>(142);
  const [avgProgress, setAvgProgress] = useState<number>(68);

  const triggerToast = (message: string) => {
    setSuccessToast(message);
    setTimeout(() => {
      setSuccessToast(null);
    }, 3000);
  };

  // Toggle release status on courses
  const handleToggleRelease = (courseId: string) => {
    const updated = courses.map(c => {
      if (c.id === courseId) {
        const nextState = c.isReleased === false; // Toggle
        triggerToast(`Curso "${c.title}" agora está ${nextState ? 'PUBLICADO!' : 'RASCUNHO PRIVADO.'}`);
        return { ...c, isReleased: nextState };
      }
      return c;
    });
    onSaveCourses(updated);
  };

  // Toggle release draft status on Social Videos
  const handleToggleVideoRelease = (videoId: string) => {
    const updated = videos.map(v => {
      if (v.id === videoId) {
        const nextState = v.isReleased === false; // Toggle
        triggerToast(`Vídeo "${v.title}" agora está ${nextState ? 'PÚBLICO!' : 'RASCUNHO PRIVADO.'}`);
        return { ...v, isReleased: nextState };
      }
      return v;
    });
    onSaveVideos(updated);
  };

  // Change video category in real-time
  const handleVideoCategoryChange = (videoId: string, targetCat: string) => {
    const updated = videos.map(v => {
      if (v.id === videoId) {
        triggerToast(`Categoria do vídeo atualizada para "${targetCat}"`);
        return { ...v, category: targetCat };
      }
      return v;
    });
    onSaveVideos(updated);
  };

  // Change launching date instantly
  const handleLaunchDateChange = (courseId: string, newDate: string) => {
    const updated = courses.map(c => {
      if (c.id === courseId) {
        const val = newDate ? newDate : undefined;
        triggerToast(`Data de lançamento de "${c.title}" atualizada para: ${val || 'Imediato'}`);
        return { ...c, launchDate: val };
      }
      return c;
    });
    onSaveCourses(updated);
  };

  // Add category handler
  const handleAddCategory = () => {
    const clean = newCatInput.trim();
    if (!clean) return;
    if (categories.some(cat => cat.toLowerCase() === clean.toLowerCase())) {
      setErrorMessage('Esta categoria já existe!');
      return;
    }
    const updated = [...categories, clean];
    onSaveCategories(updated);
    triggerToast(`Categoria "${clean}" criada com sucesso!`);
    setNewCatInput('');
  };

  // Rename / edit category handler cascading across courses and social videos
  const handleRenameCategory = (index: number) => {
    const oldCatName = categories[index];
    const newCatName = editingCatValue.trim();
    if (!newCatName || oldCatName === newCatName) {
      setEditingCatIndex(null);
      return;
    }

    if (categories.some((cat, i) => i !== index && cat.toLowerCase() === newCatName.toLowerCase())) {
      setErrorMessage('Já existe outra categoria com este nome!');
      return;
    }

    // Rename inside categories list
    const updatedCategories = categories.map((cat, i) => i === index ? newCatName : cat);
    onSaveCategories(updatedCategories);

    // Cascades inside registered Courses
    const updatedCourses = courses.map(c => {
      if (c.category === oldCatName) {
        return { ...c, category: newCatName };
      }
      return c;
    });
    onSaveCourses(updatedCourses);

    // Cascades inside social videos
    const updatedVideos = videos.map(v => {
      if (v.category === oldCatName) {
        return { ...v, category: newCatName };
      }
      return v;
    });
    onSaveVideos(updatedVideos);

    triggerToast(`Categoria renomeada para "${newCatName}" corporativamente!`);
    setEditingCatIndex(null);
  };

  // Delete category handler Cascading
  const handleDeleteCategory = (catToDelete: string) => {
    if (categories.length <= 1) {
      setErrorMessage('É recomendado manter pelo menos uma categoria válida ativa.');
      return;
    }
    setCategoryToDelete(catToDelete);
  };

  const handleConfirmDeleteCategory = () => {
    if (!categoryToDelete) return;
    const catToDelete = categoryToDelete;
    const remainingCats = categories.filter(c => c !== catToDelete);
    const fallback = remainingCats[0] || 'Geral';
    
    onSaveCategories(remainingCats);

    // Reassign Courses
    const updatedCourses = courses.map(c => {
      if (c.category === catToDelete) {
        return { ...c, category: fallback };
      }
      return c;
    });
    onSaveCourses(updatedCourses);

    // Reassign Videos
    const updatedVideos = videos.map(v => {
      if (v.category === catToDelete) {
        return { ...v, category: fallback };
      }
      return v;
    });
    onSaveVideos(updatedVideos);

    triggerToast(`Categoria "${catToDelete}" excluída. Associações realocadas para "${fallback}".`);
    setCategoryToDelete(null);
  };

  // Metrics for calculations
  const totalCourses = courses.length;
  const draftCourses = courses.filter(c => c.isReleased === false).length;
  const publishedCourses = totalCourses - draftCourses;
  
  const totalVideos = videos.length;
  const draftVideos = videos.filter(v => v.isReleased === false).length;
  const publishedVideos = totalVideos - draftVideos;

  const scheduledCourses = courses.filter(c => {
    if (!c.launchDate) return false;
    const launchObj = new Date(c.launchDate + 'T00:00:00');
    const today = new Date();
    today.setHours(0,0,0,0);
    return launchObj.getTime() > today.getTime();
  }).length;

  // Chart processing: courses per category
  const courseCategoryChartData = categories.map((cat) => {
    const qty = courses.filter(c => c.category === cat).length;
    return { name: cat, Cursos: qty };
  }).filter(item => item.Cursos > 0 || courses.length === 0);

  // Chart processing: views per video
  const videoViewsData = videos.map(v => {
    const maxLen = 15;
    const shortTitle = v.title.length > maxLen ? v.title.substring(0, maxLen) + '...' : v.title;
    return {
      title: shortTitle,
      views: v.views || 0,
    };
  });

  return (
    <div className="space-y-8 text-left" id="admin-panel-viewport-container">
      {/* Toast Alert Banner Notification System */}
      <AnimatePresence>
        {successToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed top-8 left-1/2 -translate-x-1/2 z-55 bg-indigo-950 text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 border border-indigo-700/60 text-xs font-bold"
            id="admin-toast-panel"
          >
            <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Administrative Welcome Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-md border border-slate-800" id="admin-welcome-hero">
        <div className="absolute top-0 right-0 w-80 h-80 bg-radial from-slate-800 to-transparent opacity-40 rounded-full blur-3xl pointer-events-none" />
        
        <div className="space-y-1.5 z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-850 border border-slate-700 text-[10px] uppercase font-bold tracking-widest text-[#B5C2CA] rounded-full">
            <Lock className="w-3 h-3 text-[#A5E2A5]" /> Painel Administrativo de Professor
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">Painel de Administração EduFlow</h2>
          <p className="text-xs text-slate-400 max-w-xl">
            Edite cursos acadêmicos, gerencie vídeos das redes sociais e modifique a taxonomia de categorias do catálogo em tempo real. Tente o modo de simulação para testar a experiência do aluno.
          </p>
        </div>

        {/* Live Simulator quick control toggler bar */}
        <div className="min-w-[240px] bg-slate-850 p-4 rounded-xl border border-slate-755 space-y-3 z-10" id="admin-demo-simulation-box">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block flex items-center gap-1">
              <Settings className="w-3.5 h-3.5" /> Visibilidade do Catálogo
            </span>
            {simulateStudentView ? (
              <span className="text-[9px] font-bold text-sky-400 bg-sky-950 border border-sky-900 px-1.5 py-0.25 rounded">Modo Aluno</span>
            ) : (
              <span className="text-[9px] font-bold text-emerald-400 bg-emerald-950 border border-emerald-900 px-1.5 py-0.25 rounded">Modo Professor</span>
            )}
          </div>

          <div className="flex items-center justify-between py-1 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
            <span className="text-xs font-semibold text-slate-300">Simular Visão de Aluno</span>
            <button
              onClick={() => onToggleSimulateStudentView(!simulateStudentView)}
              className={`w-11 h-6 rounded-full p-1 transition-all duration-300 cursor-pointer ${
                simulateStudentView ? 'bg-sky-500' : 'bg-slate-700'
              }`}
              id="student-view-simulation-toggle"
              title="Alternar entre visualização de aluno ou autor"
            >
              <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-350 ${simulateStudentView ? 'translate-x-5' : 'translate-x-0'}`} />
            </button>
          </div>
          <p className="text-[10px] text-slate-450 leading-normal">
            {simulateStudentView 
              ? "Ativo: Cursos e vídeos marcados como rascunhos estão ocultos no catálogo." 
              : "Inativo: Você visualiza todos os rascunhos privados e cursos pendentes."
            }
          </p>
        </div>
      </div>

      {/* Primary Analytics Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4" id="admin-analytics-grid">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs text-left flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Cursos Cadastrados</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-slate-900">{totalCourses}</span>
            <span className="text-[10px] text-slate-500">{draftCourses} rascunhos</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs text-left flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Vídeos Sociais</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-indigo-750">{totalVideos}</span>
            <span className="text-[10px] text-slate-550">{draftVideos} rascunhos</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs text-left flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Mapeamento Categorias</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-emerald-800">{categories.length}</span>
            <span className="text-[10px] text-slate-500">categorias</span>
          </div>
        </div>

        <div className="bg-[#FAFBFB] p-4 rounded-xl border border-slate-200 shadow-2xs text-left flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Visualizações Alunado</span>
            <button onClick={() => setActiveStudentsCount(prev => prev + 10)} className="text-[9px] text-[#2a4ec2] font-semibold hover:underline cursor-pointer">+ Simular</button>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-blue-900">{activeStudentsCount}</span>
            <span className="text-[10px] text-slate-500">alunos teste</span>
          </div>
        </div>

        <div className="bg-[#FAFBFB] p-4 rounded-xl border border-slate-200 shadow-2xs text-left flex flex-col justify-between col-span-2 lg:col-span-1">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Progresso Geral</span>
            <input 
              type="range" 
              min="10" 
              max="100" 
              value={avgProgress} 
              onChange={(e) => setAvgProgress(Number(e.target.value))} 
              className="w-12 cursor-col-resize h-1 bg-slate-300" 
              title="Ajustar simulador"
            />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-slate-800">{avgProgress}%</span>
            <span className="text-[10px] text-slate-500">médio concl.</span>
          </div>
        </div>
      </div>

      {/* Dynamic Recharts Visualization Dashboard Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="admin-charts-section">
        {/* Course distribution per category chart */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-open-100 border-slate-100 pb-3 mb-4">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wide">
                <BarChart3 className="w-4 h-4 text-indigo-600" /> Distribuição de Cursos por Categoria
              </span>
              <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full font-bold">
                {courses.length} Cursos
              </span>
            </div>
            
            <div className="h-[220px] w-full" id="courses-category-chart-container">
              {courses.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={courseCategoryChartData} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="name" 
                      tick={{ fontSize: 9, fill: '#64748b', fontWeight: 500 }} 
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis 
                      allowDecimals={false}
                      tick={{ fontSize: 9, fill: '#64748b' }} 
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '11px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      cursor={{ fill: '#f8fafc' }}
                    />
                    <Bar dataKey="Cursos" radius={[4, 4, 0, 0]}>
                      {courseCategoryChartData.map((entry, index) => {
                        const colors = ['#6366f1', '#10b981', '#f59e0b', '#3b82f6', '#ec4899', '#8b5cf6', '#14b8a6'];
                        return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400 font-medium">
                  Sem dados de cursos disponíveis.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Total social video views per video chart */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wide">
                <TrendingUp className="w-4 h-4 text-emerald-600" /> Visualizações por Vídeo Publicado
              </span>
              <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full font-bold">
                {videos.reduce((acc, v) => acc + (v.views || 0), 0).toLocaleString()} Views Geral
              </span>
            </div>
            
            <div className="h-[220px] w-full" id="video-views-chart-container">
              {videos.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={videoViewsData} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="title" 
                      tick={{ fontSize: 8, fill: '#64748b', fontWeight: 500 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis 
                      tick={{ fontSize: 9, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '11px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      cursor={{ fill: '#f8fafc' }}
                      formatter={(value: any) => [`${value} visualizações`, 'Total']}
                    />
                    <Bar dataKey="views" radius={[4, 4, 0, 0]}>
                      {videoViewsData.map((entry, index) => {
                        const colors = ['#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#6366f1', '#14b8a6', '#855cf6'];
                        return <Cell key={`cell-v-${index}`} fill={colors[index % colors.length]} />;
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400 font-medium">
                  Sem dados de vídeos disponíveis.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Control Switcher Bar for lists */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-1">
        <button
          onClick={() => setActiveCategoryView('all')}
          className={`px-4 py-2 text-xs font-bold transition-all border-b-2 cursor-pointer ${activeCategoryView === 'all' ? 'border-indigo-600 text-indigo-700 font-extrabold' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
        >
          Cursos e Vídeos
        </button>
        <button
          onClick={() => setActiveCategoryView('categories')}
          className={`px-4 py-2 text-xs font-bold transition-all border-b-2 cursor-pointer flex items-center gap-1.5 ${activeCategoryView === 'categories' ? 'border-indigo-600 text-indigo-700 font-extrabold' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
          id="btn-admin-manage-categories-tab"
        >
          <Tag className="w-3.5 h-3.5" /> Gerenciador de Categorias ({categories.length})
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeCategoryView === 'all' ? (
          <motion.div
            key="all-tables-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-8"
          >
            {/* Courses Table Workspace */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden" id="admin-courses-table-panel">
              <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="text-left">
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-indigo-600" /> Catalogação e Visibilidade de Cursos
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Defina datas de futuras postagens ou determine status de rascunhos para bloquear o acesso do aluno.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={onAddCourse}
                    className="px-4 py-2 text-xs font-bold text-white bg-black hover:bg-slate-800 rounded-xl transition-all flex items-center gap-1.5 shadow-xs cursor-pointer active:scale-95"
                    id="admin-add-course-shortcut"
                  >
                    <Plus className="w-3.5 h-3.5" /> Adicionar Curso
                  </button>
                </div>
              </div>

              {/* Table list of Courses */}
              {courses.length === 0 ? (
                <div className="py-16 text-center">
                  <AlertCircle className="w-10 h-10 text-slate-350 mx-auto" />
                  <p className="text-xs font-semibold mt-2 text-slate-600">Não há cursos no catálogo local.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-150 text-[10px] font-bold uppercase text-slate-400 bg-slate-50/40">
                        <th className="py-3 px-5 text-left">Curso</th>
                        <th className="py-3 px-4 text-left">Categoria / Nível</th>
                        <th className="py-3 px-4 text-left">Ementa</th>
                        <th className="py-3 px-4 text-left">Status</th>
                        <th className="py-3 px-4 text-left">Lançamento</th>
                        <th className="py-3 px-5 text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {courses.map((course) => {
                        const hasFutureSchedule = course.launchDate && new Date(course.launchDate + 'T00:00:00') > new Date();
                        return (
                          <tr 
                            key={course.id} 
                            className={`hover:bg-slate-50/50 transition-colors ${course.isReleased === false ? 'bg-amber-100/10' : ''}`}
                            id={`row-course-${course.id}`}
                          >
                            <td className="py-3 px-5">
                              <div className="flex items-center gap-3">
                                <img src={course.coverUrl} className="w-12 h-8 object-cover rounded border" alt="" referrerPolicy="no-referrer" />
                                <div className="text-left">
                                  <span className="text-xs font-bold text-slate-900 block line-clamp-1">{course.title}</span>
                                  <span className="text-[10px] text-slate-400 font-mono">ID: {course.id.substring(0,8)}</span>
                                </div>
                              </div>
                            </td>

                            <td className="py-3 px-4">
                              <div className="flex flex-col gap-0.5 items-start">
                                <span className="text-[9.5px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-1.5 py-0.25 rounded">
                                  {course.category}
                                </span>
                                <span className="text-[9px] text-slate-450 uppercase tracking-widest">{course.level}</span>
                              </div>
                            </td>

                            <td className="py-3 px-4 text-xs font-semibold text-slate-700 font-mono">
                              📁 {course.lessons?.length || 0} aulas
                            </td>

                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleToggleRelease(course.id)}
                                  className={`w-8 h-4 rounded-full p-0.5 transition-all duration-300 cursor-pointer ${
                                    course.isReleased !== false ? 'bg-emerald-500' : 'bg-rose-500'
                                  }`}
                                  id={`quick-toggle-release-btn-${course.id}`}
                                >
                                  <div className={`bg-white w-3 h-3 rounded-full shadow-xs transform transition-transform duration-350 ${course.isReleased !== false ? 'translate-x-4' : 'translate-x-0'}`} />
                                </button>
                                <span className="text-[10px] font-bold">
                                  {course.isReleased !== false ? 'Público' : 'Rascunho'}
                                </span>
                              </div>
                            </td>

                            <td className="py-3 px-4">
                              <input
                                type="date"
                                value={course.launchDate || ''}
                                onChange={(e) => handleLaunchDateChange(course.id, e.target.value)}
                                className="px-1.5 py-0.5 text-[10px] font-mono border rounded bg-white cursor-pointer"
                              />
                            </td>

                            <td className="py-3 px-5 text-right whitespace-nowrap">
                              <div className="inline-flex gap-1 justify-end">
                                <button
                                  onClick={() => onEditCourse(course)}
                                  className="p-1 text-slate-655 hover:text-black bg-slate-100 hover:bg-slate-200 rounded"
                                  title="Editar"
                                >
                                  <Edit className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={(e) => onDeleteCourse(course.id, e)}
                                  className="p-1 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded"
                                  title="Excluir"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Social Videos Control Hub Panel */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden" id="admin-videos-table-panel">
              <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="text-left">
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Video className="w-4 h-4 text-indigo-600" /> Moderação e Regulação de Vídeos das Redes
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Gerencie a visualização dos seus vídeos sociais de canais integrados. Marque-os como rascunhos para ocultar e altere as categorias dinamicamente.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={onAddVideo}
                    className="px-4 py-2 text-xs font-bold text-[#202020] bg-slate-100 border border-slate-300 hover:bg-slate-200 rounded-xl transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer"
                    id="admin-add-video-shortcut"
                  >
                    <Plus className="w-3.5 h-3.5" /> Adicionar Vídeo
                  </button>
                </div>
              </div>

              {/* Videos Table */}
              {videos.length === 0 ? (
                <div className="py-16 text-center">
                  <Video className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="text-xs font-semibold mt-2 text-slate-650">Nenhum vídeo social adicionado.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse" id="admin-videos-data-table">
                    <thead>
                      <tr className="border-b border-slate-150 text-[10px] font-bold uppercase text-slate-400 bg-slate-50/40">
                        <th className="py-3 px-5 text-left">Vídeo</th>
                        <th className="py-3 px-4 text-left">Plataforma</th>
                        <th className="py-3 px-4 text-left">Categoria Regulada</th>
                        <th className="py-3 px-4 text-left">Visibilidade</th>
                        <th className="py-3 px-5 text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {videos.map((video) => (
                        <tr 
                          key={video.id} 
                          className={`hover:bg-slate-50/50 transition-colors ${video.isReleased === false ? 'bg-indigo-50/40' : ''}`}
                          id={`row-video-${video.id}`}
                        >
                          <td className="py-3 px-5">
                            <div className="flex items-center gap-3">
                              <img 
                                src={video.thumbnailUrl || 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=120&auto=format&fit=crop&q=40'} 
                                className="w-12 h-8 object-cover rounded border" 
                                alt="" 
                                referrerPolicy="no-referrer"
                              />
                              <div className="text-left">
                                <span className="text-xs font-bold text-slate-900 block line-clamp-1">{video.title}</span>
                                <span className="text-[9px] text-slate-400 line-clamp-1">{video.videoUrl.substring(0, 32)}...</span>
                              </div>
                            </div>
                          </td>

                          <td className="py-3 px-4">
                            <span className="text-[10px] bg-slate-100 border border-slate-200 text-slate-650 font-bold px-2 py-0.5 rounded uppercase">
                              {video.platform}
                            </span>
                          </td>

                          <td className="py-3 px-4">
                            <select
                              value={video.category || categories[0] || 'Outros'}
                              onChange={(e) => handleVideoCategoryChange(video.id, e.target.value)}
                              className="px-2 py-1 text-[11px] bg-white border border-slate-200 rounded cursor-pointer max-w-[150px]"
                              title="Alterar categoria do vídeo social"
                            >
                              {categories.map((cat) => (
                                <option key={cat} value={cat}>{cat}</option>
                              ))}
                            </select>
                          </td>

                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              {/* Video Draft Status switch */}
                              <button
                                onClick={() => handleToggleVideoRelease(video.id)}
                                className={`w-8 h-4 rounded-full p-0.5 transition-all duration-300 cursor-pointer ${
                                  video.isReleased !== false ? 'bg-emerald-500' : 'bg-indigo-650'
                                }`}
                                id={`video-release-${video.id}`}
                              >
                                <div className={`bg-white w-3 h-3 rounded-full shadow-xs transform transition-transform duration-350 ${video.isReleased !== false ? 'translate-x-4' : 'translate-x-0'}`} />
                              </button>
                              
                              {video.isReleased !== false ? (
                                <span className="text-[10px] font-bold text-emerald-700">Público</span>
                              ) : (
                                <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-1 py-0.25 rounded">Rascunho</span>
                              )}
                            </div>
                          </td>

                          <td className="py-3 px-5 text-right whitespace-nowrap">
                            <div className="inline-flex gap-1 justify-end">
                              <button
                                onClick={() => onEditVideo(video)}
                                className="p-1 text-slate-655 hover:text-black bg-slate-100 hover:bg-slate-200 rounded"
                                title="Editar Vídeo"
                              >
                                <Edit className="w-3 h-3" />
                              </button>
                              <button
                                onClick={(e) => onDeleteVideo(video.id, e)}
                                className="p-1 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded"
                                title="Deletar Vídeo"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="categories-manager-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 md:grid-cols-12 gap-6"
          >
            {/* Left form to add tags */}
            <div className="md:col-span-4 bg-white border border-slate-200 p-5 rounded-2xl shadow-2xs space-y-4">
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                  <Plus className="w-3.5 h-3.5" /> Adicionar Categoria
                </h4>
                <p className="text-[11px] text-slate-500">
                  Crie nomenclaturas personalizadas para organizar seu catálogo e vídeos.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block mb-1 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Nome da Categoria</label>
                  <input
                    type="text"
                    placeholder="Ex: Inteligência Artificial"
                    value={newCatInput}
                    onChange={(e) => setNewCatInput(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-250 rounded-lg text-xs"
                    id="input-create-category-admin"
                  />
                </div>

                <button
                  onClick={handleAddCategory}
                  disabled={!newCatInput.trim()}
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-xs font-bold text-white rounded-lg flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
                  id="btn-admin-add-category-action"
                >
                  <Plus className="w-3.5 h-3.5" /> Adicionar ao Sistema
                </button>
              </div>
            </div>

            {/* Right category listings table with edit and delete */}
            <div className="md:col-span-8 bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden">
              <div className="p-4 border-b border-slate-100 bg-slate-55/30">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-widest">
                  Lista de Categorias Ativas ({categories.length})
                </h4>
              </div>

              <div className="divide-y divide-slate-100">
                {categories.map((cat, idx) => {
                  // Count courses and videos that contain this exact category as metadata
                  const associatedCoursesCount = courses.filter(c => c.category === cat).length;
                  const associatedVideosCount = videos.filter(v => v.category === cat).length;

                  return (
                    <div 
                      key={idx} 
                      className="p-4 flex items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors"
                      id={`category-row-admin-${idx}`}
                    >
                      <div className="flex-1 min-w-0">
                        {editingCatIndex === idx ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={editingCatValue}
                              onChange={(e) => setEditingCatValue(e.target.value)}
                              className="px-2 py-1 border border-slate-300 rounded font-semibold text-xs"
                              autoFocus
                            />
                            <button
                              onClick={() => handleRenameCategory(idx)}
                              className="p-1 px-2 text-[10px] font-bold text-white bg-emerald-600 rounded flex items-center gap-0.5"
                              title="Salvar alteração da categoria"
                            >
                              <Check className="w-3" /> Salvar
                            </button>
                            <button
                              onClick={() => setEditingCatIndex(null)}
                              className="p-1 text-slate-400 hover:text-slate-650 bg-slate-100 rounded"
                            >
                              <X className="w-3" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-800 font-sans px-2 py-0.5 bg-slate-100 border rounded-md">
                              {cat}
                            </span>
                            <span className="text-[10px] text-slate-400 font-medium">
                              ({associatedCoursesCount} {associatedCoursesCount === 1 ? 'curso' : 'cursos'}, {associatedVideosCount} {associatedVideosCount === 1 ? 'vídeo' : 'vídeos'})
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Editing / Deleting tools */}
                      <div className="flex items-center gap-1">
                        {editingCatIndex !== idx && (
                          <button
                            onClick={() => {
                              setEditingCatIndex(idx);
                              setEditingCatValue(cat);
                            }}
                            className="p-1.5 text-slate-500 hover:text-black bg-slate-50 hover:bg-slate-100 rounded border border-slate-200"
                            title="Trocar / Renomear"
                            id={`category-rename-btn-${idx}`}
                          >
                            <FileEdit className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteCategory(cat)}
                          className="p-1.5 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded border border-transparent"
                          title="Remover Categoria"
                          id={`category-delete-btn-${idx}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Useful tips advice */}
      <div className="p-4 bg-amber-50 border border-amber-250/70 rounded-xl flex items-start gap-3 text-left">
        <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-xs font-bold text-amber-850 uppercase tracking-widest">Procedimentos Operacionais recomendados</h4>
          <p className="text-[11px] text-slate-650 leading-relaxed max-w-4xl">
            Modificações e salvamentos de categorias atualizam a plataforma em tempo real. Se você renomear ("trocar") uma categoria no gerenciador, a plataforma mudará automaticamente todas as atribuições dos seus cursos e vídeos que dependiam dela para manter a sua base de dados consistente!
          </p>
        </div>
      </div>

      {/* Category Custom Confirm Delete Modal */}
      <AnimatePresence>
        {categoryToDelete && (
          <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100 text-left shrink-0"
              id="confirm-delete-category-modal"
            >
              <div className="p-6">
                <div className="flex items-start gap-3.5 pb-4 border-b border-slate-100">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100 shrink-0">
                    <AlertCircle className="w-5 h-5 text-amber-600" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Deletar Categoria</h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">Esta alteração afetará o catálogo ativo.</p>
                  </div>
                </div>

                <div className="mt-4 text-xs text-slate-650 leading-relaxed text-left space-y-2">
                  <p>Tem certeza que deseja excluir a categoria <strong className="text-slate-900">"{categoryToDelete}"</strong>?</p>
                  <p className="bg-amber-55 bg-amber-50/50 p-2.5 rounded-lg border border-amber-100 text-amber-900 text-[11px]">
                    ⚠️ Todos os cursos e vídeos associados a ela serão redirecionados automaticamente para a categoria <strong className="font-bold">"{categories.filter(c => c !== categoryToDelete)[0] || 'Geral'}"</strong>.
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setCategoryToDelete(null)}
                    className="px-4 py-2 text-xs font-semibold text-slate-605 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmDeleteCategory}
                    className="px-5 py-2 text-xs font-bold text-white bg-red-650 hover:bg-red-700 transition-all rounded-xl shadow-xs"
                  >
                    Excluir Categoria
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* General Alert / Error Modal */}
      <AnimatePresence>
        {errorMessage && (
          <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-sm bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100 text-left shrink-0"
              id="admin-alert-error-modal"
            >
              <div className="p-6 space-y-4">
                <div className="flex items-center gap-2.5 text-rose-600">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span className="text-xs font-bold uppercase tracking-wider">Atenção / Validação</span>
                </div>
                <p className="text-xs text-slate-650 leading-relaxed">{errorMessage}</p>
                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setErrorMessage(null)}
                    className="px-4 py-1.5 bg-black hover:bg-slate-800 text-white font-bold text-xs rounded-lg transition-all"
                  >
                    Entendido
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
