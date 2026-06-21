import { PlatformType } from '../types';

export function detectPlatform(url: string): PlatformType {
  const normUrl = url.toLowerCase().trim();
  if (normUrl.includes('youtube.com') || normUrl.includes('youtu.be')) {
    return 'youtube';
  }
  if (normUrl.includes('vimeo.com')) {
    return 'vimeo';
  }
  if (normUrl.includes('tiktok.com')) {
    return 'tiktok';
  }
  if (normUrl.includes('instagram.com')) {
    return 'instagram';
  }
  return 'other';
}

export function getEmbedUrl(url: string): { embedUrl: string | null; platform: PlatformType } {
  const platform = detectPlatform(url);
  const trimmedUrl = url.trim();

  try {
    if (platform === 'youtube') {
      let videoId: string | null = null;
      
      // Match query params (watch?v=...)
      if (trimmedUrl.includes('watch?v=')) {
        const parts = trimmedUrl.split('v=');
        if (parts[1]) {
          videoId = parts[1].split('&')[0];
        }
      } 
      // Match short urls (youtu.be/...)
      else if (trimmedUrl.includes('youtu.be/')) {
        const parts = trimmedUrl.split('youtu.be/');
        if (parts[1]) {
          videoId = parts[1].split('?')[0];
        }
      } 
      // Match shorts (youtube.com/shorts/...)
      else if (trimmedUrl.includes('/shorts/')) {
        const parts = trimmedUrl.split('/shorts/');
        if (parts[1]) {
          videoId = parts[1].split('?')[0];
        }
      }
      // Already embed url
      else if (trimmedUrl.includes('/embed/')) {
        return { embedUrl: trimmedUrl, platform };
      }

      if (videoId) {
        return { 
          embedUrl: `https://www.youtube.com/embed/${videoId}?autoplay=0&rel=0`, 
          platform 
        };
      }
    }

    if (platform === 'vimeo') {
      // https://vimeo.com/123456789
      const match = trimmedUrl.match(/vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/([^\/]*)\/videos\/|album\/(\d+)\/video\/|video\/|)(\d+)(?:$|\/|\?)/);
      if (match && match[3]) {
        return { 
          embedUrl: `https://player.vimeo.com/video/${match[3]}?h=0&badge=0&autopause=0&player_id=0&app_id=58479`, 
          platform 
        };
      }
    }

    if (platform === 'instagram') {
      // Append /embed/ to play on iframe or embed nicely
      const cleanUrl = trimmedUrl.split('?')[0];
      const ending = cleanUrl.endsWith('/') ? '' : '/';
      return { 
        embedUrl: `${cleanUrl}${ending}embed`, 
        platform 
      };
    }

    if (platform === 'tiktok') {
      // Regular TikTok embeds require Javascript. We can use embed representation if possible 
      // or standard video frame or fall back to native tik tok embedding
      // Let's create an elegant fallback for TikTok inside our player
      return { embedUrl: trimmedUrl, platform };
    }

    // Direct video link (mp4, webm, etc)
    if (trimmedUrl.match(/\.(mp4|webm|ogg|quicktime)/i)) {
      return { embedUrl: trimmedUrl, platform: 'other' };
    }

  } catch (e) {
    console.error('Failed to parse video url', e);
  }

  return { embedUrl: trimmedUrl, platform };
}

export function getYouTubeThumbnail(url: string): string | null {
  if (!url) return null;
  const decoded = getEmbedUrl(url);
  if (decoded.platform === 'youtube' && decoded.embedUrl) {
    const match = decoded.embedUrl.match(/\/embed\/([^?]+)/);
    if (match && match[1]) {
      return `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg`;
    }
  }
  return null;
}

export function getVimeoId(url: string): string | null {
  const match = url.trim().match(/vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/([^\/]*)\/videos\/|album\/(\d+)\/video\/|video\/|)(\d+)(?:$|\/|\?)/);
  return match && match[3] ? match[3] : null;
}

