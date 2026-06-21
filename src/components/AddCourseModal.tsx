import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { X, Plus, Trash2, BookOpen, AlertCircle, Sparkles } from 'lucide-react';
import { Course, Lesson } from '../types';

interface AddCourseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (course: Course) => void;
  editingCourse?: Course | null;
  categories: string[];
}

const PRESET_COVERS = [
  'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=60', // tech
  'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&auto=format&fit=crop&q=60', // code/circuit
  'https://images.unsplash.com/photo-1512486130939-2c4f79935e4f?w=800&auto=format&fit=crop&q=60', // creative
  'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=60', // books/study
  'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=60', // analytics
];

export default function AddCourseModal({ isOpen, onClose, onSave, editingCourse, categories }: AddCourseModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(categories[0] || 'Outros');
  const [level, setLevel] = useState<'Iniciante' | 'Intermediário' | 'Avançado'>('Iniciante');
  const [coverUrl, setCoverUrl] = useState('');
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [isReleased, setIsReleased] = useState(true);
  const [launchDate, setLaunchDate] = useState('');
  
  // Lesson form state helper
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonVideoUrl, setLessonVideoUrl] = useState('');
  const [lessonDesc, setLessonDesc] = useState('');
  const [lessonDuration, setLessonDuration] = useState('');
  const [lessonError, setLessonError] = useState('');
  const [lessonIsReleased, setLessonIsReleased] = useState(true);

  useEffect(() => {
    if (editingCourse) {
      setTitle(editingCourse.title);
      setDescription(editingCourse.description);
      setCategory(editingCourse.category || (categories[0] || 'Outros'));
      setLevel(editingCourse.level);
      setCoverUrl(editingCourse.coverUrl);
      setLessons(editingCourse.lessons || []);
      setIsReleased(editingCourse.isReleased !== false);
      setLaunchDate(editingCourse.launchDate || '');
    } else {
      // Set a random preset cover initially
      const randomPreset = PRESET_COVERS[Math.floor(Math.random() * PRESET_COVERS.length)];
      setTitle('');
      setDescription('');
      setCategory(categories[0] || 'Outros');
      setLevel('Iniciante');
      setCoverUrl(randomPreset);
      setLessons([]);
      setIsReleased(true);
      setLaunchDate('');
    }
    setLessonTitle('');
    setLessonVideoUrl('');
    setLessonDesc('');
    setLessonDuration('');
    setLessonError('');
    setLessonIsReleased(true);
  }, [editingCourse, isOpen, categories]);

  if (!isOpen) return null;

  const handleAddLesson = () => {
    if (!lessonTitle.trim()) {
      setLessonError('O título da aula é obrigatório!');
      return;
    }
    
    const newLesson: Lesson = {
      id: crypto.randomUUID(),
      title: lessonTitle.trim(),
      description: lessonDesc.trim() || undefined,
      videoUrl: lessonVideoUrl.trim() || undefined,
      duration: lessonDuration.trim() || undefined,
      isReleased: lessonIsReleased,
    };

    setLessons([...lessons, newLesson]);
    setLessonTitle('');
    setLessonVideoUrl('');
    setLessonDesc('');
    setLessonDuration('');
    setLessonIsReleased(true);
    setLessonError('');
  };

  const handleRemoveLesson = (id: string) => {
    setLessons(lessons.filter(item => item.id !== id));
  };

  const handleSaveCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    const courseData: Course = {
      id: editingCourse?.id || crypto.randomUUID(),
      title: title.trim(),
      description: description.trim(),
      category,
      level,
      coverUrl: coverUrl.trim() || PRESET_COVERS[0],
      createdAt: editingCourse?.createdAt || new Date().toISOString(),
      lessons: lessons,
      isReleased,
      launchDate: launchDate ? launchDate : undefined
    };

    onSave(courseData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        id="add-course-container"
        className="relative w-full max-w-4xl bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-black" id="book-open-icon" />
            <h2 className="text-lg font-bold text-slate-900" id="modal-title">
              {editingCourse ? 'Editar Curso' : 'Criar Novo Curso'}
            </h2>
          </div>
          <button 
            onClick={onClose}
            className="p-2 transition-colors rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
            aria-label="Fechar modal"
            id="close-modal-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Form Scroll Container */}
        <form onSubmit={handleSaveCourse} className="flex-1 overflow-y-auto p-6 space-y-8" id="add-course-form">
          {/* Section 1: Informações Básicas */}
          <div className="space-y-4 text-left">
            <h3 className="text-xs font-bold tracking-wider uppercase text-slate-400 border-b border-slate-100 pb-1.5">
              1. Informações do Curso
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block mb-1.5 text-xs font-bold text-slate-700 uppercase tracking-wider" id="label-title">Título do Curso</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Introdução ao CSS Avançado"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-black/5 focus:border-black text-sm"
                  id="input-title"
                />
              </div>

              <div>
                <label className="block mb-1.5 text-xs font-bold text-slate-700 uppercase tracking-wider" id="label-category">Categoria</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-black/5 focus:border-black text-sm bg-white cursor-pointer"
                  id="select-category"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block mb-1.5 text-xs font-bold text-slate-700 uppercase tracking-wider" id="label-desc">Descrição do Curso</label>
              <textarea
                required
                rows={3}
                placeholder="Uma breve introdução sobre o que os estudantes vão aprender neste curso..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-black/5 focus:border-black text-sm resize-none"
                id="textarea-desc"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block mb-1.5 text-xs font-bold text-slate-700 uppercase tracking-wider" id="label-cover">URL da Imagem de Capa</label>
                <input
                  type="url"
                  placeholder="https://exemplo.com/imagem.jpg"
                  value={coverUrl}
                  onChange={(e) => setCoverUrl(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-black/5 focus:border-black text-sm"
                  id="input-cover"
                />
                
                {/* Visual Cover Presets selector */}
                <div className="mt-2.5 flex items-center gap-2">
                  <span className="text-[11px] text-slate-400 font-mono">Sugestões:</span>
                  <div className="flex gap-1.5">
                    {PRESET_COVERS.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setCoverUrl(preset)}
                        className={`w-6 h-6 rounded-md overflow-hidden border-2 transition-all cursor-pointer ${coverUrl === preset ? 'border-black scale-110' : 'border-transparent'}`}
                        id={`preset-btn-${idx}`}
                      >
                        <img src={preset} alt={`Preset ${idx + 1}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block mb-1.5 text-xs font-bold text-slate-700 uppercase tracking-wider" id="label-level">Nível de Dificuldade</label>
                <div className="grid grid-cols-3 gap-2" id="level-selection">
                  {(['Iniciante', 'Intermediário', 'Avançado'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setLevel(lvl)}
                      className={`py-2 text-xs font-medium rounded-lg border transition-all cursor-pointer ${
                        level === lvl
                          ? 'border-black bg-black text-white font-bold'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                      id={`level-btn-${lvl.toLowerCase()}`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Controle de Acesso e Lançamento (Admin) */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl grid grid-cols-1 md:grid-cols-2 gap-4 mt-4" id="admin-course-scheduling-block">
              <div>
                <label className="block mb-1.5 text-xs font-bold text-slate-700 uppercase tracking-wider" id="label-course-release">
                  Status de Acesso do Curso
                </label>
                <div className="flex items-start gap-2.5 pt-1">
                  <input
                    type="checkbox"
                    id="checkbox-course-released"
                    checked={isReleased}
                    onChange={(e) => setIsReleased(e.target.checked)}
                    className="w-4 h-4 text-black border-slate-300 rounded focus:ring-black cursor-pointer mt-0.5"
                  />
                  <label htmlFor="checkbox-course-released" className="text-xs font-bold text-slate-705 select-none cursor-pointer flex flex-col gap-0.5">
                    <span>Liberar Curso para Alunos imediatamente?</span>
                    <span className="text-[11px] text-slate-400 font-medium">
                      {isReleased ? "✓ Visível e acessível no catálogo dos alunos" : "🔒 Rascunho privado (Apenas visível para você na aba Admin e com tag Rascunho)"}
                    </span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block mb-1.5 text-xs font-bold text-slate-700 uppercase tracking-wider" id="label-course-launch-date">
                  Agendar Data de Lançamento (Opcional)
                </label>
                <input
                  type="date"
                  value={launchDate}
                  onChange={(e) => setLaunchDate(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-black/5 focus:border-black text-sm bg-white cursor-pointer"
                  id="input-course-launch-date"
                />
                <p className="text-[11px] text-slate-400 mt-1 leading-normal">
                  Selecione uma data para o lançamento. Se agendado para o futuro, no catálogo de estudantes o curso aparecerá como "Disponível em: DD/MM/AAAA".
                </p>
              </div>
            </div>
          </div>

          {/* Section 2: Adicionar Aulas / Conteúdo */}
          <div className="space-y-4 text-left">
            <h3 className="text-xs font-bold tracking-wider uppercase text-slate-400 border-b border-slate-100 pb-1.5">
              2. Grade de Aulas ({lessons.length} aulas)
            </h3>

            {/* List of current lessons */}
            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1" id="lessons-list">
              {lessons.length === 0 ? (
                <div className="py-8 text-center bg-slate-50/55 rounded-xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400">
                  <BookOpen className="w-8 h-8 mb-1.5 opacity-60 text-slate-400" />
                  <p className="text-xs font-semibold text-slate-700">Nenhuma aula adicionada a este curso ainda.</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Use o painel abaixo para criar o plano de aula.</p>
                </div>
              ) : (
                lessons.map((les, index) => (
                  <div 
                    key={les.id} 
                    className="flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100/80 rounded-xl border border-slate-100 transition-all shadow-2xs group"
                    id={`lesson-item-${les.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-6 h-6 text-xs font-bold text-slate-800 bg-slate-100 border border-slate-200 rounded-full font-mono">
                        {index + 1}
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-semibold text-slate-800 line-clamp-1">{les.title}</p>
                        {les.videoUrl ? (
                          <span className="text-[10px] bg-slate-100 text-slate-800 border border-slate-200 px-1.5 py-0.25 rounded-md font-mono mt-0.5 inline-block">
                            Vídeo: {les.videoUrl.substring(0, 30)}...
                          </span>
                        ) : (
                          <span className="text-[10px] bg-slate-100 text-slate-500 border border-slate-200 px-1.5 py-0.25 rounded-md font-mono mt-0.5 inline-block">
                            Leitura
                          </span>
                        )}
                        {les.duration && (
                          <span className="text-[10px] text-slate-400 ml-2 font-mono">⏱️ {les.duration}</span>
                        )}
                        {les.isReleased !== false ? (
                          <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.25 rounded-md mt-0.5 ml-2 font-sans font-semibold inline-block">
                            Liberada
                          </span>
                        ) : (
                          <span className="text-[10px] bg-rose-50 text-rose-700 border border-rose-200 px-1.5 py-0.25 rounded-md mt-0.5 ml-2 font-sans font-bold inline-block">
                            🔒 Rascunho
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveLesson(les.id)}
                      className="p-1.5 text-slate-400 transition-colors rounded-lg hover:text-red-600 hover:bg-red-50 cursor-pointer"
                      id={`remove-lesson-${les.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Quick Add Lesson Panel */}
            <div className="p-4 bg-slate-50/70 border border-slate-200/60 rounded-xl space-y-3" id="lesson-adder-panel">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5 uppercase tracking-wider">
                  Adicionar Nova Aula
                </span>
                {lessonError && (
                  <span className="text-xs text-red-500 font-medium flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {lessonError}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="col-span-1 md:col-span-2">
                  <input
                    type="text"
                    placeholder="Título da Aula (ex: O que é Flexbox?)"
                    value={lessonTitle}
                    onChange={(e) => {
                      setLessonTitle(e.target.value);
                      if (lessonError) setLessonError('');
                    }}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-black focus:border-black"
                    id="input-lesson-title"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="Duração (ex: 15 min)"
                    value={lessonDuration}
                    onChange={(e) => setLessonDuration(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-black focus:border-black"
                    id="input-lesson-duration"
                  />
                </div>
              </div>

              <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-2 mt-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Origem do Vídeo da Aula</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 mb-0.5">🔗 Opção A: Link do Vídeo</label>
                    <input
                      type="text"
                      placeholder="Youtube, Vimeo ou vídeo externo"
                      value={lessonVideoUrl.startsWith('data:') ? '' : lessonVideoUrl}
                      onChange={(e) => setLessonVideoUrl(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-[11px] bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-black"
                      id="input-lesson-url"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 mb-0.5">💻 Opção B: Enviar de Arquivo (.mp4, .webm)</label>
                    <input
                      type="file"
                      accept="video/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            if (typeof reader.result === 'string') {
                              setLessonVideoUrl(reader.result);
                              console.log("Vídeo de aula carregado!");
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="w-full text-xs text-slate-500 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[9.5px] file:font-semibold file:bg-slate-200 file:text-slate-800 hover:file:bg-slate-300 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={handleAddLesson}
                  className="py-1.5 px-5 text-xs font-bold text-slate-800 bg-white hover:bg-slate-100 rounded-lg border border-slate-300 transition-all flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
                  id="add-lesson-btn"
                >
                  <Plus className="w-3.5 h-3.5" /> Incluir Aula
                </button>
              </div>

              <div>
                <input
                  type="text"
                  placeholder="Pequeno resumo ou descrição textual da aula (opcional)"
                  value={lessonDesc}
                  onChange={(e) => setLessonDesc(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-black focus:border-black"
                  id="input-lesson-desc"
                />
              </div>

              <div className="flex items-center gap-2 py-1">
                <input
                  type="checkbox"
                  id="input-lesson-released"
                  checked={lessonIsReleased}
                  onChange={(e) => setLessonIsReleased(e.target.checked)}
                  className="w-3.5 h-3.5 text-black border-slate-300 rounded focus:ring-black cursor-pointer"
                />
                <label htmlFor="input-lesson-released" className="text-xs font-semibold text-slate-700 cursor-pointer select-none flex items-center gap-1.5">
                  <span>Liberar aula para alunos imediatamente?</span>
                  {lessonIsReleased ? (
                    <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">Sim</span>
                  ) : (
                    <span className="text-[9px] bg-rose-100 text-rose-800 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">🔒 Rascunho</span>
                  )}
                </label>
              </div>
            </div>
          </div>

          {/* Footer Action buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 bg-white sticky bottom-0 z-10">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 text-sm font-medium text-slate-500 transition-colors bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:text-slate-705 cursor-pointer"
              id="cancel-save-course"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!title.trim() || !description.trim()}
              className="px-6 py-2.5 text-sm font-bold text-white bg-black hover:bg-slate-800 active:bg-slate-900 disabled:opacity-40 transition-colors rounded-xl flex items-center gap-1.5 shadow-sm cursor-pointer"
              id="save-course-submit"
            >
              {editingCourse ? 'Salvar Alterações' : 'Criar Curso'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
