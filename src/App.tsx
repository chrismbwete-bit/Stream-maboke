import { useState, useMemo } from 'react';
import {
  Search, Bell, Menu, X, Home, Compass, TrendingUp, Clock, Crown,
  Video as VideoIcon, LogOut, User, BarChart3, ChevronDown, Filter, Flame,
  Shield, Wallet, Key
} from 'lucide-react';
import { useAppStore } from './store/useStore';
import { Video } from './types';
import AuthModal from './components/AuthModal';
import VideoCarousel from './components/VideoCarousel';
import VideoPlayer from './components/VideoPlayer';
import SubscriptionModal from './components/SubscriptionModal';
import NotificationPanel from './components/NotificationPanel';
import CreatorDashboard from './components/CreatorDashboard';
import AdminPanel from './components/AdminPanel';

const CATEGORIES = ['Tout', 'Divertissement', 'Cinéma', 'Comédie', 'Musique'];

export default function App() {
  const {
    currentUser, videos, notifications, payments, tokens, walletTransactions,
    login, register, logout, resetPassword,
    subscribe, incrementViews, likeVideo,
    markNotificationRead, markAllNotificationsRead, addComment,
    generateTokens, deleteToken,
    processPaymentToWallet, processAllPayments, getAllCreators,
    requestWithdrawal, getCreatorTransactions,
  } = useAppStore();

  const [showAuth, setShowAuth] = useState(false);
  const [showSubscription, setShowSubscription] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tout');
  const [currentPage, setCurrentPage] = useState<'home' | 'explore' | 'trending' | 'new'>('home');

  const isLoggedIn = !!currentUser;
  const isSubscribed = currentUser?.isSubscribed || false;
  const isAdmin = currentUser?.role === 'admin';
  const isCreator = currentUser?.isCreator || currentUser?.role === 'creator';
  const unreadNotifs = notifications.filter(n => !n.read).length;

  const filteredVideos = useMemo(() => {
    let result = [...videos];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(v =>
        v.title.toLowerCase().includes(q) ||
        v.creatorName.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q) ||
        v.tags.some(t => t.toLowerCase().includes(q))
      );
    }
    if (selectedCategory !== 'Tout') {
      result = result.filter(v => v.category === selectedCategory);
    }
    return result;
  }, [videos, searchQuery, selectedCategory]);

  const newVideos = useMemo(() => videos.filter(v => v.isNew), [videos]);
  const trendingVideos = useMemo(() => [...videos].sort((a, b) => b.views - a.views).slice(0, 10), [videos]);
  const monetizedVideos = useMemo(() => videos.filter(v => v.views >= 5000), [videos]);

  const handleVideoClick = (video: Video) => {
    setSelectedVideo(video);
  };

  const handleNotifVideoClick = (videoId: string) => {
    const video = videos.find(v => v.id === videoId);
    if (video) {
      setSelectedVideo(video);
      setShowNotifications(false);
    }
  };

  const categorizedVideos = useMemo(() => {
    const cats: Record<string, Video[]> = {};
    filteredVideos.forEach(v => {
      if (!cats[v.category]) cats[v.category] = [];
      cats[v.category].push(v);
    });
    return cats;
  }, [filteredVideos]);

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-30 bg-gray-950/95 backdrop-blur-md border-b border-gray-800">
        <div className="flex items-center justify-between px-4 h-16">
          {/* Left */}
          <div className="flex items-center gap-3">
            <button onClick={() => setShowSidebar(!showSidebar)} className="lg:hidden p-2 hover:bg-gray-800 rounded-lg transition-colors">
              {showSidebar ? <X size={22} /> : <Menu size={22} />}
            </button>
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setCurrentPage('home')}>
              <div className="w-9 h-9 bg-gradient-to-br from-red-600 to-red-700 rounded-xl flex items-center justify-center">
                <VideoIcon className="text-white" size={20} />
              </div>
              <span className="text-xl font-bold hidden sm:block">
                Stream<span className="text-red-500">Verse</span>
              </span>
            </div>
          </div>

          {/* Search */}
          <div className="flex-1 max-w-xl mx-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Rechercher des vidéos, créateurs..."
                className="w-full pl-10 pr-4 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-white text-sm placeholder-gray-400 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all"
              />
            </div>
          </div>

          {/* Right */}
          <div className="flex items-center gap-2">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => {
                  if (!isLoggedIn) { setShowAuth(true); return; }
                  setShowNotifications(!showNotifications);
                  setShowUserMenu(false);
                }}
                className="relative p-2 hover:bg-gray-800 rounded-lg transition-colors"
              >
                <Bell size={20} />
                {unreadNotifs > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-600 text-white text-xs font-bold rounded-full flex items-center justify-center animate-pulse">
                    {unreadNotifs}
                  </span>
                )}
              </button>
              {showNotifications && (
                <NotificationPanel
                  notifications={notifications}
                  onMarkRead={markNotificationRead}
                  onMarkAllRead={markAllNotificationsRead}
                  onClose={() => setShowNotifications(false)}
                  onVideoClick={handleNotifVideoClick}
                />
              )}
            </div>

            {/* Subscription */}
            <button
              onClick={() => setShowSubscription(true)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-sm font-semibold rounded-xl transition-all"
            >
              <Crown size={16} />
              <span className="hidden md:inline">Premium</span>
            </button>

            {/* User */}
            {isLoggedIn ? (
              <div className="relative">
                <button
                  onClick={() => { setShowUserMenu(!showUserMenu); setShowNotifications(false); }}
                  className="flex items-center gap-2 p-1.5 hover:bg-gray-800 rounded-xl transition-colors"
                >
                  <img src={currentUser.avatar} alt="" className="w-8 h-8 rounded-full border-2 border-red-500" />
                  <span className="text-sm font-medium hidden md:block max-w-[100px] truncate">{currentUser.username}</span>
                  <ChevronDown size={14} className="hidden md:block text-gray-400" />
                </button>

                {showUserMenu && (
                  <div className="absolute top-12 right-0 w-72 bg-gray-900 border border-gray-700 rounded-xl shadow-2xl overflow-hidden z-50">
                    <div className="p-4 border-b border-gray-800">
                      <div className="flex items-center gap-3">
                        <img src={currentUser.avatar} alt="" className="w-10 h-10 rounded-full" />
                        <div>
                          <p className="text-white font-medium">{currentUser.username}</p>
                          <p className="text-gray-400 text-xs">{currentUser.email}</p>
                        </div>
                      </div>
                      <div className="mt-2 flex items-center gap-2 flex-wrap">
                        <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${
                          currentUser.subscriptionPlan === 'ultra' ? 'bg-amber-900/30 text-amber-400' :
                          currentUser.subscriptionPlan === 'premium' ? 'bg-purple-900/30 text-purple-400' :
                          currentUser.subscriptionPlan === 'basic' ? 'bg-blue-900/30 text-blue-400' :
                          'bg-gray-800 text-gray-400'
                        }`}>
                          {currentUser.subscriptionPlan.toUpperCase()}
                        </span>
                        {isCreator && (
                          <span className="px-2 py-0.5 text-xs rounded-full font-medium bg-red-900/30 text-red-400 flex items-center gap-1">
                            <Key size={10} /> CRÉATEUR
                          </span>
                        )}
                        {isAdmin && (
                          <span className="px-2 py-0.5 text-xs rounded-full font-medium bg-purple-900/30 text-purple-400 flex items-center gap-1">
                            <Shield size={10} /> ADMIN
                          </span>
                        )}
                      </div>
                      {/* Wallet balance for creators */}
                      {isCreator && (
                        <div className="mt-2 flex items-center gap-2 p-2 bg-green-900/20 rounded-lg border border-green-800/30">
                          <Wallet size={14} className="text-green-400" />
                          <span className="text-green-400 text-sm font-bold">${currentUser.walletBalance.toFixed(2)}</span>
                          <span className="text-gray-500 text-xs">Wallet</span>
                        </div>
                      )}
                    </div>
                    <div className="py-2">
                      <button onClick={() => { setShowUserMenu(false); setShowSubscription(true); }} className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-800 text-gray-300 hover:text-white transition-colors text-sm">
                        <Crown size={16} /> Mon abonnement
                      </button>
                      {isCreator && (
                        <button onClick={() => { setShowUserMenu(false); setShowDashboard(true); }} className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-800 text-gray-300 hover:text-white transition-colors text-sm">
                          <BarChart3 size={16} /> Tableau de bord
                        </button>
                      )}
                      {isCreator && (
                        <button onClick={() => { setShowUserMenu(false); setShowDashboard(true); }} className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-800 text-gray-300 hover:text-white transition-colors text-sm">
                          <Wallet size={16} className="text-green-400" /> Mon Wallet
                        </button>
                      )}
                      {isAdmin && (
                        <button onClick={() => { setShowUserMenu(false); setShowAdmin(true); }} className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-800 text-purple-400 hover:text-purple-300 transition-colors text-sm">
                          <Shield size={16} /> Administration
                        </button>
                      )}
                      <button className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-800 text-gray-300 hover:text-white transition-colors text-sm">
                        <User size={16} /> Mon profil
                      </button>
                    </div>
                    <div className="border-t border-gray-800 py-2">
                      <button onClick={() => { logout(); setShowUserMenu(false); }} className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-800 text-red-400 hover:text-red-300 transition-colors text-sm">
                        <LogOut size={16} /> Se déconnecter
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => setShowAuth(true)}
                className="flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-xl transition-colors"
              >
                <User size={16} />
                <span className="hidden sm:inline">Connexion</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Sidebar */}
      <aside className={`fixed top-16 left-0 bottom-0 w-56 bg-gray-950 border-r border-gray-800 z-20 transform transition-transform duration-300 ${showSidebar ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        <nav className="p-3 space-y-1">
          <button onClick={() => { setCurrentPage('home'); setShowSidebar(false); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${currentPage === 'home' ? 'bg-red-600/20 text-red-400' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
            <Home size={18} /> Accueil
          </button>
          <button onClick={() => { setCurrentPage('explore'); setShowSidebar(false); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${currentPage === 'explore' ? 'bg-red-600/20 text-red-400' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
            <Compass size={18} /> Explorer
          </button>
          <button onClick={() => { setCurrentPage('trending'); setShowSidebar(false); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${currentPage === 'trending' ? 'bg-red-600/20 text-red-400' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
            <TrendingUp size={18} /> Tendances
          </button>
          <button onClick={() => { setCurrentPage('new'); setShowSidebar(false); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${currentPage === 'new' ? 'bg-red-600/20 text-red-400' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
            <Flame size={18} /> Nouveautés
            {newVideos.length > 0 && (
              <span className="ml-auto px-1.5 py-0.5 bg-red-600 text-white text-xs rounded-full animate-pulse">{newVideos.length}</span>
            )}
          </button>

          <div className="pt-4 border-t border-gray-800 mt-4">
            <p className="px-3 text-gray-600 text-xs uppercase font-bold mb-2">Abonnement</p>
            <button onClick={() => setShowSubscription(true)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:bg-gray-800 hover:text-white transition-colors">
              <Crown size={18} className="text-amber-400" /> Premium
            </button>
          </div>

          {isLoggedIn && isCreator && (
            <div className="pt-4 border-t border-gray-800 mt-4">
              <p className="px-3 text-gray-600 text-xs uppercase font-bold mb-2">Créateur</p>
              <button onClick={() => setShowDashboard(true)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:bg-gray-800 hover:text-white transition-colors">
                <BarChart3 size={18} className="text-green-400" /> Dashboard
              </button>
              <button onClick={() => setShowDashboard(true)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:bg-gray-800 hover:text-white transition-colors">
                <Wallet size={18} className="text-green-400" /> Wallet
                <span className="ml-auto text-green-400 text-xs font-bold">${currentUser?.walletBalance.toFixed(2)}</span>
              </button>
            </div>
          )}

          {isLoggedIn && isAdmin && (
            <div className="pt-4 border-t border-gray-800 mt-4">
              <p className="px-3 text-gray-600 text-xs uppercase font-bold mb-2">Administration</p>
              <button onClick={() => setShowAdmin(true)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-purple-400 hover:bg-purple-900/20 hover:text-purple-300 transition-colors">
                <Shield size={18} /> Admin Panel
              </button>
            </div>
          )}

          {/* Subscription status */}
          {isLoggedIn && (
            <div className="mt-6 mx-3 p-3 bg-gray-800/50 rounded-xl border border-gray-700">
              <div className="flex items-center gap-2 mb-2">
                <Crown size={14} className={isSubscribed ? 'text-amber-400' : 'text-gray-500'} />
                <span className="text-xs font-medium text-gray-300">
                  Plan: {currentUser.subscriptionPlan.charAt(0).toUpperCase() + currentUser.subscriptionPlan.slice(1)}
                </span>
              </div>
              {isSubscribed && currentUser.subscriptionExpiry && (
                <p className="text-gray-500 text-xs">
                  Expire: {new Date(currentUser.subscriptionExpiry).toLocaleDateString('fr-FR')}
                </p>
              )}
              {!isSubscribed && (
                <button onClick={() => setShowSubscription(true)} className="w-full mt-2 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg transition-colors">
                  Passer Premium
                </button>
              )}
            </div>
          )}
        </nav>
      </aside>

      {/* Main content */}
      <main className="lg:ml-56 pt-16">
        <div className="p-4 md:p-6 lg:p-8">
          {/* Category filters */}
          <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none' }}>
            <Filter size={16} className="text-gray-400 flex-shrink-0" />
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  selectedCategory === cat
                    ? 'bg-red-600 text-white'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Home page */}
          {currentPage === 'home' && (
            <>
              {/* Featured carousel */}
              {newVideos.length > 0 && (
                <VideoCarousel
                  videos={newVideos.length >= 3 ? newVideos : [...newVideos, ...trendingVideos.slice(0, 5 - newVideos.length)]}
                  title="🔥 À la une"
                  onVideoClick={handleVideoClick}
                  autoPlay
                  featured
                />
              )}

              {/* New videos notification banner */}
              {newVideos.length > 0 && (
                <div className="mb-6 p-4 bg-gradient-to-r from-red-900/30 via-red-800/20 to-red-900/30 border border-red-800/50 rounded-xl flex items-center gap-3">
                  <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center animate-pulse">
                    <Flame size={20} className="text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-semibold">{newVideos.length} nouvelle{newVideos.length > 1 ? 's' : ''} vidéo{newVideos.length > 1 ? 's' : ''} publiée{newVideos.length > 1 ? 's' : ''} !</p>
                    <p className="text-red-300 text-sm">Découvrez les derniers contenus de vos créateurs favoris</p>
                  </div>
                  <button
                    onClick={() => setCurrentPage('new')}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-xl transition-colors"
                  >
                    Voir tout
                  </button>
                </div>
              )}

              {/* Trending */}
              <VideoCarousel videos={trendingVideos} title="📈 Tendances" onVideoClick={handleVideoClick} />

              {/* Monetized */}
              <VideoCarousel videos={monetizedVideos} title="💰 Vidéos monétisées (5000+ vues)" onVideoClick={handleVideoClick} />

              {/* By category */}
              {Object.entries(categorizedVideos).map(([cat, vids]) => (
                <VideoCarousel key={cat} videos={vids} title={`🎬 ${cat}`} onVideoClick={handleVideoClick} />
              ))}
            </>
          )}

          {/* Explore */}
          {currentPage === 'explore' && (
            <>
              <h1 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                <Compass className="text-red-500" size={32} />
                Explorer
              </h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredVideos.map(video => (
                  <div key={video.id} onClick={() => handleVideoClick(video)} className="cursor-pointer group">
                    <div className="relative rounded-xl overflow-hidden mb-2">
                      <img src={video.thumbnail} alt={video.title} className="w-full aspect-video object-cover group-hover:scale-105 transition-transform duration-300" />
                      <span className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/80 rounded text-white text-xs">{video.duration}</span>
                      {video.isNew && (
                        <span className="absolute top-2 left-2 px-2 py-0.5 bg-red-600 rounded text-white text-xs font-bold animate-pulse">NOUVEAU</span>
                      )}
                      {video.views >= 5000 && (
                        <span className="absolute top-2 right-2 px-2 py-0.5 bg-green-600 rounded text-white text-xs">💰</span>
                      )}
                    </div>
                    <h3 className="text-white text-sm font-medium line-clamp-2 group-hover:text-red-400 transition-colors">{video.title}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <img src={video.creatorAvatar} alt="" className="w-5 h-5 rounded-full" />
                      <span className="text-gray-400 text-xs">{video.creatorName}</span>
                    </div>
                    <p className="text-gray-500 text-xs mt-0.5">{video.views >= 1000 ? `${(video.views/1000).toFixed(1)}K` : video.views} vues</p>
                  </div>
                ))}
              </div>
              {filteredVideos.length === 0 && (
                <div className="text-center py-16">
                  <Search size={48} className="text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400 text-lg">Aucune vidéo trouvée</p>
                  <p className="text-gray-600 text-sm">Essayez d'autres termes de recherche</p>
                </div>
              )}
            </>
          )}

          {/* Trending */}
          {currentPage === 'trending' && (
            <>
              <h1 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                <TrendingUp className="text-red-500" size={32} />
                Tendances
              </h1>
              <div className="space-y-4">
                {trendingVideos.map((video, i) => (
                  <div key={video.id} onClick={() => handleVideoClick(video)} className="flex gap-4 p-4 bg-gray-800/30 rounded-xl cursor-pointer hover:bg-gray-800/60 transition-colors group">
                    <span className="text-4xl font-black text-gray-700 w-12 text-center flex-shrink-0">
                      {i + 1}
                    </span>
                    <div className="relative w-48 flex-shrink-0">
                      <img src={video.thumbnail} alt="" className="w-full aspect-video object-cover rounded-lg group-hover:scale-105 transition-transform" />
                      <span className="absolute bottom-1 right-1 px-1.5 py-0.5 bg-black/80 rounded text-white text-xs">{video.duration}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white font-medium group-hover:text-red-400 transition-colors line-clamp-2">{video.title}</h3>
                      <div className="flex items-center gap-2 mt-2">
                        <img src={video.creatorAvatar} alt="" className="w-5 h-5 rounded-full" />
                        <span className="text-gray-400 text-sm">{video.creatorName}</span>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-gray-500 text-sm">
                        <span>{video.views >= 1000 ? `${(video.views/1000).toFixed(1)}K` : video.views} vues</span>
                        <span>{video.category}</span>
                        {video.views >= 5000 && <span className="text-green-400">💰 ${video.earnings}</span>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* New */}
          {currentPage === 'new' && (
            <>
              <h1 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                <Flame className="text-red-500" size={32} />
                Nouveautés
              </h1>
              {newVideos.length > 0 ? (
                <>
                  <VideoCarousel videos={newVideos} title="🆕 Vidéos récentes" onVideoClick={handleVideoClick} featured autoPlay />
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-6">
                    {newVideos.map(video => (
                      <div key={video.id} onClick={() => handleVideoClick(video)} className="cursor-pointer group">
                        <div className="relative rounded-xl overflow-hidden mb-2">
                          <img src={video.thumbnail} alt={video.title} className="w-full aspect-video object-cover group-hover:scale-105 transition-transform duration-300" />
                          <span className="absolute top-2 left-2 px-3 py-1 bg-red-600 rounded-full text-white text-xs font-bold animate-pulse flex items-center gap-1">
                            <Flame size={12} /> NOUVEAU
                          </span>
                          <span className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/80 rounded text-white text-xs">{video.duration}</span>
                        </div>
                        <h3 className="text-white font-medium group-hover:text-red-400 transition-colors">{video.title}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <img src={video.creatorAvatar} alt="" className="w-5 h-5 rounded-full" />
                          <span className="text-gray-400 text-xs">{video.creatorName}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-16">
                  <Clock size={48} className="text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400 text-lg">Aucune nouvelle vidéo</p>
                  <p className="text-gray-600 text-sm">Revenez bientôt pour découvrir du nouveau contenu</p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <footer className="border-t border-gray-800 mt-12 p-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-8 h-8 bg-gradient-to-br from-red-600 to-red-700 rounded-lg flex items-center justify-center">
              <VideoIcon className="text-white" size={16} />
            </div>
            <span className="text-lg font-bold">Stream<span className="text-red-500">Verse</span></span>
          </div>
          <p className="text-gray-500 text-sm mb-2">La plateforme vidéo nouvelle génération</p>
          <p className="text-gray-600 text-xs">Seuil de monétisation : 5000 vues • Taux : $0.003/vue • Paiement direct aux créateurs via Wallet</p>
          <div className="flex justify-center gap-6 mt-4 text-gray-500 text-xs">
            <span>Conditions d'utilisation</span>
            <span>Politique de confidentialité</span>
            <span>Centre d'aide</span>
            <span>Contact</span>
          </div>
          <p className="text-gray-700 text-xs mt-4">© 2024 StreamVerse. Tous droits réservés.</p>
        </footer>
      </main>

      {/* Overlay for sidebar on mobile */}
      {showSidebar && (
        <div className="fixed inset-0 bg-black/50 z-10 lg:hidden" onClick={() => setShowSidebar(false)} />
      )}

      {/* Close dropdowns on outside click */}
      {(showUserMenu || showNotifications) && (
        <div className="fixed inset-0 z-[15]" onClick={() => { setShowUserMenu(false); setShowNotifications(false); }} />
      )}

      {/* Modals */}
      {showAuth && (
        <AuthModal
          onClose={() => setShowAuth(false)}
          onLogin={login}
          onRegister={register}
          onResetPassword={resetPassword}
        />
      )}

      {showSubscription && (
        <SubscriptionModal
          onClose={() => setShowSubscription(false)}
          onSubscribe={subscribe}
          currentPlan={currentUser?.subscriptionPlan || 'free'}
          isLoggedIn={isLoggedIn}
          onOpenAuth={() => { setShowSubscription(false); setShowAuth(true); }}
        />
      )}

      {selectedVideo && (
        <VideoPlayer
          video={selectedVideo}
          onClose={() => setSelectedVideo(null)}
          onLike={likeVideo}
          onComment={addComment}
          onIncrementViews={incrementViews}
          isSubscribed={isSubscribed}
          isLoggedIn={isLoggedIn}
          onOpenAuth={() => { setSelectedVideo(null); setShowAuth(true); }}
        />
      )}

      {showDashboard && currentUser && isCreator && (
        <CreatorDashboard
          videos={videos}
          payments={payments}
          currentUser={currentUser}
          walletTransactions={walletTransactions}
          onClose={() => setShowDashboard(false)}
          onRequestWithdrawal={requestWithdrawal}
          getCreatorTransactions={getCreatorTransactions}
        />
      )}

      {showAdmin && isAdmin && (
        <AdminPanel
          tokens={tokens}
          payments={payments}
          creators={getAllCreators()}
          onClose={() => setShowAdmin(false)}
          onGenerateTokens={generateTokens}
          onDeleteToken={deleteToken}
          onProcessPayment={processPaymentToWallet}
          onProcessAllPayments={processAllPayments}
        />
      )}
    </div>
  );
}
