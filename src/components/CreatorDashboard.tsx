import { useState } from 'react';
import {
  DollarSign, Eye, TrendingUp, Video, BarChart3, ArrowUpRight,
  Clock, CheckCircle, AlertCircle, X, Wallet, Smartphone,
  ArrowDownCircle, ArrowUpCircle, Key, Phone
} from 'lucide-react';
import { Video as VideoType, PaymentRecord, WalletTransaction, User } from '../types';

interface CreatorDashboardProps {
  videos: VideoType[];
  payments: PaymentRecord[];
  currentUser: User;
  walletTransactions: WalletTransaction[];
  onClose: () => void;
  onRequestWithdrawal: (amount: number, phone: string, method: string) => { success: boolean; message: string };
  getCreatorTransactions: (userId: string) => WalletTransaction[];
}

export default function CreatorDashboard({
  videos, payments, currentUser, walletTransactions,
  onClose, onRequestWithdrawal, getCreatorTransactions
}: CreatorDashboardProps) {
  void walletTransactions; // referenced via getCreatorTransactions
  const [activeTab, setActiveTab] = useState<'overview' | 'wallet' | 'payments'>('overview');
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawPhone, setWithdrawPhone] = useState(currentUser.phoneNumber || '');
  const [withdrawMethod, setWithdrawMethod] = useState('Orange Money');
  const [withdrawMsg, setWithdrawMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const monetizedVideos = videos.filter(v => v.views >= 5000);
  const totalEarnings = monetizedVideos.reduce((sum, v) => sum + v.earnings, 0);
  const totalViews = videos.reduce((sum, v) => sum + v.views, 0);
  const pendingPayments = payments.filter(p => p.status === 'pending' || p.status === 'processing');
  const paidPayments = payments.filter(p => p.status === 'paid');
  const myTransactions = getCreatorTransactions(currentUser.id);

  const formatViews = (n: number) => {
    if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
    if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
    return n.toString();
  };

  const statusColors: Record<string, string> = {
    paid: 'bg-green-900/30 text-green-400 border-green-800',
    processing: 'bg-blue-900/30 text-blue-400 border-blue-800',
    pending: 'bg-yellow-900/30 text-yellow-400 border-yellow-800',
  };

  const statusIcons: Record<string, React.ReactNode> = {
    paid: <CheckCircle size={14} />,
    processing: <Clock size={14} />,
    pending: <AlertCircle size={14} />,
  };

  const statusLabels: Record<string, string> = {
    paid: 'Payé',
    processing: 'En cours',
    pending: 'En attente',
  };

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(withdrawAmount);
    const result = onRequestWithdrawal(amount, withdrawPhone, withdrawMethod);
    setWithdrawMsg({ text: result.message, type: result.success ? 'success' : 'error' });
    if (result.success) {
      setWithdrawAmount('');
      setTimeout(() => {
        setShowWithdraw(false);
        setWithdrawMsg(null);
      }, 2000);
    }
  };

  const MOBILE_MONEY_OPTIONS = [
    { name: 'Orange Money', color: 'orange', icon: '🟠' },
    { name: 'MTN Mobile Money', color: 'yellow', icon: '🟡' },
    { name: 'Airtel Money', color: 'red', icon: '🔴' },
    { name: 'M-Pesa', color: 'green', icon: '🟢' },
    { name: 'Wave', color: 'blue', icon: '🔵' },
    { name: 'Free Money', color: 'cyan', icon: '🟣' },
  ];

  return (
    <div className="fixed inset-0 z-40 bg-black/95 overflow-y-auto">
      <div className="max-w-6xl mx-auto p-4 md:p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <BarChart3 className="text-red-500" size={32} />
              Tableau de bord créateur
            </h1>
            <p className="text-gray-400 mt-1">Gérez vos vidéos, revenus et wallet</p>
          </div>
          <button onClick={onClose} className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-xl text-white transition-colors">
            <X size={18} /> Fermer
          </button>
        </div>

        {/* Token status */}
        <div className="mb-6 p-4 bg-gray-800/50 rounded-xl border border-gray-700 flex items-center gap-3">
          <Key className={currentUser.isTokenValidated ? 'text-green-400' : 'text-yellow-400'} size={20} />
          <div className="flex-1">
            <p className="text-white text-sm font-medium">
              {currentUser.isTokenValidated
                ? '✅ Jeton validé — Vous pouvez publier des vidéos'
                : '⚠️ Jeton non validé — Contactez l\'admin pour obtenir un code jeton'
              }
            </p>
            {currentUser.tokenCode && (
              <p className="text-gray-500 text-xs mt-0.5 font-mono">Jeton: {currentUser.tokenCode}</p>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-gray-800/50 p-1 rounded-xl w-fit">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'overview' ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            <BarChart3 size={16} /> Vue d'ensemble
          </button>
          <button
            onClick={() => setActiveTab('wallet')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'wallet' ? 'bg-green-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            <Wallet size={16} /> Wallet
          </button>
          <button
            onClick={() => setActiveTab('payments')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'payments' ? 'bg-amber-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            <DollarSign size={16} /> Paiements
          </button>
        </div>

        {/* ==================== OVERVIEW TAB ==================== */}
        {activeTab === 'overview' && (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <div className="bg-gradient-to-br from-green-900/30 to-green-800/10 border border-green-800/50 rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <Wallet className="text-green-400" size={24} />
                  <ArrowUpRight className="text-green-400" size={16} />
                </div>
                <p className="text-3xl font-bold text-white">${currentUser.walletBalance.toFixed(2)}</p>
                <p className="text-green-400 text-sm mt-1">Solde Wallet</p>
              </div>

              <div className="bg-gradient-to-br from-blue-900/30 to-blue-800/10 border border-blue-800/50 rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <Eye className="text-blue-400" size={24} />
                  <ArrowUpRight className="text-blue-400" size={16} />
                </div>
                <p className="text-3xl font-bold text-white">{formatViews(totalViews)}</p>
                <p className="text-blue-400 text-sm mt-1">Vues totales</p>
              </div>

              <div className="bg-gradient-to-br from-purple-900/30 to-purple-800/10 border border-purple-800/50 rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <Video className="text-purple-400" size={24} />
                  <span className="text-purple-400 text-sm font-medium">{monetizedVideos.length}/{videos.length}</span>
                </div>
                <p className="text-3xl font-bold text-white">{monetizedVideos.length}</p>
                <p className="text-purple-400 text-sm mt-1">Vidéos monétisées</p>
              </div>

              <div className="bg-gradient-to-br from-amber-900/30 to-amber-800/10 border border-amber-800/50 rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <TrendingUp className="text-amber-400" size={24} />
                  <span className="text-amber-400 text-sm font-medium">$0.003/vue</span>
                </div>
                <p className="text-3xl font-bold text-white">${totalEarnings.toFixed(2)}</p>
                <p className="text-amber-400 text-sm mt-1">Revenus totaux estimés</p>
              </div>
            </div>

            {/* Videos Performance */}
            <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Video size={20} className="text-red-500" />
                Performance des vidéos
              </h2>
              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                {videos.sort((a, b) => b.views - a.views).map(video => (
                  <div key={video.id} className="flex items-center gap-3 p-3 bg-gray-900/50 rounded-lg hover:bg-gray-900 transition-colors">
                    <img src={video.thumbnail} alt="" className="w-20 h-12 object-cover rounded-lg flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate">{video.title}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-gray-400 text-xs flex items-center gap-1">
                          <Eye size={12} /> {formatViews(video.views)}
                        </span>
                        {video.views >= 5000 ? (
                          <span className="text-green-400 text-xs font-medium">${video.earnings}</span>
                        ) : (
                          <span className="text-yellow-400 text-xs">{((video.views / 5000) * 100).toFixed(0)}% vers monétisation</span>
                        )}
                      </div>
                      <div className="mt-1 bg-gray-700 rounded-full h-1.5">
                        <div
                          className={`h-1.5 rounded-full transition-all ${video.views >= 5000 ? 'bg-green-500' : 'bg-yellow-500'}`}
                          style={{ width: `${Math.min(100, (video.views / 5000) * 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* ==================== WALLET TAB ==================== */}
        {activeTab === 'wallet' && (
          <div className="space-y-6">
            {/* Wallet balance card */}
            <div className="bg-gradient-to-r from-green-900/40 via-emerald-900/30 to-teal-900/40 rounded-2xl p-8 border border-green-700/50 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="relative">
                <div className="flex items-center gap-3 mb-2">
                  <Wallet className="text-green-400" size={28} />
                  <h2 className="text-xl font-bold text-white">Mon Wallet</h2>
                </div>
                <p className="text-5xl font-black text-white mt-4">${currentUser.walletBalance.toFixed(2)}</p>
                <p className="text-green-400 text-sm mt-2">Solde disponible</p>

                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => setShowWithdraw(true)}
                    className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition-all shadow-lg"
                  >
                    <Smartphone size={18} /> Retrait Mobile Money
                  </button>
                </div>
              </div>
            </div>

            {/* Withdrawal modal */}
            {showWithdraw && (
              <div className="bg-gray-800/80 rounded-xl p-6 border border-green-700/50">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <Smartphone className="text-green-400" size={20} />
                  Retrait via Mobile Money
                </h3>
                <form onSubmit={handleWithdraw} className="space-y-4">
                  {/* Mobile money method */}
                  <div>
                    <label className="text-gray-300 text-sm mb-2 block">Service Mobile Money</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {MOBILE_MONEY_OPTIONS.map(option => (
                        <button
                          key={option.name}
                          type="button"
                          onClick={() => setWithdrawMethod(option.name)}
                          className={`flex items-center gap-2 p-3 rounded-lg border text-sm font-medium transition-all ${
                            withdrawMethod === option.name
                              ? 'bg-green-900/30 border-green-500 text-green-400'
                              : 'bg-gray-900/50 border-gray-700 text-gray-400 hover:border-gray-500'
                          }`}
                        >
                          <span>{option.icon}</span>
                          <span className="text-xs">{option.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Phone number */}
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="tel"
                      placeholder="Numéro de téléphone (ex: +243 XXX XXX XXX)"
                      value={withdrawPhone}
                      onChange={e => setWithdrawPhone(e.target.value)}
                      required
                      className="w-full pl-10 pr-4 py-3 bg-gray-900 border border-gray-600 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
                    />
                  </div>

                  {/* Amount */}
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="number"
                      step="0.01"
                      min="1"
                      max={currentUser.walletBalance}
                      placeholder={`Montant (max: $${currentUser.walletBalance.toFixed(2)})`}
                      value={withdrawAmount}
                      onChange={e => setWithdrawAmount(e.target.value)}
                      required
                      className="w-full pl-10 pr-4 py-3 bg-gray-900 border border-gray-600 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
                    />
                  </div>

                  {/* Quick amounts */}
                  <div className="flex gap-2">
                    {[10, 25, 50, 100].map(amt => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setWithdrawAmount(Math.min(amt, currentUser.walletBalance).toString())}
                        className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-white text-xs rounded-lg transition-colors"
                      >
                        ${amt}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setWithdrawAmount(currentUser.walletBalance.toFixed(2))}
                      className="px-3 py-1.5 bg-green-900/30 hover:bg-green-900/50 text-green-400 text-xs rounded-lg transition-colors border border-green-800"
                    >
                      Tout
                    </button>
                  </div>

                  {withdrawMsg && (
                    <div className={`p-3 rounded-lg text-sm ${
                      withdrawMsg.type === 'success'
                        ? 'bg-green-900/50 text-green-400 border border-green-800'
                        : 'bg-red-900/50 text-red-400 border border-red-800'
                    }`}>
                      {withdrawMsg.text}
                    </div>
                  )}

                  <div className="flex gap-3">
                    <button
                      type="submit"
                      className="flex-1 flex items-center justify-center gap-2 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition-all"
                    >
                      <Smartphone size={18} /> Confirmer le retrait
                    </button>
                    <button
                      type="button"
                      onClick={() => { setShowWithdraw(false); setWithdrawMsg(null); }}
                      className="px-4 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-xl transition-colors"
                    >
                      Annuler
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Transaction history */}
            <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Clock size={18} className="text-gray-400" />
                Historique des transactions Wallet
              </h3>
              {myTransactions.length === 0 ? (
                <p className="text-gray-500 text-sm py-8 text-center">
                  Aucune transaction. Votre wallet sera crédité lorsque l'admin traitera vos paiements.
                </p>
              ) : (
                <div className="space-y-2 max-h-[400px] overflow-y-auto">
                  {myTransactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(tx => (
                    <div key={tx.id} className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        {tx.type === 'credit' ? (
                          <div className="w-9 h-9 bg-green-900/30 rounded-full flex items-center justify-center">
                            <ArrowDownCircle className="text-green-400" size={18} />
                          </div>
                        ) : (
                          <div className="w-9 h-9 bg-orange-900/30 rounded-full flex items-center justify-center">
                            <ArrowUpCircle className="text-orange-400" size={18} />
                          </div>
                        )}
                        <div>
                          <p className="text-white text-sm">{tx.description}</p>
                          <p className="text-gray-500 text-xs">{new Date(tx.date).toLocaleString('fr-FR')}</p>
                          {tx.method && (
                            <p className="text-gray-600 text-xs">{tx.method} • {tx.phoneNumber}</p>
                          )}
                        </div>
                      </div>
                      <span className={`font-bold ${tx.type === 'credit' ? 'text-green-400' : 'text-orange-400'}`}>
                        {tx.type === 'credit' ? '+' : '-'}${tx.amount.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== PAYMENTS TAB ==================== */}
        {activeTab === 'payments' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Payment Summary */}
            <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <DollarSign size={20} className="text-green-400" />
                Résumé des paiements
              </h2>
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="text-center p-3 bg-green-900/20 rounded-lg border border-green-800/50">
                  <p className="text-green-400 font-bold">${paidPayments.reduce((s, p) => s + p.amount, 0).toFixed(2)}</p>
                  <p className="text-gray-400 text-xs">Payé</p>
                </div>
                <div className="text-center p-3 bg-blue-900/20 rounded-lg border border-blue-800/50">
                  <p className="text-blue-400 font-bold">${pendingPayments.filter(p => p.status === 'processing').reduce((s, p) => s + p.amount, 0).toFixed(2)}</p>
                  <p className="text-gray-400 text-xs">En traitement</p>
                </div>
                <div className="text-center p-3 bg-yellow-900/20 rounded-lg border border-yellow-800/50">
                  <p className="text-yellow-400 font-bold">${pendingPayments.filter(p => p.status === 'pending').reduce((s, p) => s + p.amount, 0).toFixed(2)}</p>
                  <p className="text-gray-400 text-xs">En attente</p>
                </div>
              </div>
              <div className="p-3 bg-gray-900/50 rounded-lg border border-gray-700">
                <p className="text-gray-400 text-xs">
                  💡 <strong>Seuil de paiement :</strong> 5 000 vues minimum. Taux : $0.003/vue. L'admin crédite votre wallet directement.
                </p>
              </div>
            </div>

            {/* Payment History */}
            <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Clock size={20} className="text-amber-400" />
                Historique des paiements
              </h2>
              <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                {payments.map(payment => (
                  <div key={payment.id} className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg">
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm truncate">{payment.videoTitle}</p>
                      <p className="text-gray-500 text-xs mt-0.5">{formatViews(payment.views)} vues • {new Date(payment.date).toLocaleDateString('fr-FR')}</p>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="text-white font-bold">${payment.amount.toFixed(2)}</span>
                      <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border ${statusColors[payment.status]}`}>
                        {statusIcons[payment.status]}
                        {statusLabels[payment.status]}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
