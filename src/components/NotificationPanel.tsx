import { Bell, CheckCheck, X, Play, DollarSign, Crown, TrendingUp } from 'lucide-react';
import { Notification } from '../types';

interface NotificationPanelProps {
  notifications: Notification[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onClose: () => void;
  onVideoClick?: (videoId: string) => void;
}

export default function NotificationPanel({ notifications, onMarkRead, onMarkAllRead, onClose, onVideoClick }: NotificationPanelProps) {
  const unreadCount = notifications.filter(n => !n.read).length;

  const getIcon = (type: string) => {
    switch (type) {
      case 'new_video': return <Play size={16} className="text-red-400" />;
      case 'payment': return <DollarSign size={16} className="text-green-400" />;
      case 'subscription': return <Crown size={16} className="text-purple-400" />;
      case 'milestone': return <TrendingUp size={16} className="text-yellow-400" />;
      default: return <Bell size={16} className="text-blue-400" />;
    }
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `Il y a ${mins} min`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `Il y a ${hours}h`;
    const days = Math.floor(hours / 24);
    return `Il y a ${days}j`;
  };

  return (
    <div className="absolute top-14 right-0 w-96 bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl z-50 overflow-hidden">
      <div className="p-4 border-b border-gray-700 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell size={18} className="text-white" />
          <h3 className="text-white font-bold">Notifications</h3>
          {unreadCount > 0 && (
            <span className="px-2 py-0.5 bg-red-600 text-white text-xs font-bold rounded-full">{unreadCount}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button onClick={onMarkAllRead} className="text-gray-400 hover:text-white text-xs flex items-center gap-1 transition-colors">
              <CheckCheck size={14} /> Tout lire
            </button>
          )}
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="max-h-96 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <Bell size={32} className="mx-auto mb-2 opacity-50" />
            <p>Aucune notification</p>
          </div>
        ) : (
          notifications.map(notif => (
            <div
              key={notif.id}
              onClick={() => {
                onMarkRead(notif.id);
                if (notif.videoId && onVideoClick) {
                  onVideoClick(notif.videoId);
                }
              }}
              className={`flex gap-3 p-4 border-b border-gray-800 cursor-pointer transition-colors ${
                notif.read ? 'bg-transparent hover:bg-gray-800/50' : 'bg-gray-800/30 hover:bg-gray-800/60'
              }`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                notif.read ? 'bg-gray-800' : 'bg-gray-700'
              }`}>
                {getIcon(notif.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium ${notif.read ? 'text-gray-400' : 'text-white'}`}>{notif.title}</p>
                <p className="text-gray-500 text-xs mt-0.5 line-clamp-2">{notif.message}</p>
                <p className="text-gray-600 text-xs mt-1">{timeAgo(notif.date)}</p>
              </div>
              {!notif.read && (
                <div className="w-2.5 h-2.5 bg-red-500 rounded-full flex-shrink-0 mt-1.5" />
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
