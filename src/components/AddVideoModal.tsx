import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { X, Play, Info, Link as LinkIcon, Youtube, Video, Image as ImageIcon } from 'lucide-react';
import { SocialVideo, PlatformType } from '../types';
import { detectPlatform, getYouTubeThumbnail, getVimeoId } from '../utils/video';

interface AddVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (video: SocialVideo) => void;
  editingVideo?: SocialVideo | null;
  categories: string[];
}

const PLATFORM_OPTIONS: { value: PlatformType; label: string; color: string }[] = [
  { value: 'youtube', label: 'YouTube', color: 'bg-red-50 text-red-700 border-red-200' },
  { value: 'instagram', label: 'Instagram', color: 'bg-pink-50 text-pink-700 border-pink-200' },
  { value: 'tiktok', label: 'TikTok', color: 'bg-gray-50 text-gray-800 border-gray-200' },
  { value: 'vimeo', label: 'Vimeo', color: 'bg-sky-50 text-sky-700 border-sky-200' },
  { value: 'other', label: 'Outro / MP4', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
];

export default function AddVideoModal({ isOpen, onClose, onSave, editingVideo, categories }: AddVideoModalProps) {
  const [title, setTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [platform, setPlatform] = useState<PlatformType>('youtube');
  const [description, setDescription] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [urlMessage, setUrlMessage] = useState('');
  const [isReleased, setIsReleased] = useState(true);
  const [category, setCategory] = useState(categories[0] || 'Outros');

  useEffect(() => {
    if (editingVideo) {
      setTitle(editingVideo.title);
      setVideoUrl(editingVideo.videoUrl);
      setPlatform(editingVideo.platform);
      setDescription(editingVideo.description || '');
      setThumbnailUrl(editingVideo.thumbnailUrl || '');
      setIsReleased(editingVideo.isReleased !== false);
      setCategory(editingVideo.category || (categories[0] || 'Outros'));
      setUrlMessage('');
    } else {
      setTitle('');
      setVideoUrl('');
      setPlatform('youtube');
      setDescription('');
      setThumbnailUrl('');
      setIsReleased(true);
      setCategory(categories[0] || 'Outros');
      setUrlMessage('');
    }
  }, [editingVideo, isOpen, categories]);

  // Handle auto-detect of platform on URL change
  const handleUrlChange = (url: string) => {
    setVideoUrl(url);
    if (url.trim()) {
      const detected = detectPlatform(url);
      setPlatform(detected);
      
      // Guide message and auto-capa extraction based on platform
      if (detected === 'youtube') {
        const ytThumb = getYouTubeThumbnail(url);
        if (ytThumb) {
          setThumbnailUrl(ytThumb);
        }
        setUrlMessage('Detectado link do YouTube. Capa do vídeo carregada automaticamente!');
      } else if (detected === 'vimeo') {
        const vId = getVimeoId(url);
        if (vId) {
          setUrlMessage('Identificando informações do Vimeo...');
          fetch(`https://vimeo.com/api/v2/video/${vId}.json`)
            .then(res => res.json())
            .then(data => {
              if (data && data[0] && data[0].thumbnail_large) {
                setThumbnailUrl(data[0].thumbnail_large);
                setUrlMessage('Detectado link do Vimeo. Capa do vídeo carregada automaticamente!');
              } else {
                setUrlMessage('Link do Vimeo identificado.');
              }
            })
            .catch(() => {
              setUrlMessage('Link do Vimeo identificado. Insira a capa personalizada se desejar.');
            });
        } else {
          setUrlMessage('Link do Vimeo identificado.');
        }
      } else if (detected === 'instagram') {
        setUrlMessage('Link de publicação do Instagram. Insira o link da imagem de capa abaixo!');
      } else if (detected === 'tiktok') {
        setUrlMessage('Vídeo do TikTok detectado. Insira o link da imagem de capa abaixo!');
      } else {
        setUrlMessage('');
      }
    } else {
      setUrlMessage('');
    }
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !videoUrl.trim()) return;

    const videoData: SocialVideo = {
      id: editingVideo?.id || crypto.randomUUID(),
      title: title.trim(),
      videoUrl: videoUrl.trim(),
      platform,
      description: description.trim() || undefined,
      thumbnailUrl: thumbnailUrl.trim() || undefined,
      createdAt: editingVideo?.createdAt || new Date().toISOString(),
      isReleased,
      category,
      views: editingVideo?.views || Math.floor(Math.random() * 1200) + 180,
    };

    onSave(videoData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        id="add-video-container"
        className="relative w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-2">
            <Play className="w-5 h-5 text-black fill-black" id="video-play-icon" />
            <h2 className="text-lg font-bold text-slate-900" id="add-video-title">
              {editingVideo ? 'Editar Vídeo das Redes' : 'Adicionar Vídeo Publicado'}
            </h2>
          </div>
          <button 
            onClick={onClose}
            className="p-2 transition-colors rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
            aria-label="Fecar modal"
            id="close-video-modal-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-left" id="add-video-form">
          <div>
            <label className="block mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-700" id="video-label-title">
              Título do Vídeo ou Legenda Curta
            </label>
            <input
              type="text"
              required
              placeholder="Ex: 5 Dicas fundamentais de UX Design que postei"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-black/5 focus:border-black text-sm"
              id="video-input-title"
            />
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Play className="w-4 h-4 text-indigo-600" /> Origem do Vídeo
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-1">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1" id="video-label-url-opt">🔗 Opção A: Link da Web</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-400 pointer-events-none">
                    <LinkIcon className="w-3.5 h-3.5" />
                  </span>
                  <input
                    type="text"
                    placeholder="https://youtube.com/..."
                    value={videoUrl.startsWith('data:') ? '' : videoUrl}
                    onChange={(e) => handleUrlChange(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-black/5 focus:border-black text-xs"
                    id="video-input-url"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1">💻 Opção B: Enviar do Computador</label>
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        if (typeof reader.result === 'string') {
                          setVideoUrl(reader.result);
                          setPlatform('other');
                          setThumbnailUrl('https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=120&auto=format&fit=crop&q=40');
                          setUrlMessage('✓ Vídeo carregado do computador!');
                          console.log("Vídeo do computador carregado!");
                        }
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="w-full text-xs text-slate-500 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[10px] file:font-semibold file:bg-slate-200 file:text-slate-700 hover:file:bg-slate-300 cursor-pointer"
                  id="video-file-upload-input"
                />
              </div>
            </div>
            
            {urlMessage && (
              <p className="mt-2 text-xs text-slate-850 flex items-center gap-1.5 font-bold bg-slate-100 border border-slate-200 px-3 py-2 rounded-lg">
                <Info className="w-4 h-4 text-slate-700 shrink-0" /> {urlMessage}
              </p>
            )}
          </div>

          <div>
            <label className="block mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-700" id="video-label-thumbnail">
              Capa do Vídeo (URL de imagem da capa)
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                <ImageIcon className="w-4 h-4" />
              </span>
              <input
                type="url"
                placeholder="Insira link da imagem de capa (carregado automaticamente para YouTube e Vimeo)"
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-black/5 focus:border-black text-sm"
                id="video-input-thumbnail"
              />
            </div>
            {thumbnailUrl && (
              <div className="mt-2.5 flex items-center gap-3 p-2 bg-slate-50 border border-slate-200 rounded-xl" id="video-thumbnail-preview-bar">
                <img 
                  src={thumbnailUrl} 
                  alt="Prévia da capa" 
                  className="w-16 h-10 object-cover rounded-lg border border-slate-200 shrink-0"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=120&auto=format&fit=crop&q=40';
                  }}
                />
                <div className="text-[11px] text-slate-500 leading-normal">
                  <span className="font-bold text-slate-700 block">✓ Pré-visualização da Capa Detectada</span>
                  Esta imagem será exibida como a capa oficial do seu cartão de vídeo.
                </div>
              </div>
            )}
          </div>

          {/* Platform Display / Selector */}
          <div>
            <label className="block mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
              Plataforma Identificada
            </label>
            <div className="grid grid-cols-5 gap-1.5" id="platform-tags-container">
              {PLATFORM_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPlatform(opt.value)}
                  className={`py-1.5 px-1 text-[11px] font-bold text-center rounded-lg border transition-all cursor-pointer ${
                    platform === opt.value
                      ? `${opt.color} font-bold scale-102 border-current shadow-2xs`
                      : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                  }`}
                  id={`tag-platform-${opt.value}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Category selection and Draft release block */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">Categoria do Vídeo</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white cursor-pointer"
                  id="select-video-category"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">Status de Liberação</label>
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="checkbox-video-released"
                    checked={isReleased}
                    onChange={(e) => setIsReleased(e.target.checked)}
                    className="w-4 h-4 text-black border-slate-300 rounded focus:ring-black cursor-pointer"
                  />
                  <label htmlFor="checkbox-video-released" className="text-xs font-semibold text-slate-700 cursor-pointer select-none">
                    {isReleased ? "✓ Público no Canal" : "🔒 Rascunho Privado"}
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="block mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-700" id="video-label-desc">
              Comentários / Descrição Adicional (Opcional)
            </label>
            <textarea
              rows={3}
              placeholder="Escreva insights adicionais sobre essa postagem ou o que quis compartilhar com sua rede social..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-black/5 focus:border-black text-sm resize-none"
              id="video-textarea-desc"
            />
          </div>

          {/* Footer controls */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 bg-white">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-500 transition-colors bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:text-slate-700 cursor-pointer"
              id="video-cancel-btn"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!title.trim() || !videoUrl.trim()}
              className="px-5 py-2.5 text-sm font-bold text-white bg-black hover:bg-slate-800 disabled:opacity-40 transition-colors rounded-xl flex items-center gap-1.5 shadow-sm cursor-pointer"
              id="video-submit-btn"
            >
              {editingVideo ? 'Salvar Edição' : 'Adicionar Vídeo'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
