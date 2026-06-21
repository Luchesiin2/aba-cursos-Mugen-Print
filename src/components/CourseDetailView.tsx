import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  ArrowLeft, BookOpen, CheckCircle, Play, 
  ExternalLink, Sparkles, ChevronRight, HelpCircle, Eye
} from 'lucide-react';
import { Course, Lesson } from '../types';
import { getEmbedUrl } from '../utils/video';

interface CourseDetailViewProps {
  course: Course;
  onBack: () => void;
  completedLessons: string[]; // List of lesson IDs completed
  onToggleComplete: (lessonId: string) => void;
  isAdmin?: boolean;
}

export default function CourseDetailView({ 
  course, 
  onBack, 
  completedLessons, 
  onToggleComplete,
  isAdmin = false
}: CourseDetailViewProps) {
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(() => {
    if (!course.lessons || course.lessons.length === 0) return null;
    const firstAccessible = course.lessons.find(l => isAdmin || l.isReleased !== false);
    return firstAccessible || null;
  });

  // Calculate stats considering only released lessons for students
  const visibleLessons = course.lessons?.filter(l => isAdmin || l.isReleased !== false) || [];
  const totalLessons = visibleLessons.length;
  const completedCount = visibleLessons.filter(l => completedLessons.includes(l.id)).length;
  const progressPercentage = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  React.useEffect(() => {
    if (selectedLesson && selectedLesson.isReleased === false && !isAdmin) {
      const firstAccessible = course.lessons.find(l => l.isReleased !== false);
      setSelectedLesson(firstAccessible || null);
    }
  }, [isAdmin, course.lessons, selectedLesson]);

  const handleLessonSelect = (lesson: Lesson) => {
    setSelectedLesson(lesson);
  };

  const getEmbedInfo = (url?: string) => {
    if (!url) return { embedUrl: null, platform: 'other' as const };
    return getEmbedUrl(url);
  };

  return (
    <div className="space-y-6 text-left" id="course-detail-view-container">
      {/* Back button and Meta summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          onClick={onBack}
          className="w-fit py-2.5 px-4 text-xs font-bold text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer"
          id="course-detail-back-btn"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Voltar para Cursos
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-slate-400">Progresso do Curso:</span>
          <div className="w-36 h-2 bg-slate-200 rounded-full overflow-hidden relative">
            <div 
              style={{ width: `${progressPercentage}%` }} 
              className="h-full bg-slate-900 transition-all duration-500" 
            />
          </div>
          <span className="text-xs font-bold text-slate-900 font-mono">{progressPercentage}%</span>
          <span className="text-[10px] text-slate-400">({completedCount}/{totalLessons})</span>
        </div>
      </div>

      {/* Main Grid: Details or Player & Syllabus Index */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left/Middle Column (Active Lecture & Player & Notes) */}
        <div className="lg:col-span-2 space-y-6">
          {selectedLesson ? (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-slate-220/85 rounded-2xl overflow-hidden shadow-xs"
              id={`active-lesson-${selectedLesson.id}`}
            >
              {/* Embed Screen Player Area */}
              {selectedLesson.videoUrl ? (
                <div className="aspect-video w-full bg-black relative overflow-hidden group">
                  {getEmbedInfo(selectedLesson.videoUrl).embedUrl ? (
                    <iframe
                      src={getEmbedInfo(selectedLesson.videoUrl).embedUrl || ''}
                      title={selectedLesson.title}
                      className="absolute inset-0 w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      referrerPolicy="no-referrer"
                      id="lesson-active-iframe"
                    />
                  ) : (
                    // Plain HTML5 video fallback
                    <video 
                      src={selectedLesson.videoUrl} 
                      controls 
                      className="w-full h-full object-contain"
                    />
                  )}
                </div>
              ) : (
                // Text-only classroom cover header
                <div className="aspect-video w-full bg-slate-900 flex flex-col items-center justify-center p-6 text-center text-white">
                  <BookOpen className="w-12 h-12 text-slate-400 mb-2 stroke-1" />
                  <p className="text-sm font-semibold tracking-wide uppercase text-slate-350">Material de Leitura</p>
                  <p className="text-xs font-medium text-slate-400 max-w-sm mt-1.5">
                    Esta aula é composta exclusivamente de material teórico focado em estudos práticos. Leia abaixo.
                  </p>
                </div>
              )}

              {/* Lesson Metadata, status checklist, description */}
              <div className="p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-slate-800 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md uppercase tracking-wider">
                      AULA EM EXIBIÇÃO
                    </span>
                    <h2 className="text-lg font-bold text-slate-950 mt-1.5" id="lesson-active-title">
                      {selectedLesson.title}
                    </h2>
                    {selectedLesson.duration && (
                      <span className="text-xs font-mono text-slate-400 mt-1 inline-block">⏱️ Tempo de estudo: {selectedLesson.duration}</span>
                    )}
                  </div>

                  <button
                    onClick={() => onToggleComplete(selectedLesson.id)}
                    className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all flex items-center gap-1.5 cursor-pointer shadow-3xs ${
                      completedLessons.includes(selectedLesson.id)
                        ? 'border-slate-200 bg-slate-100 text-slate-900 font-bold'
                        : 'border-slate-300 bg-black text-white hover:bg-slate-800'
                    }`}
                    id={`complete-toggle-btn-${selectedLesson.id}`}
                  >
                    <CheckCircle className={`w-4 h-4 ${completedLessons.includes(selectedLesson.id) ? 'fill-slate-900 text-white' : ''}`} />
                    {completedLessons.includes(selectedLesson.id) ? 'Aula Concluída!' : 'Marcar como Concluída'}
                  </button>
                </div>

                {/* Lesson text content / summary description if added */}
                <div className="space-y-2 text-left">
                  <h4 className="text-xs font-bold tracking-wider text-slate-400 uppercase">Resumo ou Instruções da Aula</h4>
                  <p className="text-sm text-slate-600 leading-relaxed max-w-3xl whitespace-pre-line">
                    {selectedLesson.description || 'Nenhum material adicional foi inserido para esta aula. Aproveite para assistir ao vídeo e aplicar os conhecimentos no seu dia a dia profissional.'}
                  </p>
                </div>

                {selectedLesson.videoUrl && (
                  <div className="pt-3 flex items-center justify-start gap-2">
                    <a
                      href={selectedLesson.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-bold text-slate-500 hover:text-black flex items-center gap-1 transition-colors"
                      id="view-original-lesson-video"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Assistir diretamente no Player Externo
                    </a>
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center flex flex-col items-center justify-center p-8">
              <HelpCircle className="w-12 h-12 text-slate-350 mb-3 stroke-1" />
              <h3 className="text-base font-semibold text-slate-800">Sem aulas ainda</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                Este curso foi criado, mas ainda não possui aulas cadastradas. Clique em "Editar Curso" para adicionar aulas e módulos à grade curricular!
              </p>
            </div>
          )}
        </div>

        {/* Right Column: Syllabus Index Listing */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 h-fit space-y-4 shadow-xs" id="syllabus-index">
          <div className="border-b border-slate-150 pb-3.5 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Planos & Aulas</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Navegue pelas aulas do curso</p>
            </div>
            <span className="text-xs font-mono font-bold bg-slate-100 border border-slate-200 text-slate-800 px-2 py-0.5 rounded-full">
              {totalLessons} {totalLessons === 1 ? 'Aula' : 'Aulas'}
            </span>
          </div>

          <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1" id="syllabus-lessons-list">
            {visibleLessons && visibleLessons.length > 0 ? (
              visibleLessons.map((les, idx) => {
                const isActive = selectedLesson?.id === les.id;
                const isCompleted = completedLessons.includes(les.id);
                const isLocked = les.isReleased === false;
                const canAccess = isAdmin || !isLocked;
                
                return (
                  <button
                    key={les.id}
                    disabled={!canAccess}
                    onClick={() => canAccess && handleLessonSelect(les)}
                    className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between gap-3 group ${
                      !canAccess
                        ? 'border-slate-100 bg-slate-50/50 text-slate-400 cursor-not-allowed opacity-60'
                        : isActive 
                        ? 'border-black bg-slate-50 text-slate-950 font-bold cursor-pointer'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer'
                    }`}
                    id={`syllabus-item-btn-${les.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 shrink-0 rounded-full flex items-center justify-center text-[10px] font-bold font-mono ${
                        isLocked
                          ? 'bg-slate-200 text-slate-500'
                          : isActive
                          ? 'bg-black text-white shadow-2xs'
                          : isCompleted
                          ? 'bg-slate-100 text-slate-800 border border-slate-200'
                          : 'bg-slate-150/50 text-slate-500'
                      }`}>
                        {isLocked ? '🔒' : idx + 1}
                      </div>

                      <div>
                        <p className={`text-xs font-semibold leading-tight line-clamp-1 ${
                          !canAccess ? 'text-slate-400' : isActive ? 'text-black font-bold' : 'text-slate-800'
                        }`}>
                          {les.title}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          {les.duration && (
                            <span className="text-[10px] text-slate-400 font-mono">⏱️ {les.duration}</span>
                          )}
                          {les.videoUrl ? (
                            <span className="text-[9px] bg-slate-100 text-slate-700 px-1 rounded-sm font-mono uppercase">VÍDEO</span>
                          ) : (
                            <span className="text-[9px] bg-slate-100 text-slate-450 px-1 rounded-sm font-mono uppercase">LEITURA</span>
                          )}
                          {isLocked && (
                            <span className="text-[9px] bg-amber-50 text-amber-700 border border-amber-100 px-1.5 py-0.25 rounded font-sans font-bold">Rascunho</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-1">
                      {isCompleted && !isLocked && (
                        <CheckCircle className="w-4 h-4 text-emerald-500 fill-emerald-100 shrink-0" />
                      )}
                      {!isLocked && (
                        <ChevronRight className={`w-3.5 h-3.5 text-slate-350 transition-transform ${
                          isActive ? 'text-black transform translate-x-0.5' : 'group-hover:translate-x-0.5'
                        }`} />
                      )}
                    </div>
                  </button>
                );
              })
            ) : (
              <p className="text-center py-6 text-xs text-slate-400" id="syllabus-empty-notes">Nenhuma aula disponível neste curso.</p>
            )}
          </div>

          {/* Quick info tip of standard dashboard */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 flex items-start gap-2.5 text-left text-[11px] text-slate-500 leading-relaxed">
            <span className="text-xs shrink-0 mt-0.5">ℹ️</span>
            <p className="leading-normal">
              Seu progresso da grade é persistido localmente de forma segura. Continue navegando para concluir as lições propostas!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
