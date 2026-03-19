import { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Play, Eye, Clock, Star } from 'lucide-react';
import { Video } from '../types';

interface VideoCarouselProps {
  videos: Video[];
  title: string;
  onVideoClick: (video: Video) => void;
  autoPlay?: boolean;
  featured?: boolean;
}

export default function VideoCarousel({ videos, title, onVideoClick, autoPlay = false, featured = false }: VideoCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (autoPlay && featured) {
      intervalRef.current = window.setInterval(() => {
        setCurrentIndex(prev => (prev + 1) % videos.length);
      }, 5000);
      return () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
      };
    }
  }, [autoPlay, featured, videos.length]);

  const scroll = (direction: 'left' | 'right') => {
    if (featured) {
      setCurrentIndex(prev => {
        if (direction === 'right') return (prev + 1) % videos.length;
        return prev === 0 ? videos.length - 1 : prev - 1;
      });
    } else if (scrollRef.current) {
      const scrollAmount = 320;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  const formatViews = (n: number) => {
    if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
    if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
    return n.toString();
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days === 0) return "Aujourd'hui";
    if (days === 1) return 'Hier';
    if (days < 7) return `Il y a ${days} jours`;
    if (days < 30) return `Il y a ${Math.floor(days / 7)} sem.`;
    return `Il y a ${Math.floor(days / 30)} mois`;
  };

  if (featured && videos.length > 0) {
    const video = videos[currentIndex];
    return (
      <div className="relative mb-8">
        <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
          <Star className="text-yellow-400" size={24} />
          {title}
        </h2>
        <div className="relative h-[400px] md:h-[500px] rounded-2xl overflow-hidden group">
          <img
            src={video.thumbnail}
            alt={video.title}
            className="w-full h-full object-cover transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
          
          {/* Content */}
          <div className="absolute bottom-0 left-0 right-0 p-8">
            {video.isNew && (
              <span className="inline-block px-3 py-1 bg-red-600 text-white text-xs font-bold rounded-full mb-3 animate-pulse">
                🔥 NOUVEAU
              </span>
            )}
            <h3 className="text-3xl md:text-4xl font-bold text-white mb-3">{video.title}</h3>
            <p className="text-gray-300 text-sm md:text-base mb-4 max-w-2xl">{video.description}</p>
            <div className="flex items-center gap-4 mb-4">
              <div className="flex items-center gap-2">
                <img src={video.creatorAvatar} alt="" className="w-8 h-8 rounded-full" />
                <span className="text-white font-medium">{video.creatorName}</span>
              </div>
              <span className="flex items-center gap-1 text-gray-300"><Eye size={16} />{formatViews(video.views)} vues</span>
              <span className="flex items-center gap-1 text-gray-300"><Clock size={16} />{video.duration}</span>
              <span className="px-2 py-0.5 bg-white/20 rounded text-white text-xs">{video.category}</span>
            </div>
            <button
              onClick={() => onVideoClick(video)}
              className="flex items-center gap-2 px-8 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-red-900/50 hover:scale-105"
            >
              <Play size={20} fill="white" /> Regarder maintenant
            </button>
          </div>

          {/* Navigation */}
          <button onClick={() => scroll('left')} className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-black/50 hover:bg-black/80 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all">
            <ChevronLeft size={28} />
          </button>
          <button onClick={() => scroll('right')} className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-black/50 hover:bg-black/80 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all">
            <ChevronRight size={28} />
          </button>

          {/* Dots */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
            {videos.slice(0, 8).map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={`w-2.5 h-2.5 rounded-full transition-all ${i === currentIndex ? 'bg-red-500 w-8' : 'bg-white/40 hover:bg-white/60'}`}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-white">{title}</h2>
        <div className="flex gap-2">
          <button onClick={() => scroll('left')} className="w-9 h-9 bg-gray-800 hover:bg-gray-700 rounded-full flex items-center justify-center text-white transition-colors">
            <ChevronLeft size={20} />
          </button>
          <button onClick={() => scroll('right')} className="w-9 h-9 bg-gray-800 hover:bg-gray-700 rounded-full flex items-center justify-center text-white transition-colors">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="flex gap-4 overflow-x-auto scrollbar-hide pb-2" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
        {videos.map(video => (
          <div
            key={video.id}
            onClick={() => onVideoClick(video)}
            className="flex-shrink-0 w-[300px] cursor-pointer group"
          >
            <div className="relative rounded-xl overflow-hidden mb-2">
              <img
                src={video.thumbnail}
                alt={video.title}
                className="w-full h-[170px] object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                <Play className="text-white opacity-0 group-hover:opacity-100 transition-opacity" size={48} fill="white" />
              </div>
              <span className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/80 rounded text-white text-xs font-medium">{video.duration}</span>
              {video.isNew && (
                <span className="absolute top-2 left-2 px-2 py-0.5 bg-red-600 rounded text-white text-xs font-bold animate-pulse">NOUVEAU</span>
              )}
              {video.views >= 5000 && (
                <span className="absolute top-2 right-2 px-2 py-0.5 bg-green-600 rounded text-white text-xs font-bold">💰 Monétisé</span>
              )}
            </div>
            <h3 className="text-white font-medium text-sm line-clamp-2 group-hover:text-red-400 transition-colors">{video.title}</h3>
            <div className="flex items-center gap-2 mt-1">
              <img src={video.creatorAvatar} alt="" className="w-5 h-5 rounded-full" />
              <span className="text-gray-400 text-xs">{video.creatorName}</span>
            </div>
            <div className="flex items-center gap-3 mt-1 text-gray-500 text-xs">
              <span>{formatViews(video.views)} vues</span>
              <span>{timeAgo(video.uploadDate)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
