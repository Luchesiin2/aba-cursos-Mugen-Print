import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  HelpCircle, Search, MessageSquare, Plus, Clock, CheckCircle2, 
  User, ChevronDown, ChevronUp, Image as ImageIcon, Send, Sparkles, 
  Trash2, ShieldCheck, Filter, AlertCircle, BookmarkCheck, Check
} from 'lucide-react';
import { ForumQuestion, ForumAnswer } from '../types';

interface HelpForumProps {
  categories: string[];
  isAdmin: boolean;
  questions: ForumQuestion[];
  onSaveQuestions: (updated: ForumQuestion[]) => void;
  currentUserEmail?: string;
}

const FORUM_IMAGE_PRESETS = [
  { name: 'Erro de Código', url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=60' },
  { name: 'Layout Bugado', url: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&auto=format&fit=crop&q=60' },
  { name: 'Rede/API Offline', url: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&auto=format&fit=crop&q=60' },
  { name: 'Inspiração de Design', url: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&auto=format&fit=crop&q=60' }
];

export default function HelpForum({
  categories,
  isAdmin,
  questions,
  onSaveQuestions,
  currentUserEmail = 'estudante@eduflow.com'
}: HelpForumProps) {
  // Navigation & Search States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'resolved'>('all');
  
  // New Question States
  const [isAskingOpen, setIsAskingOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState(categories[0] || 'Outros');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newAuthorName, setNewAuthorName] = useState('Julio Luchesi');
  const [newAuthorRole, setNewAuthorRole] = useState<'student' | 'teacher'>(isAdmin ? 'teacher' : 'student');
  const [formError, setFormError] = useState('');

  // Deletion confirm states
  const [questionToDelete, setQuestionToDelete] = useState<string | null>(null);
  const [answerToDelete, setAnswerToDelete] = useState<{ questionId: string, answerId: string } | null>(null);

  // Expanded Question detail state
  const [expandedQuestionId, setExpandedQuestionId] = useState<string | null>(null);

  // Answer states
  const [answerContent, setAnswerContent] = useState<Record<string, string>>({});
  const [answerImageUrl, setAnswerImageUrl] = useState<Record<string, string>>({});
  const [answerAuthorName, setAnswerAuthorName] = useState('Julio Luchesi');

  const triggerToast = (msg: string) => {
    // For visual confirmation
    console.log(msg);
  };

  const handleAskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) {
      setFormError('Por favor, preencha o título e a descrição da sua dúvida.');
      return;
    }

    const question: ForumQuestion = {
      id: crypto.randomUUID(),
      title: newTitle.trim(),
      content: newContent.trim(),
      category: newCategory,
      createdAt: new Date().toISOString(),
      authorName: newAuthorName.trim() || 'Estudante Anônimo',
      authorRole: isAdmin ? 'teacher' : 'student',
      imageUrl: newImageUrl.trim() || undefined,
      answers: [],
      isResolved: false
    };

    onSaveQuestions([question, ...questions]);
    
    // Clear state
    setNewTitle('');
    setNewContent('');
    setNewImageUrl('');
    setFormError('');
    setIsAskingOpen(false);
    setExpandedQuestionId(question.id); // Expand the newly created question immediately!
  };

  const handleSubmitAnswer = (questionId: string) => {
    const text = answerContent[questionId] || '';
    if (!text.trim()) return;

    const imgUrl = answerImageUrl[questionId] || '';

    const newAnswer: ForumAnswer = {
      id: crypto.randomUUID(),
      authorName: isAdmin ? 'Professor (Admin)' : (answerAuthorName.trim() || 'Colega de Classe'),
      authorRole: isAdmin ? 'teacher' : 'student',
      content: text.trim(),
      createdAt: new Date().toISOString(),
      imageUrl: imgUrl.trim() || undefined,
      isAccepted: false
    };

    const updated = questions.map(q => {
      if (q.id === questionId) {
        return {
          ...q,
          answers: [...(q.answers || []), newAnswer]
        };
      }
      return q;
    });

    onSaveQuestions(updated);
    
    // reset this question's answer form states
    setAnswerContent(prev => ({ ...prev, [questionId]: '' }));
    setAnswerImageUrl(prev => ({ ...prev, [questionId]: '' }));
  };

  const handleToggleAcceptAnswer = (questionId: string, answerId: string) => {
    const updated = questions.map(q => {
      if (q.id === questionId) {
        const answersUpdated = q.answers.map(ans => {
          if (ans.id === answerId) {
            // Toggle solution status
            return { ...ans, isAccepted: !ans.isAccepted };
          }
          // Reset other answers to false if we want a single accepted solution
          return { ...ans, isAccepted: false };
        });
        
        // Auto resolve question if any answer is accepted
        const hasAccepted = answersUpdated.some(ans => ans.isAccepted);
        return {
          ...q,
          answers: answersUpdated,
          isResolved: hasAccepted
        };
      }
      return q;
    });
    onSaveQuestions(updated);
  };

  const handleDeleteQuestion = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setQuestionToDelete(id);
  };

  const handleConfirmDeleteQuestion = () => {
    if (!questionToDelete) return;
    const id = questionToDelete;
    onSaveQuestions(questions.filter(q => q.id !== id));
    if (expandedQuestionId === id) setExpandedQuestionId(null);
    setQuestionToDelete(null);
  };

  const handleDeleteAnswer = (questionId: string, answerId: string) => {
    setAnswerToDelete({ questionId, answerId });
  };

  const handleConfirmDeleteAnswer = () => {
    if (!answerToDelete) return;
    const { questionId, answerId } = answerToDelete;
    const updated = questions.map(q => {
      if (q.id === questionId) {
        const filtered = q.answers.filter(ans => ans.id !== answerId);
        const hasAccepted = filtered.some(ans => ans.isAccepted);
        return {
          ...q,
          answers: filtered,
          isResolved: hasAccepted
        };
      }
      return q;
    });
    onSaveQuestions(updated);
    setAnswerToDelete(null);
  };

  const handleToggleResolveQuestion = (questionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = questions.map(q => {
      if (q.id === questionId) {
        return { ...q, isResolved: !q.isResolved };
      }
      return q;
    });
    onSaveQuestions(updated);
  };

  // Filter queries logic
  const filteredQuestions = questions.filter(q => {
    // Search filter
    const matchesSearch = 
      q.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.authorName.toLowerCase().includes(searchQuery.toLowerCase());
    
    // category filter
    const matchesCategory = selectedCategory === 'Todas' || q.category === selectedCategory;

    // Status filter
    let matchesStatus = true;
    if (filterStatus === 'resolved') matchesStatus = q.isResolved === true;
    if (filterStatus === 'pending') matchesStatus = q.isResolved !== true;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="space-y-6 text-left" id="help-forum-portal">
      
      {/* Header Description & Main Callout */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-white border border-slate-200/80 rounded-2xl shadow-2xs">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-indigo-600" /> Fórum Acadêmico de Ajuda & Cooperação
          </h2>
          <p className="text-xs text-slate-500 max-w-xl">
            Tire dúvidas sobre códigos, compartilhe screenshots de erros de estilização ou auxilie um colega de classe. Respostas úteis podem ser marcadas como solução aceita por professores ou criadores.
          </p>
        </div>
        <div>
          <button
            onClick={() => setIsAskingOpen(!isAskingOpen)}
            className="w-full sm:w-auto px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-805 transition-all rounded-xl shadow-xs flex items-center justify-center gap-2 cursor-pointer"
            id="btn-ask-forum-trigger"
          >
            <Plus className="w-4 h-4" /> Perguntar à Comunidade
          </button>
        </div>
      </div>

      {/* Expandable Ask Form Box */}
      <AnimatePresence>
        {isAskingOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <form onSubmit={handleAskSubmit} className="bg-white border border-indigo-100 rounded-2xl p-5 md:p-6 space-y-4 shadow-xs" id="forum-ask-form">
              <div className="flex items-center justify-between border-b border-indigo-50/50 pb-3">
                <span className="text-xs font-bold text-indigo-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-500" /> Publicar uma dúvida ou tutorial
                </span>
                {formError && (
                  <span className="text-xs text-rose-600 font-semibold flex items-center gap-1 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded-md">
                    <AlertCircle className="w-3.5 h-3.5" /> {formError}
                  </span>
                )}
              </div>

              {/* Author info for simulation convenience */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block mb-1 text-[11px] font-bold text-slate-500 uppercase tracking-wide">Seu Nome</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                      <User className="w-3.5 h-3.5" />
                    </span>
                    <input
                      type="text"
                      value={newAuthorName}
                      onChange={(e) => setNewAuthorName(e.target.value)}
                      placeholder="Ex: Pedro Henrique"
                      className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:bg-white"
                      id="forum-ask-author-name"
                    />
                  </div>
                </div>

                <div>
                  <label className="block mb-1 text-[11px] font-bold text-slate-500 uppercase tracking-wide">Seu Perfil</label>
                  <select
                    value={isAdmin ? 'teacher' : 'student'}
                    disabled
                    className="w-full px-3 py-1.5 text-xs bg-slate-100 border border-slate-200 text-slate-500 rounded-lg cursor-not-allowed font-medium"
                    id="forum-ask-author-role"
                  >
                    <option value="student">Estudante / Aluno</option>
                    <option value="teacher">Professor / Criador (Admin)</option>
                  </select>
                </div>

                <div>
                  <label className="block mb-1 text-[11px] font-bold text-slate-500 uppercase tracking-wide">Categoria Associada</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                    id="forum-ask-category"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide">Título Direto da Dúvida</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Como centralizar uma div usando tailwind com scroll infinito?"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-250 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 text-sm"
                  id="forum-ask-title"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide">Descrição detalhada do problema ou código</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Seja descritivo. Cole pedaços do seu código de erro ou explique detalhadamente o passo-a-passo do que tentou resolver..."
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-250 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 text-sm font-sans"
                  id="forum-ask-content"
                />
              </div>

              {/* Enhanced image helper with presets! */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-emerald-600" /> Anexar Imagem Ilustrativa / Erro (Opcional)
                  </span>
                  <span className="text-[10px] text-slate-400 italic">Preencha um link de imagem ou use os botões rápidos de teste abaixo:</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-1">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">🔗 Opção A: Link da Imagem</label>
                    <input
                      type="url"
                      placeholder="Cole aqui o link da sua imagem na internet (ex: https://unsplash.com/...)"
                      value={newImageUrl.startsWith('data:') ? '' : newImageUrl}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-250 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500 text-xs text-slate-800"
                      id="forum-ask-image-url"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">💻 Opção B: Enviar do Computador</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            if (typeof reader.result === 'string') {
                              setNewImageUrl(reader.result);
                              console.log("Dúvida: imagem carregada do computador!");
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="w-full text-xs text-slate-500 file:mr-3 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-[10px] file:font-semibold file:bg-slate-200 file:text-slate-800 hover:file:bg-slate-350 cursor-pointer"
                      id="forum-ask-file-upload"
                    />
                  </div>
                </div>

                {/* Instant Presets simulator triggers */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] text-slate-500 font-mono">Presets Rápidos de Erro:</span>
                  {FORUM_IMAGE_PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => {
                        setNewImageUrl(preset.url);
                        triggerToast(`Anexado preset: ${preset.name}`);
                      }}
                      className={`text-[10px] px-2.5 py-1 rounded bg-white hover:bg-indigo-50 hover:text-indigo-700 border transition-all cursor-pointer ${newImageUrl === preset.url ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-bold' : 'border-slate-200 text-slate-755'}`}
                      title="Clique para anexar este mock"
                    >
                      {preset.name}
                    </button>
                  ))}
                  {newImageUrl && (
                    <button
                      type="button"
                      onClick={() => setNewImageUrl('')}
                      className="text-[9px] px-1 bg-rose-50 text-rose-600 hover:underline hover:text-rose-700 font-bold rounded"
                    >
                      Limpar imagem
                    </button>
                  )}
                </div>

                {newImageUrl && (
                  <div className="mt-2 flex items-center gap-3 p-1.5 bg-white border border-slate-200 rounded-lg max-w-lg">
                    <img 
                      src={newImageUrl} 
                      alt="Img preview" 
                      referrerPolicy="no-referrer"
                      className="w-16 h-10 object-cover rounded border" 
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1618401471353-b98aedd07871?w=120&auto=format&fit=crop&q=40';
                      }}
                    />
                    <div className="text-[10px] text-slate-500">
                      <span className="font-bold text-emerald-700 block">✓ Visualização Carregada</span>
                      Esta imagem será exibida anexada à sua pergunta no fórum.
                    </div>
                  </div>
                )}
              </div>

              {/* Form Action buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAskingOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-500 bg-white border border-slate-250 rounded-lg hover:bg-slate-5 p-2 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                  id="forum-ask-submit-btn"
                >
                  <Send className="w-3.5 h-3.5" /> Publicar Dúvida
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter and Search Bar system layout */}
      <div className="bg-slate-100 hover:bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-3" id="forum-filter-bar">
        {/* Search */}
        <div className="relative md:col-span-5">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Pesquisar dúvidas, códigos ou estudantes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-200/80 bg-white rounded-lg focus:outline-hidden focus:ring-1 focus:ring-black text-xs"
            id="search-input-forum"
          />
        </div>

        {/* Categories select filter */}
        <div className="relative md:col-span-3">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200/80 bg-white rounded-lg text-xs cursor-pointer focus:outline-hidden focus:ring-1 focus:ring-black"
            id="category-filter-forum"
          >
            <option value="Todas">Todas as Categorias</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* Resolution tab filter */}
        <div className="flex bg-slate-200 rounded-lg p-0.5 md:col-span-4 justify-between" id="status-tabs-forum">
          <button
            onClick={() => setFilterStatus('all')}
            className={`flex-1 text-[11px] py-1 px-2.5 font-bold rounded-md transition-all cursor-pointer ${filterStatus === 'all' ? 'bg-white text-slate-900 border border-slate-200 shadow-3xs' : 'text-slate-500 hover:text-slate-900'}`}
          >
            Todas
          </button>
          <button
            onClick={() => setFilterStatus('pending')}
            className={`flex-1 text-[11px] py-1 px-2.5 font-bold rounded-md transition-all cursor-pointer ${filterStatus === 'pending' ? 'bg-white text-rose-700 border border-slate-200 shadow-3xs' : 'text-slate-500 hover:text-slate-900'}`}
          >
            Pendentes
          </button>
          <button
            onClick={() => setFilterStatus('resolved')}
            className={`flex-1 text-[11px] py-1 px-2.5 font-bold rounded-md transition-all cursor-pointer ${filterStatus === 'resolved' ? 'bg-white text-emerald-700 border border-slate-200 shadow-3xs' : 'text-slate-500 hover:text-slate-900'}`}
          >
            Resolvidas
          </button>
        </div>
      </div>

      {/* Main forum questions feed */}
      <div className="space-y-4" id="questions-feed-container">
        {filteredQuestions.length === 0 ? (
          <div className="py-20 text-center bg-white border border-slate-200 rounded-2xl p-8 flex flex-col items-center justify-center">
            <MessageSquare className="w-12 h-12 text-slate-350 stroke-1 mb-2" />
            <h4 className="text-sm font-bold text-slate-800">Nenhuma dúvida identificada</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-sm">
              Não encontramos nenhuma pegunta para os filtros selecionados. Tente alterar o texto da busca ou crie sua própria dúvida acima!
            </p>
          </div>
        ) : (
          filteredQuestions.map((q) => {
            const isExpanded = expandedQuestionId === q.id;
            const answersCount = q.answers?.length || 0;
            const hasAcceptedAnswer = q.answers?.some(a => a.isAccepted) || false;

            return (
              <div
                key={q.id}
                className={`bg-white rounded-2xl border transition-all overflow-hidden ${
                  q.isResolved 
                    ? 'border-emerald-200/80 shadow-2xs hover:border-emerald-350' 
                    : 'border-slate-250/70 hover:border-slate-400'
                }`}
                id={`forum-card-${q.id}`}
              >
                {/* Question Summary Title Row / Header */}
                <div
                  onClick={() => setExpandedQuestionId(isExpanded ? null : q.id)}
                  className="p-5 flex items-start gap-4 cursor-pointer select-none"
                  title="Clique para abrir e ver respostas"
                >
                  {/* Status Indicator checkmark */}
                  <div className="shrink-0 pt-0.5" id={`resolved-badge-${q.id}`}>
                    {q.isResolved ? (
                      <div className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-250 flex items-center justify-center text-emerald-600 shadow-3xs" title="Resolvido (Com Solução Aceita!)">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400">
                        <HelpCircle className="w-5 h-5 pointer-events-none" />
                      </div>
                    )}
                  </div>

                  {/* Question Content summary */}
                  <div className="flex-1 text-left min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {q.category && (
                        <span className="text-[10px] font-semibold bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md text-slate-700">
                          {q.category}
                        </span>
                      )}
                      <span className="text-[10px] text-slate-400 font-mono inline-block flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {new Date(q.createdAt).toLocaleDateString('pt-BR')} às {new Date(q.createdAt).toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 leading-snug tracking-tight hover:text-indigo-650 transition-colors">
                      {q.title}
                    </h3>

                    {/* Metadata Author row */}
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">{q.authorName}</span>
                      {q.authorRole === 'teacher' ? (
                        <span className="text-[9px] bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold uppercase tracking-wider px-1.5 py-0.25 rounded-md">
                          Admin / Criador
                        </span>
                      ) : (
                        <span className="text-[9px] bg-slate-100 border border-slate-200 text-slate-500 px-1.5 rounded-md">
                          Estudante
                        </span>
                      )}
                      
                      <span className="text-slate-300">•</span>
                      <span className="text-[11px] text-slate-500 font-medium">
                        💬 {answersCount === 0 ? 'Nenhuma resposta ainda' : `${answersCount} ${answersCount === 1 ? 'resposta' : 'respostas'}`}
                      </span>

                      {hasAcceptedAnswer && (
                        <>
                          <span className="text-slate-300">•</span>
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-1.5 py-0.25 rounded flex items-center gap-0.5">
                            <Check className="w-3 h-3 stroke-[3]" /> Solução Aceita
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Actions column / toggle drawer */}
                  <div className="shrink-0 flex items-center gap-2">
                    {/* Mark as resolved toggle quickly for admin */}
                    {isAdmin && (
                      <button
                        onClick={(e) => handleToggleResolveQuestion(q.id, e)}
                        className={`p-1.5 rounded transition bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-500 shrink-0 cursor-pointer text-[10px] font-bold flex items-center gap-1 ${q.isResolved ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-200' : ''}`}
                        title="Alternar resolução manualmente"
                      >
                        {q.isResolved ? 'Resolvida ✓' : 'Marcar Resolvida'}
                      </button>
                    )}

                    {(isAdmin) && (
                      <button
                        onClick={(e) => handleDeleteQuestion(q.id, e)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors shrink-0 cursor-pointer"
                        title="Apagar Pergunta"
                      >
                        <Trash2 className="w-4 h-4 pointer-events-none" />
                      </button>
                    )}

                    <div className="p-1 text-slate-400 group-hover:text-slate-600">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </div>
                </div>

                {/* Expanded Details Section */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="border-t border-slate-100 bg-slate-50/20"
                    >
                      <div className="p-5 md:p-6 space-y-6 text-left">
                        {/* Question Detailed Content */}
                        <div className="space-y-4">
                          <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed bg-white border border-slate-200/60 p-4 rounded-xl">
                            {q.content}
                          </p>

                          {/* Image Attachment inside thread */}
                          {q.imageUrl && (
                            <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100 max-w-2xl">
                              <img 
                                src={q.imageUrl} 
                                alt={q.title} 
                                className="w-full h-auto max-h-[400px] object-contain mx-auto bg-slate-900" 
                                referrerPolicy="no-referrer"
                                onError={(e) => {
                                  // Fallback silently
                                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1618401471353-b98aedd07871?w=800&auto=format&fit=crop&q=60';
                                }}
                              />
                            </div>
                          )}
                        </div>

                        {/* Answers List */}
                        <div className="space-y-4 pt-5 border-t border-slate-100">
                          <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                            Respostas ({answersCount})
                          </h4>

                          {answersCount === 0 ? (
                            <p className="text-xs text-slate-400 italic">Ninguém postulou nenhuma resposta para esta pergunta ainda. Seja o primeiro a ajudar!</p>
                          ) : (
                            <div className="space-y-3.5">
                              {q.answers.map((answer) => (
                                <div
                                  key={answer.id}
                                  className={`p-4 rounded-xl border text-left transition-all relative ${
                                    answer.isAccepted
                                      ? 'border-emerald-300 bg-emerald-50/30'
                                      : 'border-slate-150 bg-white'
                                  }`}
                                >
                                  {/* Headline with author row */}
                                  <div className="flex items-start justify-between gap-4 border-b border-slate-100/50 pb-2 mb-2">
                                    <div className="flex items-center gap-2">
                                      <span className="text-xs font-bold text-slate-800">{answer.authorName}</span>
                                      
                                      {answer.authorRole === 'teacher' ? (
                                        <span className="text-[9px] bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold uppercase tracking-wider px-1.5 py-0.25 rounded">
                                          Admin / Criador
                                        </span>
                                      ) : (
                                        <span className="text-[9px] bg-slate-100 text-slate-500 px-1 py-0.25 rounded font-medium">
                                          Colega
                                        </span>
                                      )}

                                      <span className="text-[10px] text-slate-400 font-mono">
                                        • {new Date(answer.createdAt).toLocaleDateString('pt-BR')}
                                      </span>
                                    </div>

                                    {/* Action items inside each answer bubble */}
                                    <div className="flex items-center gap-1.5">
                                      {/* Accept solution capability (accessible to original author or admin/teacher) */}
                                      {isAdmin && (
                                        <button
                                          onClick={() => handleToggleAcceptAnswer(q.id, answer.id)}
                                          className={`px-2 py-1 rounded text-[10px] font-bold border transition-colors cursor-pointer flex items-center gap-1 ${
                                            answer.isAccepted
                                              ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs hover:bg-emerald-700'
                                              : 'bg-white text-slate-500 hover:text-emerald-700 border-slate-200 hover:bg-emerald-50'
                                          }`}
                                          title="Marcar como Resposta Aceita"
                                        >
                                          {answer.isAccepted ? '✓ Solução' : 'Aceitar Solução'}
                                        </button>
                                      )}

                                      {/* solution badge for student reference */}
                                      {answer.isAccepted && (
                                        <span className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 select-none">
                                          ✓ Resposta Resolutiva
                                        </span>
                                      )}

                                      {/* Delete Answer (accessible to admin) */}
                                      {isAdmin && (
                                        <button
                                          onClick={() => handleDeleteAnswer(q.id, answer.id)}
                                          className="p-1 text-slate-405 hover:text-rose-600 transition-colors cursor-pointer"
                                          title="Excluir resposta"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      )}
                                    </div>
                                  </div>

                                  {/* Answer Body Text */}
                                  <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">
                                    {answer.content}
                                  </p>

                                  {/* IMAGE attached to reply */}
                                  {answer.imageUrl && (
                                    <div className="mt-3 relative rounded-lg overflow-hidden border border-slate-200 bg-slate-100 max-w-lg">
                                      <img 
                                        src={answer.imageUrl} 
                                        alt="Replier image" 
                                        className="w-full h-auto max-h-[300px] object-contain bg-slate-900" 
                                        referrerPolicy="no-referrer"
                                        onError={(e) => {
                                          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400&auto=format&fit=crop&q=40';
                                        }}
                                      />
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Ask a reply Form container */}
                        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3.5 text-left shadow-2xs">
                          <h5 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                            Escrever uma resposta auxiliando com esta dúvida
                          </h5>

                          <div className="space-y-2">
                            <textarea
                              rows={2.5}
                              placeholder="Fórmula de resposta, sugestão prática de link ou pedaço de código corrigido..."
                              value={answerContent[q.id] || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                setAnswerContent(prev => ({ ...prev, [q.id]: val }));
                              }}
                              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 font-sans"
                            />
                          </div>

                          {/* Image capability inside reply bubble */}
                          <div className="p-3 bg-slate-50 border border-slate-150 rounded-lg space-y-2">
                            <span className="text-[10px] font-bold text-slate-500 block">Deseja anexar imagem nesta resposta? (Opcional)</span>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-1">
                              <div>
                                <span className="text-[9px] font-bold text-slate-400 block mb-0.5">🔗 Por link:</span>
                                <div className="flex gap-1.5">
                                  <input
                                    type="url"
                                    placeholder="https://exemplo.com/preview.png"
                                    value={(answerImageUrl[q.id] || '').startsWith('data:') ? '' : (answerImageUrl[q.id] || '')}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setAnswerImageUrl(prev => ({ ...prev, [q.id]: val }));
                                    }}
                                    className="flex-1 px-2.5 py-1 bg-white border border-slate-200 rounded text-xs outline-hidden"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const rPreset = FORUM_IMAGE_PRESETS[Math.floor(Math.random() * FORUM_IMAGE_PRESETS.length)].url;
                                      setAnswerImageUrl(prev => ({ ...prev, [q.id]: rPreset }));
                                    }}
                                    className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-250 rounded text-[9px] text-slate-700 font-bold shrink-0 cursor-pointer"
                                    title="Gerar imagem rápida de teste"
                                  >
                                    ⚡ Teste
                                  </button>
                                </div>
                              </div>
                              <div>
                                <span className="text-[9px] font-bold text-slate-400 block mb-0.5">💻 Enviar do PC:</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      const reader = new FileReader();
                                      reader.onloadend = () => {
                                        if (typeof reader.result === 'string') {
                                          const base64Str = reader.result;
                                          setAnswerImageUrl(prev => ({ ...prev, [q.id]: base64Str }));
                                        }
                                      };
                                      reader.readAsDataURL(file);
                                    }
                                  }}
                                  className="w-full text-xs text-slate-500 file:mr-2 file:py-0.5 file:px-2 file:rounded file:border-0 file:text-[9px] file:font-semibold file:bg-slate-200 file:text-slate-700 hover:file:bg-slate-300 cursor-pointer"
                                />
                              </div>
                            </div>
                            
                            {answerImageUrl[q.id] && (
                              <div className="flex items-center gap-2 p-1 bg-white border border-slate-200 rounded max-w-sm mt-1">
                                <img 
                                  src={answerImageUrl[q.id]} 
                                  alt="Reply mini preview" 
                                  className="w-12 h-8 object-cover rounded border" 
                                  referrerPolicy="no-referrer"
                                />
                                <span className="text-[9px] text-[#416a4c] font-bold">✓ Imagem anexada à resposta</span>
                                <button 
                                  onClick={() => setAnswerImageUrl(prev => ({ ...prev, [q.id]: '' }))} 
                                  className="text-[9px] text-red-600 ml-auto mr-1 hover:underline cursor-pointer"
                                >
                                  Remover
                                </button>
                              </div>
                            )}
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            {/* Student Author simulation customizer name */}
                            {!isAdmin && (
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] text-slate-400 font-mono">Assinar resposta como:</span>
                                <input
                                  type="text"
                                  value={answerAuthorName}
                                  onChange={(e) => setAnswerAuthorName(e.target.value)}
                                  placeholder="Seu nome"
                                  className="px-2 py-0.5 border border-slate-200 rounded bg-slate-50 text-[10px]"
                                />
                              </div>
                            )}
                            <div className="ml-auto">
                              <button
                                type="button"
                                onClick={() => handleSubmitAnswer(q.id)}
                                disabled={!(answerContent[q.id] || '').trim()}
                                className="px-4 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-45 transition-colors rounded-lg flex items-center gap-1 select-none cursor-pointer"
                              >
                                <Send className="w-3 h-3" /> Responder
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })
        )}
      </div>

      {/* Custom forum delete question confirm modal */}
      <AnimatePresence>
        {questionToDelete && (
          <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-sm bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100 text-left shrink-0"
              id="confirm-delete-question-modal"
            >
              <div className="p-6">
                <div className="flex items-start gap-3 pb-3 border-b border-slate-100">
                  <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center border border-red-100 shrink-0">
                    <Trash2 className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Excluir Pergunta</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">Esta ação não poderá ser desfeita.</p>
                  </div>
                </div>

                <div className="mt-4 text-xs text-slate-600 leading-relaxed">
                  Deseja excluir permanentemente esta pergunta e todas as suas respostas do fórum?
                </div>

                <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-105 mt-4">
                  <button
                    type="button"
                    onClick={() => setQuestionToDelete(null)}
                    className="px-3 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-lg transition-all"
                  >
                    Mudar de ideia
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmDeleteQuestion}
                    className="px-4 py-2 text-xs font-bold text-white bg-rose-650 hover:bg-rose-700 transition-all rounded-lg shadow-sm"
                  >
                    Confirmar Exclusão
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Custom forum delete answer confirm modal */}
      <AnimatePresence>
        {answerToDelete && (
          <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-sm bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100 text-left shrink-0"
              id="confirm-delete-answer-modal"
            >
              <div className="p-6">
                <div className="flex items-start gap-3 pb-3 border-b border-slate-100">
                  <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center border border-orange-100 shrink-0">
                    <Trash2 className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Remover Resposta</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">A resposta será removida permanentemente.</p>
                  </div>
                </div>

                <div className="mt-4 text-xs text-slate-650 leading-relaxed">
                  Tem certeza que deseja deletar esta resposta? Se for a resposta aceita, a marcação de resolvido da pergunta poderá ser revista.
                </div>

                <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-105 mt-4">
                  <button
                    type="button"
                    onClick={() => setAnswerToDelete(null)}
                    className="px-3 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-lg transition-all"
                  >
                    Conservar
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmDeleteAnswer}
                    className="px-4 py-2 text-xs font-bold text-white bg-rose-650 hover:bg-rose-700 transition-all rounded-lg shadow-sm"
                  >
                    Apagar Resposta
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
