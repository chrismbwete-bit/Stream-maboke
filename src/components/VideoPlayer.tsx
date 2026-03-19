import { useState, useEffect } from 'react';
import { X, ThumbsUp, ThumbsDown, Share2, Eye, Clock, Send, MessageCircle, DollarSign, TrendingUp, BookmarkPlus } from 'lucide-react';
import { Video } from '../types';

interface VideoPlayerProps {
  video: Video;
  onClose: () => void;
  onLike: (id: string) => void;
  onComment: (id: string, text: string) => void;
  onIncrementViews: (id: string) => void;
  isSubscribed: boolean;
  isLoggedIn: boolean;
  onOpenAuth: () => void;
}

export default function VideoPlayer({ video, onClose, onLike, onComment, onIncrementViews, isSubscribed, isLoggedIn, onOpenAuth }: VideoPlayerProps) {
  const [commentText, setCommentText] = useState('');
  const [liked, setLiked] = useState(false);
  const [showPaymentInfo, setShowPaymentInfo] = useState(false);

  useEffect(() => {
    onIncrementViews(video.id);
  }, [video.id, onIncrementViews]);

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
    return `Il y a ${Math.floor(days / 7)} sem.`;
  };

  const handleLike = () => {
    if (!isLoggedIn) { onOpenAuth(); return; }
    if (!liked) {
      onLike(video.id);
      setLiked(true);
    }
  };

  const handleComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) { onOpenAuth(); return; }
    if (commentText.trim()) {
      onComment(video.id, commentText);
      setCommentText('');
    }
  };

  if (!isSubscribed && !isLoggedIn) {
    return (
      <div className="fixed inset-0 z-40 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-gray-900 rounded-2xl p-8 max-w-md w-full text-center border border-gray-700">
          <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white">
            <X size={24} />
          </button>
          <div className="w-20 h-20 bg-red-600/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Eye size={40} className="text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Contenu réservé aux abonnés</h2>
          <p className="text-gray-400 mb-6">Connectez-vous et souscrivez à un abonnement pour accéder à toutes les vidéos de nos créateurs.</p>
          <button onClick={onOpenAuth} className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-colors">
            Se connecter / S'inscrire
          </button>
          <button onClick={onClose} className="w-full mt-3 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-xl transition-colors">
            Fermer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-40 bg-black/95 overflow-y-auto">
      <div className="max-w-6xl mx-auto p-4">
        {/* Close button */}
        <div className="flex justify-end mb-4">
          <button onClick={onClose} className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-xl text-white transition-colors">
            <X size={18} /> Fermer
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main video area */}
          <div className="lg:col-span-2">
            {/* Video placeholder */}
            <div className="relative aspect-video bg-gray-900 rounded-2xl overflow-hidden mb-4">
              <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <div className="w-20 h-20 bg-red-600/90 rounded-full flex items-center justify-center hover:bg-red-700 cursor-pointer transition-colors hover:scale-110">
                  <svg className="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              </div>
              <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
                <div className="bg-black/60 rounded-lg px-3 py-1">
                  <span className="text-white text-sm">{video.duration}</span>
                </div>
                {!isSubscribed && (
                  <div className="bg-yellow-600/90 rounded-lg px-3 py-1">
                    <span className="text-white text-sm font-medium">Aperçu gratuit</span>
                  </div>
                )}
              </div>
            </div>

            {/* Video info */}
            <h1 className="text-2xl font-bold text-white mb-2">{video.title}</h1>
            
            <div className="flex flex-wrap items-center gap-4 mb-4 text-sm text-gray-400">
              <span className="flex items-center gap-1"><Eye size={16} />{formatViews(video.views)} vues</span>
              <span className="flex items-center gap-1"><Clock size={16} />{timeAgo(video.uploadDate)}</span>
              <span className="px-2 py-0.5 bg-gray-800 rounded text-gray-300">{video.category}</span>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3 mb-6">
              <button onClick={handleLike} className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${liked ? 'bg-red-600 text-white' : 'bg-gray-800 text-white hover:bg-gray-700'}`}>
                <ThumbsUp size={18} /> {video.likes + (liked ? 1 : 0)}
              </button>
              <button className="flex items-center gap-2 px-4 py-2 bg-gray-800 text-white rounded-xl hover:bg-gray-700 transition-colors">
                <ThumbsDown size={18} /> {video.dislikes}
              </button>
              <button className="flex items-center gap-2 px-4 py-2 bg-gray-800 text-white rounded-xl hover:bg-gray-700 transition-colors">
                <Share2 size={18} /> Partager
              </button>
              <button className="flex items-center gap-2 px-4 py-2 bg-gray-800 text-white rounded-xl hover:bg-gray-700 transition-colors">
                <BookmarkPlus size={18} /> Sauvegarder
              </button>
            </div>

            {/* Creator info */}
            <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-xl mb-6">
              <div className="flex items-center gap-3">
                <img src={video.creatorAvatar} alt="" className="w-12 h-12 rounded-full border-2 border-red-500" />
                <div>
                  <h3 className="text-white font-semibold">{video.creatorName}</h3>
                  <p className="text-gray-400 text-sm">Créateur vérifié ✓</p>
                </div>
              </div>
              <button className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-colors">
                S'abonner
              </button>
            </div>

            {/* Payment info for monetized videos */}
            {video.views >= 5000 && (
              <div className="mb-6">
                <button
                  onClick={() => setShowPaymentInfo(!showPaymentInfo)}
                  className="flex items-center gap-2 text-green-400 hover:text-green-300 font-medium transition-colors"
                >
                  <DollarSign size={18} />
                  Informations de monétisation
                  <TrendingUp size={16} />
                </button>
                {showPaymentInfo && (
                  <div className="mt-3 p-4 bg-green-900/20 border border-green-800 rounded-xl">
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <p className="text-green-400 text-2xl font-bold">${video.earnings}</p>
                        <p className="text-gray-400 text-sm">Revenus totaux</p>
                      </div>
                      <div>
                        <p className="text-green-400 text-2xl font-bold">{formatViews(video.views)}</p>
                        <p className="text-gray-400 text-sm">Vues monétisées</p>
                      </div>
                      <div>
                        <p className="text-green-400 text-2xl font-bold">$0.003</p>
                        <p className="text-gray-400 text-sm">Par vue</p>
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-green-800">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-gray-700 rounded-full h-2">
                          <div className="bg-green-500 h-2 rounded-full" style={{ width: `${Math.min(100, (video.views / 50000) * 100)}%` }} />
                        </div>
                        <span className="text-gray-400 text-xs">{formatViews(video.views)} / 50K vues</span>
                      </div>
                      <p className="text-gray-400 text-xs mt-2">✅ Seuil de 5000 vues atteint - Paiements activés pour l'auteur</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {video.views < 5000 && (
              <div className="mb-6 p-4 bg-yellow-900/20 border border-yellow-800 rounded-xl">
                <p className="text-yellow-400 text-sm flex items-center gap-2">
                  <TrendingUp size={16} />
                  {formatViews(video.views)} / 5000 vues — Encore {5000 - video.views} vues nécessaires pour activer la monétisation
                </p>
                <div className="mt-2 bg-gray-700 rounded-full h-2">
                  <div className="bg-yellow-500 h-2 rounded-full transition-all" style={{ width: `${(video.views / 5000) * 100}%` }} />
                </div>
              </div>
            )}

            {/* Description */}
            <div className="p-4 bg-gray-800/50 rounded-xl mb-6">
              <p className="text-gray-300 text-sm leading-relaxed">{video.description}</p>
              <div className="flex flex-wrap gap-2 mt-3">
                {video.tags.map(tag => (
                  <span key={tag} className="px-2 py-1 bg-gray-700 text-gray-300 text-xs rounded-lg">#{tag}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Comments sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-gray-800/50 rounded-xl p-4 sticky top-4">
              <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                <MessageCircle size={18} />
                Commentaires ({video.comments.length})
              </h3>

              {/* Add comment */}
              <form onSubmit={handleComment} className="mb-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={commentText}
                    onChange={e => setCommentText(e.target.value)}
                    placeholder={isLoggedIn ? "Ajouter un commentaire..." : "Connectez-vous pour commenter"}
                    className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-xl text-white text-sm placeholder-gray-400 focus:outline-none focus:border-red-500"
                  />
                  <button type="submit" className="px-3 py-2 bg-red-600 hover:bg-red-700 rounded-xl text-white transition-colors">
                    <Send size={16} />
                  </button>
                </div>
              </form>

              {/* Comments list */}
              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
                {video.comments.map(comment => (
                  <div key={comment.id} className="flex gap-3">
                    <img src={comment.avatar} alt="" className="w-8 h-8 rounded-full flex-shrink-0" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-white text-sm font-medium">{comment.username}</span>
                        <span className="text-gray-500 text-xs">{timeAgo(comment.date)}</span>
                      </div>
                      <p className="text-gray-300 text-sm">{comment.text}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <button className="text-gray-500 hover:text-white text-xs flex items-center gap-1">
                          <ThumbsUp size={12} /> {comment.likes}
                        </button>
                        <button className="text-gray-500 hover:text-white text-xs">Répondre</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
