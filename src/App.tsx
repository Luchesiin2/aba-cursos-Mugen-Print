import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, BookOpen, Video, Award, Sparkles, CheckCircle, 
  Trash2, Edit2, LayoutDashboard, Database, HardDrive, Cpu, Play, AlertTriangle, ShieldCheck,
  HelpCircle, Search, Info, X, Bell, Heart
} from 'lucide-react';
import { Course, SocialVideo, Lesson, ForumQuestion } from './types';
import CourseCard from './components/CourseCard';
import VideoGallery from './components/VideoGallery';
import AddCourseModal from './components/AddCourseModal';
import AddVideoModal from './components/AddVideoModal';
import CourseDetailView from './components/CourseDetailView';
import AdminLoginModal from './components/AdminLoginModal';
import AdminPanel from './components/AdminPanel';
import HelpForum from './components/HelpForum';

// Beautiful Initial Mockup Data
const INITIAL_COURSES: Course[] = [
  {
    id: 'course-1-mock',
    title: 'CSS Grid & Flexbox Avançado',
    description: 'Aprenda a criar layouts extremamente responsivos, modernos e elegantes usando o melhor das técnicas nativas de CSS Flexbox e Grid Layout.',
    category: 'Tecnologia & Programação',
    coverUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&auto=format&fit=crop&q=60',
    level: 'Iniciante',
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    lessons: [
      {
        id: 'lesson-1-1',
        title: 'Entendendo a Diferença entre Grid e Flexbox',
        description: 'Nesta explicação comparamos quando usar um ou outro para estruturar componentes e páginas completas de forma concisa.',
        videoUrl: 'https://www.youtube.com/watch?v=hs3piaN4b5I',
        duration: '15 min'
      },
      {
        id: 'lesson-1-2',
        title: 'Criação de Layouts com CSS Grid',
        description: 'Técnicas fundamentais de grid-template-columns, minmax, autofit e autofill.',
        videoUrl: 'https://www.youtube.com/watch?v=8m_X7b9J1-Y',
        duration: '18 min'
      }
    ]
  },
  {
    id: 'course-2-mock',
    title: 'UI/UX Design Avançado de Interfaces',
    description: 'Vá além do básico do Figma. Desenvolva grids matemáticos, hierarquias tipográficas e guias de estilos modernos voltados a aplicações web complexas.',
    category: 'Design & Criação',
    coverUrl: 'https://images.unsplash.com/photo-1512486130939-2c4f79935e4f?w=800&auto=format&fit=crop&q=60',
    level: 'Intermediário',
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    lessons: [
      {
        id: 'lesson-2-1',
        title: 'Fundamentos de Grid de Baseline e Tipografia',
        description: 'Alinhando caixas de texto e mantendo o ritmo vertical de forma profissional.',
        videoUrl: 'https://www.youtube.com/watch?v=3u_N87bQvKk',
        duration: '12 min'
      },
      {
        id: 'lesson-2-2',
        title: 'Criando Sistemas de Cores Acessíveis (WCAG)',
        description: 'Medindo contraste e gerando paletas semânticas consistentes.',
        videoUrl: 'https://www.youtube.com/watch?v=eXCOv0ZqUvI',
        duration: '22 min'
      }
    ]
  },
  {
    id: 'course-3-mock',
    title: 'Estratégia de Marketing para Criadores',
    description: 'Como organizar seus conteúdos técnicos nas redes sociais, planejar postagens e converter inscritos em compradores da sua própria plataforma de cursos.',
    category: 'Negócios & Marketing',
    coverUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=60',
    level: 'Avançado',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    lessons: [
      {
        id: 'lesson-3-1',
        title: 'Criação de Calendários Editoriais Inteligentes',
        description: 'Ferramentas de loteamento de conteúdo e funil de conversão orgânica.',
        videoUrl: 'https://www.youtube.com/watch?v=v=z_E5C6V6370',
        duration: '25 min'
      }
    ]
  }
];

const INITIAL_VIDEOS: SocialVideo[] = [
  {
    id: 'video-1-mock',
    title: '5 Dicas de Figma que Vão Acelerar o Seu Workflow de Desenvolvimento',
    description: 'Postei essa dica prática no YouTube demonstrando componentes, variantes avançadas e o novo dev mode do Figma.',
    videoUrl: 'https://www.youtube.com/watch?v=8m_X7b9J1-Y',
    platform: 'youtube',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    thumbnailUrl: 'https://img.youtube.com/vi/8m_X7b9J1-Y/hqdefault.jpg',
    category: 'Design & Criação',
    views: 1540
  },
  {
    id: 'video-2-mock',
    title: 'Por Que Aprendi TypeScript em 2026 e Recomendo Para Criar Softwares Seguros',
    description: 'Pequena resenha e reflexão de carreira sobre segurança de dados, novas tipagens automáticas e mercado atual de programação compartilhada no Instagram Reels.',
    videoUrl: 'https://www.instagram.com/p/Co_p2A3u2-y/',
    platform: 'instagram',
    createdAt: new Date(Date.now() - 22 * 24 * 60 * 60 * 1000).toISOString(),
    thumbnailUrl: 'https://images.unsplash.com/photo-1618401471353-b98aedd07871?w=800&auto=format&fit=crop&q=60',
    category: 'Tecnologia & Programação',
    views: 890
  },
  {
    id: 'video-3-mock',
    title: 'Desmistificando o Tailwind CSS no Seu Novo Framework de Construção',
    description: 'Vídeo rápido de 1 minuto apresentando como carregar folhas de estilização com diretivas diretas.',
    videoUrl: 'https://vimeo.com/835787610',
    platform: 'vimeo',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    thumbnailUrl: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&auto=format&fit=crop&q=60',
    category: 'Tecnologia & Programação',
    views: 1250
  }
];

const INITIAL_CATEGORIES = [
  'Tecnologia & Programação',
  'Design & Criação',
  'Negócios & Marketing',
  'Desenvolvimento Pessoal',
  'Idiomas & Comunicação',
  'Finanças & Investimentos',
  'Outros'
];

const INITIAL_QUESTIONS: ForumQuestion[] = [
  {
    id: 'q-1',
    title: 'Erro de Overlap em Grid do Tailwind com scroll lateral',
    content: 'Olá pessoal! Estou com um problema bizarro. Usei grid-cols-3 no Tailwind, mas quando visualizo em telas menores, os cards estão encavalando uns nos outros em vez de quebrar de linha ou criar um slider. Alguém sabe como consertar isso ou se tem classes específicas para resolver?',
    category: 'Tecnologia & Programação',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    authorName: 'Gabriel Siqueira',
    authorRole: 'student',
    imageUrl: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&auto=format&fit=crop&q=60',
    isResolved: true,
    answers: [
      {
        id: 'ans-1-1',
        authorName: 'Ana Cláudia (Professora)',
        authorRole: 'teacher',
        content: 'Olá Gabriel! Isso geralmente acontece porque o grid-cols-3 força três colunas mesmo em telas pequenas (mobile). Para corrigir, use as classes responsivas do Tailwind: `grid-cols-1 sm:grid grid-cols-2 md:grid-cols-3`. Dessa forma ele quebra perfeitamente de acordo com a tela do dispositivo de forma automática.',
        createdAt: new Date(Date.now() - 1.5 * 24 * 60 * 60 * 105 * 1000).toISOString(), // Wait let's just make it simpler
        isAccepted: true
      }
    ]
  },
  {
    id: 'q-2',
    title: 'Como sincronizar as capas de vídeos das redes sociais no catálogo acadêmico?',
    content: 'Professores, percebi que quando adicionamos um vídeo das redes sociais (YouTube ou Vimeo), a imagem de capa nem sempre carrega corretamente no modo offline do iframe. Existe algum padrão para forçar ou carregar manualmente a capa que usamos na nossa rede social?',
    category: 'Design & Criação',
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    authorName: 'Clarissa Mello',
    authorRole: 'student',
    imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=60',
    isResolved: false,
    answers: [
      {
        id: 'ans-2-1',
        authorName: 'Julio Luchesi (Professor)',
        authorRole: 'teacher',
        content: 'Você consegue! Ao cadastrar o link do YouTube, o gerador automatizado lê o ID do vídeo e puxa a imagem `hqdefault.jpg` diretamente da API oficial do Google. Se for Vimeo ou outra rede, você pode copiar e colar qualquer link de imagem personalizada no campo "URL da Capa" do nosso modal para garantir visualização perfeita!',
        createdAt: new Date(Date.now() - 3 * 24 * 65 * 1000).toISOString(),
        isAccepted: false
      }
    ]
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'cursos' | 'videos' | 'ajuda' | 'admin' | 'favoritos'>('cursos');
  const [courses, setCourses] = useState<Course[]>([]);
  const [videos, setVideos] = useState<SocialVideo[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [questions, setQuestions] = useState<ForumQuestion[]>([]);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [simulateStudentView, setSimulateStudentView] = useState<boolean>(false);

  // Favorites state
  const [favoriteCourseIds, setFavoriteCourseIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('eduk_course_favorites');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('eduk_course_favorites', JSON.stringify(favoriteCourseIds));
  }, [favoriteCourseIds]);

  const handleToggleFavorite = (courseId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const isFav = favoriteCourseIds.includes(courseId);
    if (isFav) {
      setFavoriteCourseIds(prev => prev.filter(id => id !== courseId));
      triggerToast('Curso removido dos favoritos!', 'info');
    } else {
      setFavoriteCourseIds(prev => [...prev, courseId]);
      triggerToast('Curso adicionado aos favoritos!', 'success');
    }
  };

  // Search and Filter States for "Meus Cursos" tab
  const [courseSearchQuery, setCourseSearchQuery] = useState('');
  const [selectedCourseCategory, setSelectedCourseCategory] = useState<string>('all');

  // Unified elegant Toast System state and triggers
  const [toasts, setToasts] = useState<import('./types').AppToast[]>([]);
  
  // Notification system states
  const [readNotificationIds, setReadNotificationIds] = useState<string[]>([]);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const triggerToast = (message: string, type: 'success' | 'info' | 'warning' | 'error' = 'success') => {
    const newToast = {
      id: crypto.randomUUID(),
      message,
      type
    };
    setToasts(prev => [...prev, newToast]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== newToast.id));
    }, 4500);
  };

  const [isAdmin, setIsAdmin] = useState<boolean>(() => localStorage.getItem('eduk_isAdmin') === 'true');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  const handleLoginSuccess = () => {
    setIsAdmin(true);
    localStorage.setItem('eduk_isAdmin', 'true');
    setActiveTab('admin'); // Instantly go to the premium control center!
    setSimulateStudentView(false); // Make sure they are in teacher mode initially
    triggerToast('🔐 Autenticado com sucesso como Administrador!', 'success');
  };

  const handleLogout = () => {
    setIsAdmin(false);
    localStorage.removeItem('eduk_isAdmin');
    setViewingCourse(null);
    setActiveTab('cursos');
    setSimulateStudentView(false);
    triggerToast('Volte sempre! Desconectado do modo Administrador.', 'info');
  };
  
  // Dialog managers State
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [editingVideo, setEditingVideo] = useState<SocialVideo | null>(null);
  const [viewingCourse, setViewingCourse] = useState<Course | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    isOpen: boolean;
    type: 'course' | 'video';
    id: string;
    title: string;
  } | null>(null);

  // Load from LocalStorage
  useEffect(() => {
    try {
      const storedCourses = localStorage.getItem('eduk_courses');
      const storedVideos = localStorage.getItem('eduk_videos');
      const storedCompleted = localStorage.getItem('eduk_completed_lessons');

      if (storedCourses) {
        setCourses(JSON.parse(storedCourses));
      } else {
        setCourses(INITIAL_COURSES);
        localStorage.setItem('eduk_courses', JSON.stringify(INITIAL_COURSES));
      }

      if (storedVideos) {
        setVideos(JSON.parse(storedVideos));
      } else {
        setVideos(INITIAL_VIDEOS);
        localStorage.setItem('eduk_videos', JSON.stringify(INITIAL_VIDEOS));
      }

      const storedCategories = localStorage.getItem('eduk_categories');
      if (storedCategories) {
        setCategories(JSON.parse(storedCategories));
      } else {
        setCategories(INITIAL_CATEGORIES);
        localStorage.setItem('eduk_categories', JSON.stringify(INITIAL_CATEGORIES));
      }

      const storedQuestions = localStorage.getItem('eduk_questions');
      if (storedQuestions) {
        setQuestions(JSON.parse(storedQuestions));
      } else {
        setQuestions(INITIAL_QUESTIONS);
        localStorage.setItem('eduk_questions', JSON.stringify(INITIAL_QUESTIONS));
      }

      if (storedCompleted) {
        setCompletedLessons(JSON.parse(storedCompleted));
      }
    } catch (e) {
      console.error('Failed to load data from localStorage', e);
      setCourses(INITIAL_COURSES);
      setVideos(INITIAL_VIDEOS);
    }
  }, []);

  // Sync to database / LocalStorage helper
  const saveCoursesToStorage = (updated: Course[]) => {
    setCourses(updated);
    localStorage.setItem('eduk_courses', JSON.stringify(updated));
  };

  const saveVideosToStorage = (updated: SocialVideo[]) => {
    setVideos(updated);
    localStorage.setItem('eduk_videos', JSON.stringify(updated));
  };

  const saveCategoriesToStorage = (updated: string[]) => {
    setCategories(updated);
    localStorage.setItem('eduk_categories', JSON.stringify(updated));
  };

  const saveQuestionsToStorage = (updated: ForumQuestion[]) => {
    setQuestions(updated);
    localStorage.setItem('eduk_questions', JSON.stringify(updated));
  };

  const saveCompletedLessonsToStorage = (updated: string[]) => {
    setCompletedLessons(updated);
    localStorage.setItem('eduk_completed_lessons', JSON.stringify(updated));
  };

  // Course Handlers
  const handleSaveCourse = (course: Course) => {
    if (editingCourse) {
      const updated = courses.map(c => c.id === course.id ? course : c);
      saveCoursesToStorage(updated);
      // If we are actively viewing this course, update viewingCourse state as well
      if (viewingCourse && viewingCourse.id === course.id) {
        setViewingCourse(course);
      }
      setEditingCourse(null);
      triggerToast(`Curso "${course.title}" foi editado com sucesso!`, 'success');
    } else {
      saveCoursesToStorage([course, ...courses]);
      triggerToast(`Curso "${course.title}" foi criado com sucesso! ✨`, 'success');
    }
  };

  const handleDeleteCourse = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const course = courses.find(c => c.id === id);
    if (!course) return;
    setDeleteConfirmation({
      isOpen: true,
      type: 'course',
      id,
      title: course.title
    });
  };

  const handleDeleteVideo = (id: string) => {
    const video = videos.find(v => v.id === id);
    if (!video) return;
    setDeleteConfirmation({
      isOpen: true,
      type: 'video',
      id,
      title: video.title
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteConfirmation) return;
    const { type, id, title } = deleteConfirmation;

    if (type === 'course') {
      const updated = courses.filter(c => c.id !== id);
      saveCoursesToStorage(updated);
      if (viewingCourse?.id === id) {
        setViewingCourse(null);
      }
      triggerToast(`Curso "${title}" foi removido com sucesso.`, 'info');
    } else if (type === 'video') {
      const updated = videos.filter(v => v.id !== id);
      saveVideosToStorage(updated);
      triggerToast(`Vídeo "${title}" foi removido com sucesso.`, 'info');
    }

    setDeleteConfirmation(null);
  };

  const handleEditCourseTrigger = (course: Course, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setEditingCourse(course);
    setIsCourseModalOpen(true);
  };

  // Lesson checklist toggle complete
  const handleToggleLessonComplete = (lessonId: string) => {
    let updated: string[];
    const isCompleted = completedLessons.includes(lessonId);
    if (isCompleted) {
      updated = completedLessons.filter(id => id !== lessonId);
      triggerToast('Aula desmarcada como concluída.', 'info');
    } else {
      updated = [...completedLessons, lessonId];
      triggerToast('Parabéns! Aula concluída com sucesso! 🎓', 'success');
    }
    saveCompletedLessonsToStorage(updated);
  };

  // Video Handlers
  const handleSaveVideo = (video: SocialVideo) => {
    if (editingVideo) {
      const updated = videos.map(v => v.id === video.id ? video : v);
      saveVideosToStorage(updated);
      setEditingVideo(null);
      triggerToast(`Vídeo "${video.title}" editado com sucesso!`, 'success');
    } else {
      saveVideosToStorage([video, ...videos]);
      triggerToast(`Vídeo "${video.title}" adicionado e publicado! 🎥`, 'success');
    }
  };



  const handleEditVideoTrigger = (video: SocialVideo) => {
    setEditingVideo(video);
    setIsVideoModalOpen(true);
  };

  // Filter courses based on user view mode (simulation or student mode hides unpublished drafts)
  const displayedCourses = courses.filter(c => {
    // If student view simulates, or we're not admin, hide drafts entirely
    const hideDraftsAndFuture = (!isAdmin || simulateStudentView);
    if (hideDraftsAndFuture) {
      if (c.isReleased === false) return false;
      // If a course has only draft lessons, do not display it to students
      const activeLessonsCount = c.lessons?.filter(l => l.isReleased !== false).length || 0;
      if (activeLessonsCount === 0) return false;
    }

    // Filter by search query (title, description or category)
    if (courseSearchQuery.trim()) {
      const query = courseSearchQuery.toLowerCase();
      const matchesTitle = c.title.toLowerCase().includes(query);
      const matchesDesc = c.description.toLowerCase().includes(query);
      const matchesCategory = c.category && c.category.toLowerCase().includes(query);
      if (!matchesTitle && !matchesDesc && !matchesCategory) return false;
    }

    // Filter by specific selected category
    if (selectedCourseCategory !== 'all') {
      if (c.category !== selectedCourseCategory) return false;
    }

    return true;
  });

  // Filter videos based on user view mode (simulation hides unpublished video drafts)
  const displayedVideos = videos.filter(v => {
    const hideDrafts = (!isAdmin || simulateStudentView);
    if (hideDrafts) {
      if (v.isReleased === false) return false;
    }
    return true;
  });

  // Statistics summaries
  const isStudentView = (!isAdmin || simulateStudentView);
  const totalCourses = isStudentView
    ? displayedCourses.length
    : courses.length;

  const totalVideos = isStudentView
    ? displayedVideos.length
    : videos.length;

  // Calculate total course lessons
  const totalLessons = isStudentView
    ? displayedCourses.reduce((sum, c) => sum + (c.lessons?.filter(l => l.isReleased !== false).length || 0), 0)
    : courses.reduce((sum, c) => sum + (c.lessons?.length || 0), 0);

  // Total completed lessons inside existing courses
  const allCurrentLessonsIds = courses.reduce((acc, c) => {
    if (isStudentView && c.isReleased === false) return acc;
    if (c.lessons) {
      c.lessons.forEach(l => {
        if (!isStudentView || l.isReleased !== false) {
          acc.push(l.id);
        }
      });
    }
    return acc;
  }, [] as string[]);
  const completedLessonsInActiveCourses = completedLessons.filter(id => allCurrentLessonsIds.includes(id)).length;

  // Process notifications - items uploaded to the platform recently (top 5)
  const recentNotifications = React.useMemo(() => {
    const list: Array<{
      id: string;
      title: string;
      type: 'course' | 'video';
      createdAt: string;
      detail: string;
      item: any;
    }> = [];

    courses.forEach(c => {
      list.push({
        id: c.id,
        title: c.title,
        type: 'course',
        createdAt: c.createdAt || new Date().toISOString(),
        detail: `Novo curso de ${c.category || 'Personalização'} liberado!`,
        item: c
      });
    });

    videos.forEach(v => {
      list.push({
        id: v.id,
        title: v.title,
        type: 'video',
        createdAt: v.createdAt || new Date().toISOString(),
        detail: `Novo vídeo de ${v.category || 'Mídia'} vinculado.`,
        item: v
      });
    });

    // Sort by timestamp descending
    return list
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }, [courses, videos]);

  const unreadNotificationsCount = React.useMemo(() => {
    return recentNotifications.filter(n => !readNotificationIds.includes(n.id)).length;
  }, [recentNotifications, readNotificationIds]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col" id="applet-portal-wrapper">
      
      {/* Absolute Admin / Aluno Mode Notification Strip Banner */}
      <div className={`px-4 py-2 text-xs transition-colors border-b flex items-center justify-between font-medium select-none z-50 ${
        isAdmin 
          ? 'bg-slate-900 text-white border-black' 
          : 'bg-slate-150 text-slate-800 border-slate-250'
      }`} id="admin-status-banner">
        <div className="max-w-7xl mx-auto w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 text-left">
            <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${isAdmin ? 'bg-emerald-400 animate-pulse' : 'bg-slate-400'}`}></span>
            {isAdmin ? (
              <span className="font-semibold text-slate-100">
                Você está autenticado como <strong className="text-emerald-450 uppercase tracking-wide font-bold">Administrador</strong>. Permissões de edição liberadas!
              </span>
            ) : (
              <span className="text-slate-600">
                Visualização atual: <strong className="text-slate-900 tracking-wide font-bold uppercase">Aluno</strong> (Somente leitura. Apenas assiste aulas liberadas).
              </span>
            )}
          </div>
          <div className="shrink-0 text-left sm:text-right">
            {isAdmin ? (
              <button 
                onClick={handleLogout}
                className="px-3 py-1 font-bold text-[10px] uppercase select-none tracking-wider text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-700 cursor-pointer"
                id="admin-logout-btn"
              >
                Sair do Admin
              </button>
            ) : (
              <button 
                onClick={() => setIsLoginModalOpen(true)}
                className="px-3 py-1 font-bold text-[10px] uppercase select-none tracking-wider bg-black hover:bg-slate-850 text-white shadow-xs rounded-lg transition-all cursor-pointer flex items-center gap-1"
                id="admin-login-trigger-btn"
              >
                🔐 Painel de Edição (Admin)
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Sleek, Modern Navigation Banner Header */}
      <header className="bg-white border-b border-gray-150 sticky top-0 z-40 shadow-xs" id="navigation-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            {/* Left Brand Identity */}
            <div className="flex items-center gap-3 text-left">
              <div className="w-10 h-10 rounded-xl bg-indigo-650 flex items-center justify-center text-white shadow-xs shrink-0">
                <Award className="w-5 h-5 text-white" id="brand-logo-icon" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-1.5" id="brand-title">
                  Mugen Prints <span className="text-[10px] bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded-md font-mono border border-slate-200">Plataforma</span>
                </h1>
                <p className="text-xs text-slate-500 font-medium">Gerencie de forma elegante seus cursos de estamparia, impressões, personalização e vídeos.</p>
              </div>
            </div>

            {/* Middle Nav Tabs Selector */}
            <div className="flex items-center gap-1.5 border border-slate-200 bg-slate-50 p-1 rounded-xl w-fit animate-fade-in" id="tab-nav-controls">
              <button
                onClick={() => {
                  setActiveTab('cursos');
                  setViewingCourse(null);
                }}
                className={`py-1.5 px-4 text-xs font-semibold rounded-lg transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'cursos' && !viewingCourse
                    ? 'bg-white text-slate-900 shadow-sm font-bold border border-slate-200'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
                id="tab-toggle-cursos"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Meus Cursos
              </button>

              <button
                onClick={() => {
                  setActiveTab('favoritos');
                  setViewingCourse(null);
                }}
                className={`py-1.5 px-4 text-xs font-semibold rounded-lg transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'favoritos'
                    ? 'bg-white text-slate-900 shadow-sm font-bold border border-slate-200'
                    : 'text-slate-500 hover:text-rose-600'
                }`}
                id="tab-toggle-favoritos"
              >
                <Heart className={`w-3.5 h-3.5 ${activeTab === 'favoritos' ? 'text-rose-500 fill-current' : ''}`} />
                Meus Favoritos
                {favoriteCourseIds.length > 0 && (
                  <span className="ml-1 px-1.5 py-0.2 text-[9px] bg-rose-500 text-white font-bold rounded-full">
                    {favoriteCourseIds.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => {
                  setActiveTab('videos');
                  setViewingCourse(null);
                }}
                className={`py-1.5 px-4 text-xs font-semibold rounded-lg transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'videos'
                    ? 'bg-white text-slate-900 shadow-sm font-bold border border-slate-200'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
                id="tab-toggle-videos"
              >
                <Video className="w-3.5 h-3.5" />
                Vídeos das Redes
              </button>

              <button
                onClick={() => {
                  setActiveTab('ajuda');
                  setViewingCourse(null);
                }}
                className={`py-1.5 px-4 text-xs font-semibold rounded-lg transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'ajuda'
                    ? 'bg-white text-slate-900 shadow-sm font-bold border border-slate-200'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
                id="tab-toggle-ajuda"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                Fórum de Ajuda
              </button>

              {isAdmin && (
                <button
                  onClick={() => {
                    setActiveTab('admin');
                    setViewingCourse(null);
                  }}
                  className={`py-1.5 px-4 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'admin'
                      ? 'bg-black text-white shadow-xs font-bold'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                  id="tab-toggle-admin"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Painel Admin
                </button>
              )}
            </div>

            {/* Right Group: Action CTAs + Notification Bell */}
            <div className="flex items-center gap-3 shrink-0" id="header-actions-group">
              
              {/* Notification Bell Dropdown */}
              <div className="relative" id="interactive-notification-bell-dropdown">
                <button
                  onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                  className={`p-2.5 rounded-xl border transition-all cursor-pointer relative flex items-center justify-center ${
                    isNotificationsOpen 
                      ? 'bg-slate-100 border-slate-350 text-indigo-650' 
                      : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-800'
                  }`}
                  id="bell-icon-button"
                  title="Notificações e Novidades"
                >
                  <Bell className="w-4 h-4" />
                  
                  {unreadNotificationsCount > 0 && (
                    <span 
                      className="absolute -top-1 -right-1.5 min-w-[18px] h-[18px] bg-rose-500 text-white rounded-full flex items-center justify-center text-[10px] font-extrabold px-1 border-2 border-white animate-pulse"
                      id="bell-unread-badge"
                    >
                      {unreadNotificationsCount}
                    </span>
                  )}
                </button>

                {/* Dropdown Floating Panel */}
                <AnimatePresence>
                  {isNotificationsOpen && (
                    <>
                      {/* Invisible backdrop for clicking outside to close */}
                      <div 
                        className="fixed inset-0 z-45" 
                        onClick={() => setIsNotificationsOpen(false)} 
                      />
                      
                      <motion.div
                        initial={{ opacity: 0, y: 15, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                        className="absolute right-0 mt-2.5 w-80 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden text-left"
                        id="notifications-floating-panel"
                      >
                        {/* Header */}
                        <div className="p-3.5 border-b border-slate-150 flex items-center justify-between bg-slate-55/40">
                          <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                            <Bell className="w-4 h-4 text-indigo-650" /> Portal de Novidades
                          </span>
                          {unreadNotificationsCount > 0 && (
                            <button
                              onClick={() => {
                                const allIds = recentNotifications.map(n => n.id);
                                setReadNotificationIds(prev => Array.from(new Set([...prev, ...allIds])));
                                triggerToast('Todas as notificações marcadas como lidas!', 'info');
                              }}
                              className="text-[10px] text-indigo-650 font-bold hover:underline cursor-pointer"
                            >
                              Limpar Tudo
                            </button>
                          )}
                        </div>

                        {/* List */}
                        <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                          {recentNotifications.length > 0 ? (
                            recentNotifications.map(item => {
                              const isUnread = !readNotificationIds.includes(item.id);
                              return (
                                <div 
                                  key={item.id} 
                                  className={`p-3.5 hover:bg-slate-50 transition-all flex items-start gap-2.5 cursor-pointer relative ${
                                    isUnread ? 'bg-indigo-50/15' : ''
                                  }`}
                                  onClick={() => {
                                    // Mark single item as read
                                    if (isUnread) {
                                      setReadNotificationIds(prev => [...prev, item.id]);
                                    }
                                    
                                    // Navigate to appropriate tab or view
                                    if (item.type === 'course') {
                                      setActiveTab('cursos');
                                      setViewingCourse(item.item);
                                    } else {
                                      setActiveTab('videos');
                                    }
                                    setIsNotificationsOpen(false);
                                    triggerToast(`Navegando para: ${item.title}`, 'success');
                                  }}
                                >
                                  {isUnread && (
                                    <div className="absolute top-4 left-1.5 w-1.5 h-1.5 rounded-full bg-indigo-650" />
                                  )}
                                  <div className={`p-1.5 rounded-lg text-xs shrink-0 ${
                                    item.type === 'course' 
                                      ? 'bg-indigo-50 text-indigo-650 border border-indigo-100' 
                                      : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                                  }`}>
                                    {item.type === 'course' ? <BookOpen className="w-3.5 h-3.5" /> : <Video className="w-3.5 h-3.5" />}
                                  </div>
                                  <div className="flex-1 space-y-0.5 min-w-0">
                                    <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">{item.type === 'course' ? 'Treinamento' : 'Vídeo Novo'}</p>
                                    <h5 className="text-xs font-bold text-slate-800 line-clamp-1 truncate">{item.title}</h5>
                                    <p className="text-[11px] text-slate-500 leading-normal">{item.detail}</p>
                                    <span className="text-[9px] text-slate-400 block font-mono">
                                      {new Date(item.createdAt).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })}
                                    </span>
                                  </div>
                                </div>
                              );
                            })
                          ) : (
                            <div className="p-8 text-center text-xs text-slate-450 font-medium">
                              Nenhuma novidade recente disponível.
                            </div>
                          )}
                        </div>

                        {/* Footer */}
                        <div className="p-2 border-t border-slate-100 text-center bg-slate-50/30">
                          <p className="text-[9px] text-slate-450 font-medium select-none">Bem-vindo ao Mugen Prints!</p>
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>

              {isAdmin && (
                <div className="flex items-center gap-2">
                  {activeTab === 'cursos' ? (
                    <button
                      onClick={() => {
                        setEditingCourse(null);
                        setIsCourseModalOpen(true);
                      }}
                      className="w-full sm:w-auto py-2.5 px-5 text-xs font-bold text-white bg-black hover:bg-slate-800 rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
                      id="add-course-nav-btn"
                    >
                      <Plus className="w-4 h-4" /> Criar Curso
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setEditingVideo(null);
                        setIsVideoModalOpen(true);
                      }}
                      className="w-full sm:w-auto py-2.5 px-5 text-xs font-bold text-white bg-black hover:bg-slate-800 rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
                      id="add-video-nav-btn"
                    >
                      <Plus className="w-4 h-4" /> Vincular Vídeo
                    </button>
                  )}
                </div>
              )}

            </div>
          </div>
        </div>
      </header>

      {/* Main Container Stage */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8" id="primary-layout-container">
        
        {/* Top Overview Cards Statistics dashboard (hidden inside lesson view to save space) */}
        {!viewingCourse && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="stats-dashboard-grid">
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3.5 text-left">
              <div className="p-2.5 bg-slate-100 text-slate-800 rounded-xl border border-slate-200">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Cursos Ativos</span>
                <span className="text-xl font-bold font-mono text-slate-900" id="stat-courses-count">{totalCourses}</span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3.5 text-left">
              <div className="p-2.5 bg-slate-100 text-slate-800 rounded-xl border border-slate-200">
                <Play className="w-5 h-5 fill-current" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Aulas</span>
                <span className="text-xl font-bold font-mono text-slate-900" id="stat-lessons-count">{totalLessons}</span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3.5 text-left">
              <div className="p-2.5 bg-slate-100 text-slate-800 rounded-xl border border-slate-200">
                <CheckCircle className="w-5 h-5 animate-pulse text-emerald-600" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Aulas Concluídas</span>
                <span className="text-xl font-bold font-mono text-slate-900" id="stat-completed-count">{completedLessonsInActiveCourses}</span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3.5 text-left">
              <div className="p-2.5 bg-slate-100 text-slate-800 rounded-xl border border-slate-200">
                <Video className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Vídeos de Mídia</span>
                <span className="text-xl font-bold font-mono text-slate-900" id="stat-videos-count">{totalVideos}</span>
              </div>
            </div>
          </div>
        )}

        {/* Dynamic active page render area */}
        <div className="py-2" id="canvas-active-tab-container">
          {activeTab === 'cursos' ? (
            viewingCourse ? (
              // Inside Lecture detail viewing page
              <CourseDetailView
                course={viewingCourse}
                onBack={() => setViewingCourse(null)}
                completedLessons={completedLessons}
                onToggleComplete={handleToggleLessonComplete}
                isAdmin={isAdmin && !simulateStudentView}
              />
            ) : (
              // Standard Courses Cards Listings
              <div className="space-y-6">
                {/* Visual Header */}
                <div className="flex items-center justify-between">
                  <div className="text-left">
                    <h2 className="text-lg font-bold text-slate-900 tracking-tight" id="courses-sec-title">Catálogo de Cursos Criados</h2>
                    <p className="text-xs text-slate-500">Clique em qualquer curso para assistir às aulas inclusas na ementa.</p>
                  </div>
                </div>

                {/* Search query input and Category filter dropdown */}
                <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 bg-white p-3.5 border border-slate-200 rounded-2xl shadow-2xs" id="course-list-filter-controls">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Pesquisar cursos por título, conteúdo ou descrição..."
                      value={courseSearchQuery}
                      onChange={(e) => setCourseSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-8 py-2 text-xs bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl transition-all font-medium text-slate-700 outline-hidden"
                      id="course-search-field"
                    />
                    {courseSearchQuery && (
                      <button
                        onClick={() => {
                          setCourseSearchQuery('');
                          triggerToast('Pesquisa limpa!', 'info');
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 font-bold text-xs"
                        title="Limpar Termo"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="w-full md:w-56 shrink-0">
                    <select
                      value={selectedCourseCategory}
                      onChange={(e) => {
                        setSelectedCourseCategory(e.target.value);
                        triggerToast(e.target.value === 'all' ? 'Exibindo todas as categorias!' : `Filtrando por: ${e.target.value}`, 'info');
                      }}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl cursor-pointer font-medium text-slate-600 outline-hidden"
                      id="course-category-filter"
                    >
                      <option value="all">📁 Todas as Categorias</option>
                      {categories.map((cat, index) => (
                        <option key={index} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {displayedCourses.length === 0 ? (
                  <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-200 p-8 flex flex-col items-center justify-center shadow-xs">
                    <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 mb-3 block">
                      <BookOpen className="w-6 h-6 animate-pulse" />
                    </div>
                    {courses.length > 0 ? (
                      // Search matched nothing fallback
                      <div className="space-y-4">
                        <div>
                          <h3 className="text-base font-semibold text-slate-800">
                            Nenhum curso correspondente encontrado
                          </h3>
                          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                            Não encontramos nenhum curso com os termos ou filtros de categorias selecionados no momento. Tente limpar o filtro.
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            setCourseSearchQuery('');
                            setSelectedCourseCategory('all');
                            triggerToast('Filtros redefinidos!', 'info');
                          }}
                          className="px-4 py-2 text-xs font-bold text-slate-900 bg-slate-100 hover:bg-slate-250 transition-all rounded-xl mx-auto cursor-pointer"
                        >
                          Limpar Filtros e Ver Todos
                        </button>
                      </div>
                    ) : (
                      // Catalog is actually fully empty
                      <>
                        <h3 className="text-base font-semibold text-slate-800">
                          {courses.length === 0 ? "Você não possui cursos criados" : "Nenhum curso publicado no momento"}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1 max-w-sm text-center leading-relaxed">
                          {courses.length === 0 
                            ? "Dê o pontapé inicial adicionando seu primeiro treinamento técnico. Você poderá organizar ementas compostas de múltiplos vídeos ou leituras teóricas."
                            : "O administrador está preparando novos treinamentos incríveis que estarão disponíveis para você em breve! Fique atento."}
                        </p>
                        {isAdmin && courses.length === 0 && (
                          <button
                            onClick={() => {
                              setEditingCourse(null);
                              setIsCourseModalOpen(true);
                            }}
                            className="mt-5 px-5 py-2.5 text-xs font-bold text-white bg-black hover:bg-slate-850 transition-colors rounded-xl flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
                            id="courses-empty-add-btn"
                          >
                            <Plus className="w-4 h-4" /> Criar Meu Primeiro Curso
                          </button>
                        )}
                      </>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" id="courses-grid">
                    {displayedCourses.map((course) => (
                      <div key={course.id}>
                        <CourseCard
                          course={course}
                          onView={(selected) => setViewingCourse(selected)}
                          onEdit={handleEditCourseTrigger}
                          onDelete={handleDeleteCourse}
                          isAdmin={isAdmin && !simulateStudentView}
                          completedLessons={completedLessons}
                          isFavorite={favoriteCourseIds.includes(course.id)}
                          onToggleFavorite={handleToggleFavorite}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          ) : activeTab === 'favoritos' ? (
            <div className="space-y-6">
              {/* Visual Header */}
              <div className="text-left">
                <h2 className="text-lg font-bold text-slate-900 tracking-tight" id="favorites-sec-title">Meus Favoritos</h2>
                <p className="text-xs text-slate-500">Acesse com rapidez todos os seus treinamentos salvos na plataforma.</p>
              </div>

              {courses.filter(course => favoriteCourseIds.includes(course.id)).length === 0 ? (
                <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-200 p-8 flex flex-col items-center justify-center shadow-xs">
                  <div className="w-12 h-12 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-500 mb-3 block">
                    <Heart className="w-6 h-6 animate-pulse fill-current" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-800">Sua lista de favoritos está vazia</h3>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm text-center leading-relaxed">
                    Marque com um coração os cursos do catálogo que deseja salvar para ver nesta aba especial.
                  </p>
                  <button
                    onClick={() => setActiveTab('cursos')}
                    className="mt-5 px-5 py-2.5 text-xs font-bold text-white bg-black hover:bg-slate-850 transition-colors rounded-xl flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer animate-fade-in"
                  >
                    Explorar Catálogo de Cursos
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" id="favorites-courses-grid">
                  {courses
                    .filter(course => favoriteCourseIds.includes(course.id))
                    .map((course) => (
                      <div key={course.id}>
                        <CourseCard
                          course={course}
                          onView={(selected) => {
                            setViewingCourse(selected);
                            setActiveTab('cursos'); // To switch naturally to the active courses view mode
                          }}
                          onEdit={handleEditCourseTrigger}
                          onDelete={handleDeleteCourse}
                          isAdmin={isAdmin && !simulateStudentView}
                          completedLessons={completedLessons}
                          isFavorite={true}
                          onToggleFavorite={handleToggleFavorite}
                        />
                      </div>
                    ))}
                </div>
              )}
            </div>
          ) : activeTab === 'videos' ? (
            // Social network videos gallery loop page
            <div className="space-y-6">
              <div className="text-left">
                <h2 className="text-lg font-bold text-gray-900" id="videos-sec-title">Feed de Vídeos e Reels Publicados</h2>
                <p className="text-xs text-gray-400">Visualize as produções postadas no YouTube, Instagram, TikTok, etc. através do player embutido.</p>
              </div>

              <VideoGallery
                videos={displayedVideos}
                onEdit={handleEditVideoTrigger}
                onDelete={handleDeleteVideo}
                onAddTrigger={() => {
                  setEditingVideo(null);
                  setIsVideoModalOpen(true);
                }}
                isAdmin={isAdmin}
              />
            </div>
          ) : activeTab === 'ajuda' ? (
            // Help Forum Tab View
            <HelpForum
              categories={categories}
              isAdmin={isAdmin}
              questions={questions}
              onSaveQuestions={saveQuestionsToStorage}
            />
          ) : activeTab === 'admin' && isAdmin ? (
            // Admin Panel Tab View
            <AdminPanel
              courses={courses}
              videos={videos}
              categories={categories}
              onSaveCourses={saveCoursesToStorage}
              onSaveVideos={saveVideosToStorage}
              onSaveCategories={saveCategoriesToStorage}
              onEditCourse={(course) => handleEditCourseTrigger(course)}
              onDeleteCourse={(id) => {
                const course = courses.find(c => c.id === id);
                if (course) {
                  setDeleteConfirmation({
                    isOpen: true,
                    type: 'course',
                    id,
                    title: course.title
                  });
                }
              }}
              onEditVideo={handleEditVideoTrigger}
              onDeleteVideo={(id, e) => {
                if (e) e.stopPropagation();
                const video = videos.find(v => v.id === id);
                if (video) {
                  setDeleteConfirmation({
                    isOpen: true,
                    type: 'video',
                    id,
                    title: video.title
                  });
                }
              }}
              onAddCourse={() => {
                setEditingCourse(null);
                setIsCourseModalOpen(true);
              }}
              onAddVideo={() => {
                setEditingVideo(null);
                setIsVideoModalOpen(true);
              }}
              simulateStudentView={simulateStudentView}
              onToggleSimulateStudentView={setSimulateStudentView}
            />
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center max-w-md mx-auto my-12 space-y-5 shadow-xs" id="admin-restricted-view-fallback">
              <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center border border-rose-100 mx-auto">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-base font-bold text-slate-900 uppercase tracking-wider">Acesso Restrito</h2>
                <p className="text-xs text-slate-500 leading-relaxed">
                  O painel administrativo e as ferramentas de gerenciamento são restritos. Efetue a autenticação para acessar esses recursos.
                </p>
              </div>
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="w-full py-2.5 bg-black hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-all shadow-xs active:scale-[0.98] cursor-pointer"
              >
                🔐 Autenticar Novo Admin
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Course Save and Update wizard Modal */}
      <AnimatePresence>
        {isCourseModalOpen && (
          <AddCourseModal
            isOpen={isCourseModalOpen}
            onClose={() => {
              setIsCourseModalOpen(false);
              setEditingCourse(null);
            }}
            onSave={handleSaveCourse}
            editingCourse={editingCourse}
            categories={categories}
          />
        )}
      </AnimatePresence>

      {/* Video publish modal */}
      <AnimatePresence>
        {isVideoModalOpen && (
          <AddVideoModal
            isOpen={isVideoModalOpen}
            onClose={() => {
              setIsVideoModalOpen(false);
              setEditingVideo(null);
            }}
            onSave={handleSaveVideo}
            editingVideo={editingVideo}
            categories={categories}
          />
        )}
      </AnimatePresence>

      {/* Admin Login Modal */}
      <AnimatePresence>
        {isLoginModalOpen && (
          <AdminLoginModal
            isOpen={isLoginModalOpen}
            onClose={() => setIsLoginModalOpen(false)}
            onLoginSuccess={handleLoginSuccess}
          />
        )}
      </AnimatePresence>

      {/* Custom Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirmation?.isOpen && (
          <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100 text-left"
              id="confirm-delete-modal-panel"
            >
              <div className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div className="space-y-1.5 flex-1">
                    <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                      Confirmar Remoção
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Tem certeza de que deseja remover "{deleteConfirmation.title}"?
                    </p>
                    <p className="text-[11px] text-red-600 font-bold bg-red-50 border border-red-100 p-2.5 rounded-lg">
                      ⚠️ Esta ação é permanente e desvinculará todos os dados relacionados imediatamente.
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-4 mt-5 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setDeleteConfirmation(null)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
                    id="cancel-delete-btn"
                  >
                    Voltar / Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmDelete}
                    className="px-5 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
                    id="submit-delete-btn"
                  >
                    Confirmar Exclusão
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Premium Floating Toast Notifications Layer */}
      <div className="fixed bottom-6 right-6 z-55 flex flex-col gap-3 max-w-sm pointer-events-none" id="applet-toasts-portal">
        <AnimatePresence>
          {toasts.map(toast => {
            const isSuccess = toast.type === 'success';
            const isError = toast.type === 'error';
            const isInfo = toast.type === 'info';
            const isWarning = toast.type === 'warning';

            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, scale: 0.85, y: 50 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: -20, transition: { duration: 0.2 } }}
                className="pointer-events-auto bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-slate-200/80 flex items-start gap-3 w-80 text-left relative overflow-hidden"
                id={`toast-item-${toast.id}`}
              >
                {/* Visual Icon Accent */}
                <div className={`p-1.5 rounded-lg shrink-0 ${
                  isSuccess ? 'bg-emerald-50 text-emerald-600 border border-emerald-150' :
                  isError ? 'bg-rose-50 text-rose-600 border border-rose-150' :
                  isWarning ? 'bg-amber-50 text-amber-600 border border-amber-150' :
                  'bg-indigo-50 text-indigo-600 border border-indigo-150'
                }`}>
                  {isSuccess && <Sparkles className="w-4 h-4" />}
                  {isError && <AlertTriangle className="w-4 h-4" />}
                  {isWarning && <AlertTriangle className="w-4 h-4" />}
                  {isInfo && <Info className="w-4 h-4" />}
                </div>

                {/* Content */}
                <div className="flex-1 space-y-0.5 pr-2">
                  <h4 className="text-[11px] font-extrabold uppercase tracking-widest text-slate-450">
                    {isSuccess ? 'Sucesso' : isError ? 'Erro' : isWarning ? 'Atenção' : 'Aviso'}
                  </h4>
                  <p className="text-xs text-slate-700 leading-normal font-bold font-sans">
                    {toast.message}
                  </p>
                </div>

                {/* Dismiss Button */}
                <button
                  onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
                  className="text-slate-400 hover:text-slate-650 transition-colors absolute top-3 right-3 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>

                {/* Animated progress track line indicator */}
                <motion.div 
                  initial={{ width: '100%' }}
                  animate={{ width: '0%' }}
                  transition={{ duration: 4.5, ease: 'linear' }}
                  className={`absolute bottom-0 left-0 h-0.75 ${
                    isSuccess ? 'bg-emerald-500' :
                    isError ? 'bg-rose-500' :
                    isWarning ? 'bg-amber-500' :
                    'bg-indigo-600'
                  }`}
                />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
