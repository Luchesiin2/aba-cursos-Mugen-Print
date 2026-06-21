import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, Search, Trash2, Edit2, Video, Youtube, 
  Instagram, ExternalLink, RefreshCw, Eye, MessageSquare 
} from 'lucide-react';
import { SocialVideo, PlatformType } from '../types';
import { getEmbedUrl, getYouTubeThumbnail } from '../utils/video';

interface VideoGalleryProps {
  videos: SocialVideo[];
  onEdit: (video: SocialVideo) => void;
  onDelete: (id: string) => void;
  onAddTrigger: () => void;
  isAdmin?: boolean;
}

const PLATFORM_ICONS: Record<PlatformType, React.ReactNode> = {
  youtube: <Youtube className="w-5 h-5 text-red-500 fill-red-500" />,
  instagram: <Instagram className="w-5 h-5 text-pink-500" />,
  vimeo: <Video className="w-5 h-5 text-sky-500" />,
  tiktok: <Video className="w-5 h-5 text-zinc-900" />,
  other: <Video className="w-5 h-5 text-indigo-500" />
};

const PLATFORM_LABELS: Record<PlatformType, string> = {
  youtube: 'YouTube',
  instagram: 'Instagram',
  vimeo: 'Vimeo',
  tiktok: 'TikTok',
  other: 'Vídeo/Outro'
};

const GRADIENTS = [
  'from-indigo-500 to-purple-600',
  'from-pink-500 to-rose-500',
  'from-blue-500 to-cyan-500',
  'from-emerald-400 to-teal-600',
  'from-amber-400 to-orange-500',
];

export default function VideoGallery({ videos, onEdit, onDelete, onAddTrigger, isAdmin = false }: VideoGalleryProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformType | 'all'>('all');
  const [activePlayVideo, setActivePlayVideo] = useState<SocialVideo | null>(null);

  // Filtered videos
  const filteredVideos = videos.filter((vid) => {
    const matchesSearch = 
      vid.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (vid.description && vid.description.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesPlatform = selectedPlatform === 'all' || vid.platform === selectedPlatform;
    
    return matchesSearch && matchesPlatform;
  });

  const getThumbnail = (vid: SocialVideo, index: number) => {
    // If there is an explicit custom thumbnail/cover URL, display it
    if (vid.thumbnailUrl) {
      return vid.thumbnailUrl;
    }
    // If it's YouTube, try to extract dynamic HQ thumbnail
    if (vid.platform === 'youtube') {
      const ytThumb = getYouTubeThumbnail(vid.videoUrl);
      if (ytThumb) return ytThumb;
    }
    // Fallback beautiful generative gradient illustration based on index
    return null;
  };

  const getEmbedInfo = (video: SocialVideo) => {
    return getEmbedUrl(video.videoUrl);
  };
  return (
    <div className="space-y-6" id="video-gallery-component">
      {/* Controls Bar (Search, Platforms filters, Add CTA) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Buscar por título ou descrição..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-black focus:border-black text-sm"
            id="video-gallery-search"
          />
        </div>

        {/* Platforms Segmented Control */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none" id="platform-filter-bar">
          <button
            onClick={() => setSelectedPlatform('all')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer border ${
              selectedPlatform === 'all'
                ? 'bg-black text-white border-black'
                : 'bg-white text-slate-600 border-slate-205 hover:bg-slate-50'
            }`}
            id="filter-platform-all"
          >
            Todos
          </button>
          {(['youtube', 'instagram', 'tiktok', 'vimeo', 'other'] as PlatformType[]).map((plat) => (
            <button
              key={plat}
              onClick={() => setSelectedPlatform(plat)}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors capitalize flex items-center gap-1.5 cursor-pointer border whitespace-nowrap ${
                selectedPlatform === plat
                  ? 'bg-black text-white border-black'
                  : 'bg-white text-slate-600 border-slate-205 hover:bg-slate-50'
              }`}
              id={`filter-platform-${plat}`}
            >
              {PLATFORM_LABELS[plat]}
            </button>
          ))}
        </div>
      </div>

      {/* Videos Layout Grid */}
      {filteredVideos.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-200 flex flex-col items-center justify-center p-6">
          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-800 mb-3 border border-slate-200">
            <Video className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900" id="no-videos-title">Nenhum vídeo encontrado</h3>
          <p className="text-xs text-slate-500 mt-1.5 max-w-sm">
            {searchTerm || selectedPlatform !== 'all' 
              ? 'Tente mudar os termos de busca ou remover os filtros aplicados.' 
              : 'Você ainda não possui vídeos postados. Adicione links de postagens do YouTube, Instagram, TikTok para exibi-los aqui!'}
          </p>
          {(!searchTerm && selectedPlatform === 'all' && isAdmin) && (
            <button
              onClick={onAddTrigger}
              className="mt-4 px-5 py-2.5 text-xs font-bold text-white bg-black hover:bg-slate-800 transition-colors rounded-xl flex items-center gap-1.5 shadow-sm cursor-pointer"
              id="no-video-add-btn"
            >
              <Play className="w-3 h-3 fill-current" /> Adicionar Primeiro Vídeo
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" id="video-grid-layout">
          {filteredVideos.map((video, idx) => {
            const ytThumb = getThumbnail(video, idx);
            const gradientClass = GRADIENTS[idx % GRADIENTS.length];
            
            return (
              <motion.div
                key={video.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="group bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col h-full hover:border-black transition-all"
                id={`video-card-${video.id}`}
              >
                {/* Thumbnail Layer with Hover Player CTA */}
                <div className="relative aspect-video w-full overflow-hidden bg-slate-900 group-hover:shadow-xs transition-shadow">
                  {ytThumb ? (
                    <img 
                      src={ytThumb} 
                      alt={video.title} 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-103"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className={`w-full h-full bg-gradient-to-br ${gradientClass} flex flex-col items-center justify-center p-6 text-center text-white relative`}>
                      <div className="absolute top-2 left-2 bg-black/20 backdrop-blur-xs rounded-md text-[10px] font-semibold tracking-wide px-2 py-0.5">
                        {PLATFORM_LABELS[video.platform]}
                      </div>
                      <BiGVideoIcon platform={video.platform} />
                      <p className="text-[10px] font-mono tracking-wider uppercase opacity-40 mt-1">REDE SOCIAL</p>
                    </div>
                  )}

                  {/* Play Overlay Hover effect */}
                  <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      onClick={() => setActivePlayVideo(video)}
                      className="px-4 py-2 text-xs font-bold text-slate-900 bg-white hover:bg-slate-100 rounded-lg shadow-xs transition-transform hover:scale-103 flex items-center gap-1.5 cursor-pointer"
                      id={`play-trigger-${video.id}`}
                    >
                      <Play className="w-3.5 h-3.5 fill-current" /> Assistir
                    </button>
                    <a
                      href={video.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 bg-black/60 hover:bg-black/85 text-white rounded-lg border border-white/15 transition-transform hover:scale-103 cursor-pointer"
                      title="Abrir no app original"
                      id={`external-link-video-${video.id}`}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  {/* Little platform icon badge */}
                  <div className="absolute bottom-2 right-2 bg-white rounded-full p-1.5 shadow-2xs border border-slate-200">
                    {PLATFORM_ICONS[video.platform]}
                  </div>
                </div>

                {/* Content info wrapper */}
                <div className="p-4 flex-1 flex flex-col justify-between text-left">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 line-clamp-2 leading-snug hover:text-black transition-colors" id={`video-title-${video.id}`}>
                      {video.title}
                    </h4>
                    {video.description && (
                      <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed" id={`video-desc-${video.id}`}>
                        {video.description}
                      </p>
                    )}
                  </div>

                   {/* Action buttons footer */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 font-mono">
                      Postado em: {new Date(video.createdAt).toLocaleDateString('pt-BR')}
                    </span>
                    
                    {isAdmin && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => onEdit(video)}
                          className="p-1 px-2 text-[10px] font-semibold text-slate-500 hover:text-black hover:bg-slate-100 rounded-md transition-colors flex items-center gap-1 cursor-pointer"
                          id={`edit-video-${video.id}`}
                        >
                          <Edit2 className="w-3 h-3" /> Editar
                        </button>
                        <button
                          onClick={() => onDelete(video.id)}
                          className="p-1 px-2 text-[10px] font-semibold text-slate-400 hover:text-red-600 hover:bg-red-50/50 rounded-md transition-colors flex items-center gap-1 cursor-pointer"
                          id={`delete-video-${video.id}`}
                        >
                          <Trash2 className="w-3 h-3" /> Excluir
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Modern Overlay Interactive Video Player Theatre Dialog */}
      <AnimatePresence>
        {activePlayVideo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`relative w-full ${
                (activePlayVideo.platform === 'instagram' || 
                 activePlayVideo.platform === 'tiktok' || 
                 activePlayVideo.videoUrl.toLowerCase().includes('/shorts/'))
                  ? 'max-w-md' 
                  : 'max-w-4xl'
              } bg-zinc-900 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh] text-white border border-zinc-800`}
              id="theatre-player-container"
            >
              {/* Theatre Header */}
              <div className="flex items-center justify-between p-4 bg-zinc-950/80 border-b border-zinc-800">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-zinc-800 rounded-lg">
                    {PLATFORM_ICONS[activePlayVideo.platform]}
                  </div>
                  <div className="text-left">
                    <span className="text-[10px] text-zinc-400 font-mono uppercase tracking-widest">{PLATFORM_LABELS[activePlayVideo.platform]}</span>
                    <h3 className="text-sm font-bold text-zinc-100 line-clamp-1">{activePlayVideo.title}</h3>
                  </div>
                </div>

                <button 
                  onClick={() => setActivePlayVideo(null)}
                  className="px-3.5 py-1.5 text-xs font-bold transition-colors rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700 cursor-pointer"
                  aria-label="Minimizar tocador"
                  id="close-theatre-btn"
                >
                  Fechar
                </button>
              </div>

              {/* Player Canvas Area */}
              <div className="flex-1 bg-black flex items-center justify-center min-h-[300px] sm:min-h-[460px] relative p-4">
                {activePlayVideo.platform === 'tiktok' ? (
                  // Since TikTok embeds are heavy/restricted, show fallback instructions or embed player
                  <div className="text-center p-8 max-w-sm flex flex-col items-center">
                    <Video className="w-12 h-12 text-zinc-500 mb-3" />
                    <p className="text-sm text-zinc-200">Vídeo do TikTok</p>
                    <p className="text-xs text-zinc-400 mt-2 text-center leading-relaxed">
                      Os embeds do TikTok funcionam melhor abrindo a publicação diretamente devido às restrições de navegadores ou se preferir clique abaixo para abrir no app nativo.
                    </p>
                    <div className="mt-6 flex flex-col items-center gap-2.5 w-full">
                      <a
                        href={activePlayVideo.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full px-5 py-2.5 text-xs font-bold bg-white text-black hover:bg-gray-100 rounded-xl transition-all inline-flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                      >
                        <ExternalLink className="w-4 h-4" /> Abrir no TikTok
                      </a>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(activePlayVideo.videoUrl);
                        }}
                        className="w-full px-4 py-2.5 text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl transition-all cursor-pointer"
                      >
                        Copiar Link do Vídeo
                      </button>
                    </div>
                  </div>
                ) : activePlayVideo.platform === 'other' && activePlayVideo.videoUrl.match(/\.(mp4|webm)/i) ? (
                  // Native HTML5 Player
                  <video 
                    src={activePlayVideo.videoUrl} 
                    controls 
                    autoPlay
                    className="w-full max-h-[480px] object-contain rounded-xl"
                  />
                ) : (
                  // Standard Iframe Player for YouTube, Vimeo, Instagram with explicit adaptive aspect ratio wrapper
                  <div className={`w-full relative shadow-2xl rounded-2xl overflow-hidden bg-black border border-zinc-800 ${
                    (activePlayVideo.platform === 'instagram' || 
                     activePlayVideo.videoUrl.toLowerCase().includes('/shorts/'))
                      ? 'max-w-[340px] aspect-[9/16]'
                      : 'w-full aspect-video'
                  }`}>
                    <iframe
                      src={getEmbedInfo(activePlayVideo).embedUrl || ''}
                      title={activePlayVideo.title}
                      className="absolute inset-0 w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      referrerPolicy="no-referrer"
                      id="theatre-iframe-element"
                    />
                  </div>
                )}
              </div>

              {/* Theatre Footer (Description / Extra Action Links) */}
              {activePlayVideo.description && (
                <div className="p-5 bg-zinc-950/90 border-t border-zinc-800 text-left">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Comentário</span>
                  <p className="text-xs text-zinc-300 leading-relaxed max-w-3xl whitespace-pre-line">{activePlayVideo.description}</p>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Simple Helper Component
function BiGVideoIcon({ platform }: { platform: PlatformType }) {
  if (platform === 'youtube') return <Youtube className="w-10 h-10 text-white/90" />;
  if (platform === 'instagram') return <Instagram className="w-10 h-10 text-white/90" />;
  return <Video className="w-10 h-10 text-white/95 stroke-1" />;
}
