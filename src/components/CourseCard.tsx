import React from 'react';
import { motion } from 'motion/react';
import { BookOpen, Edit2, Trash2, Milestone, GraduationCap, Heart } from 'lucide-react';
import { Course } from '../types';

interface CourseCardProps {
  course: Course;
  onView: (course: Course) => void;
  onEdit: (course: Course, e: React.MouseEvent) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
  isAdmin?: boolean;
  completedLessons?: string[];
  isFavorite?: boolean;
  onToggleFavorite?: (courseId: string, e: React.MouseEvent) => void;
}

const LEVEL_COLORS = {
  Iniciante: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  Intermediário: 'bg-amber-50 text-amber-700 border-amber-100',
  Avançado: 'bg-rose-50 text-rose-700 border-rose-100'
};

export default function CourseCard({ course, onView, onEdit, onDelete, isAdmin = false, completedLessons = [], isFavorite = false, onToggleFavorite }: CourseCardProps) {
  const courseLessons = course.lessons || [];
  const visibleLessons = isAdmin
    ? courseLessons
    : courseLessons.filter(l => l.isReleased !== false);

  const lessonCount = visibleLessons.length;

  const completedCount = visibleLessons.filter(l => completedLessons.includes(l.id)).length;
  const percentage = lessonCount > 0 ? Math.round((completedCount / lessonCount) * 100) : 0;

  const getLaunchInfo = () => {
    if (!course.launchDate) return null;
    const launchObj = new Date(course.launchDate + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffTime = launchObj.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return {
      dateStr: launchObj.toLocaleDateString('pt-BR'),
      isFuture: diffDays > 0,
      daysLeft: diffDays
    };
  };

  const launchInfo = getLaunchInfo();

  return (
    <motion.div
      whileHover={{ y: -4, boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05)' }}
      transition={{ duration: 0.2 }}
      className={`group relative bg-white border ${course.isReleased === false ? 'border-amber-200/80 bg-amber-50/5' : 'border-slate-250/70'} rounded-2xl overflow-hidden shadow-xs flex flex-col h-full hover:border-slate-400 transition-all`}
      id={`course-card-${course.id}`}
    >
      {/* Cover Image & Quick Level Tag */}
      <div className="relative h-44 w-full overflow-hidden bg-slate-100">
        <img
          src={course.coverUrl}
          referrerPolicy="no-referrer"
          alt={course.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-103"
        />
        
        {/* Category Overlay Pill */}
        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs text-[10px] font-bold tracking-wide uppercase text-slate-800 px-3 py-1 rounded-full border border-slate-200/80 shadow-2xs">
          {course.category}
        </div>

        {/* Status Badges Overlay */}
        <div className="absolute bottom-3 left-3 flex flex-wrap gap-1">
          {course.isReleased === false && (
            <span className="bg-rose-600 px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider text-white shadow-2xs flex items-center gap-1 border border-rose-500">
              🔒 Rascunho
            </span>
          )}
          {launchInfo?.isFuture && (
            <span className="bg-sky-600 px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider text-white shadow-2xs flex items-center gap-1 border border-sky-505">
              📅 {launchInfo.daysLeft === 1 ? 'Amanhã' : `Lança em ${launchInfo.daysLeft}d`}
            </span>
          )}
          {launchInfo && !launchInfo.isFuture && (
            <span className="bg-emerald-600 px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider text-white shadow-2xs flex items-center gap-1 border border-emerald-500">
              Lançado
            </span>
          )}
        </div>

        {/* Floating Quick Action Overlays for Creator */}
        {isAdmin && (
          <div className="absolute top-3 right-3 flex items-center gap-1 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <button
              onClick={(e) => onEdit(course, e)}
              className="p-1.5 bg-white text-slate-700 rounded-lg hover:text-black hover:bg-slate-50 shadow-2xs border border-slate-200 transition-colors cursor-pointer"
              title="Editar Curso"
              id={`course-card-edit-btn-${course.id}`}
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={(e) => onDelete(course.id, e)}
              className="p-1.5 bg-white text-slate-500 rounded-lg hover:text-red-600 hover:bg-red-50 shadow-2xs border border-slate-200 transition-colors cursor-pointer"
              title="Excluir Curso"
              id={`course-card-delete-btn-${course.id}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Card Info Details */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div className="text-left">
          {/* Difficulty and Lessons metrics */}
          <div className="flex items-center gap-2 mb-2.5">
            <span className={`text-[10px] font-bold border px-2 py-0.5 rounded-full ${LEVEL_COLORS[course.level] || LEVEL_COLORS.Iniciante}`}>
              {course.level}
            </span>
            <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
              <BookOpen className="w-3 h-3 text-slate-400" />
              {lessonCount === 1 ? '1 aula' : `${lessonCount} aulas`}
            </span>
          </div>

          <h3 className="text-base font-bold text-slate-900 group-hover:text-black transition-colors line-clamp-1 mb-1.5" id={`course-card-title-${course.id}`}>
            {course.title}
          </h3>
          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed" id={`course-card-desc-${course.id}`}>
            {course.description}
          </p>

          {/* Elegant Progress Bar Component */}
          {lessonCount > 0 && (
            <div className="mt-4 pt-1.5 space-y-1.5 select-none" id={`course-card-progress-${course.id}`}>
              <div className="flex justify-between items-center text-[10px]">
                <span className="font-semibold text-slate-400">Progresso de Aulas</span>
                <span className={`font-mono font-extrabold ${percentage === 100 ? 'text-emerald-600' : 'text-indigo-600'}`}>{percentage}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden border border-slate-200/40">
                <div 
                  className={`h-full transition-all duration-700 ease-out rounded-full ${percentage === 100 ? 'bg-emerald-500' : 'bg-indigo-600'}`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
              {percentage === 100 && (
                <p className="text-[9px] text-emerald-600 font-bold flex items-center gap-1 mt-0.5">
                  <GraduationCap className="w-3.5 h-3.5 animate-bounce shrink-0" /> Concluído! Parabéns!
                </p>
              )}
            </div>
          )}
        </div>

        {/* Card Footer Play buttons */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite?.(course.id, e);
              }}
              className={`p-1.5 rounded-lg border transition-all cursor-pointer flex items-center justify-center ${
                isFavorite 
                  ? 'bg-rose-50 border-rose-150 text-rose-600 hover:bg-rose-100 shadow-3xs' 
                  : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-100 hover:bg-rose-50/50'
              }`}
              title={isFavorite ? "Remover dos Favoritos" : "Salvar em Favoritos"}
              id={`course-card-fav-btn-${course.id}`}
            >
              <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
            <span className="text-[10px] font-mono text-slate-400">
              Criado: {new Date(course.createdAt).toLocaleDateString('pt-BR')}
            </span>
          </div>
          <button
            onClick={() => onView(course)}
            className="text-xs font-bold text-slate-800 hover:text-black transition-colors flex items-center gap-1 cursor-pointer group"
            id={`course-card-view-btn-${course.id}`}
          >
            <span>Ver Aulas</span>
            <span className="transform translate-x-0 group-hover:translate-x-0.5 transition-transform" id="arrow-symbol">→</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
