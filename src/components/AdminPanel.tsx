import { useState } from 'react';
import {
  X, Key, Plus, Trash2, Copy, CheckCircle, Clock, AlertCircle,
  DollarSign, Users, Shield, CreditCard, Zap, Eye
} from 'lucide-react';
import { CreatorToken, PaymentRecord, User } from '../types';

interface AdminPanelProps {
  tokens: CreatorToken[];
  payments: PaymentRecord[];
  creators: User[];
  onClose: () => void;
  onGenerateTokens: (count: number) => CreatorToken[];
  onDeleteToken: (tokenId: string) => void;
  onProcessPayment: (paymentId: string) => void;
  onProcessAllPayments: () => void;
}

export default function AdminPanel({
  tokens, payments, creators, onClose,
  onGenerateTokens, onDeleteToken,
  onProcessPayment, onProcessAllPayments,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'tokens' | 'payments' | 'creators'>('tokens');
  const [tokenCount, setTokenCount] = useState(3);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [justGenerated, setJustGenerated] = useState<string[]>([]);
  const [showConfirmAll, setShowConfirmAll] = useState(false);

  const now = new Date();

  const activeTokens = tokens.filter(t => !t.isUsed && new Date(t.expiresAt) > now);
  const usedTokens = tokens.filter(t => t.isUsed);
  const expiredTokens = tokens.filter(t => !t.isUsed && new Date(t.expiresAt) <= now);

  const pendingPayments = payments.filter(p => p.status !== 'paid');
  const totalPending = pendingPayments.reduce((s, p) => s + p.amount, 0);
  const totalPaid = payments.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0);

  const handleGenerate = () => {
    const newTokens = onGenerateTokens(tokenCount);
    setJustGenerated(newTokens.map(t => t.id));
    setTimeout(() => setJustGenerated([]), 3000);
  };

  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const getTimeRemaining = (expiresAt: string) => {
    const diff = new Date(expiresAt).getTime() - now.getTime();
    if (diff <= 0) return 'Expiré';
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${mins}min`;
  };

  return (
    <div className="fixed inset-0 z-40 bg-black/95 overflow-y-auto">
      <div className="max-w-6xl mx-auto p-4 md:p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Shield className="text-red-500" size={32} />
              Panneau d'administration
            </h1>
            <p className="text-gray-400 mt-1">Gérez les jetons, paiements et créateurs</p>
          </div>
          <button onClick={onClose} className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-xl text-white transition-colors">
            <X size={18} /> Fermer
          </button>
        </div>

        {/* Stats overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-gradient-to-br from-amber-900/30 to-amber-800/10 border border-amber-800/50 rounded-xl p-4">
            <Key className="text-amber-400 mb-2" size={22} />
            <p className="text-2xl font-bold text-white">{activeTokens.length}</p>
            <p className="text-amber-400 text-xs">Jetons actifs</p>
          </div>
          <div className="bg-gradient-to-br from-green-900/30 to-green-800/10 border border-green-800/50 rounded-xl p-4">
            <DollarSign className="text-green-400 mb-2" size={22} />
            <p className="text-2xl font-bold text-white">${totalPaid.toFixed(2)}</p>
            <p className="text-green-400 text-xs">Total payé</p>
          </div>
          <div className="bg-gradient-to-br from-orange-900/30 to-orange-800/10 border border-orange-800/50 rounded-xl p-4">
            <Clock className="text-orange-400 mb-2" size={22} />
            <p className="text-2xl font-bold text-white">${totalPending.toFixed(2)}</p>
            <p className="text-orange-400 text-xs">En attente</p>
          </div>
          <div className="bg-gradient-to-br from-purple-900/30 to-purple-800/10 border border-purple-800/50 rounded-xl p-4">
            <Users className="text-purple-400 mb-2" size={22} />
            <p className="text-2xl font-bold text-white">{creators.length}</p>
            <p className="text-purple-400 text-xs">Créateurs</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-gray-800/50 p-1 rounded-xl w-fit">
          <button
            onClick={() => setActiveTab('tokens')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'tokens' ? 'bg-amber-600 text-white shadow-lg' : 'text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            <Key size={16} /> Jetons ({tokens.length})
          </button>
          <button
            onClick={() => setActiveTab('payments')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'payments' ? 'bg-green-600 text-white shadow-lg' : 'text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            <DollarSign size={16} /> Paiements ({payments.length})
          </button>
          <button
            onClick={() => setActiveTab('creators')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'creators' ? 'bg-purple-600 text-white shadow-lg' : 'text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            <Users size={16} /> Créateurs ({creators.length})
          </button>
        </div>

        {/* ==================== TOKENS TAB ==================== */}
        {activeTab === 'tokens' && (
          <div className="space-y-6">
            {/* Generate tokens */}
            <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Zap className="text-amber-400" size={22} />
                Générer des codes jetons
              </h2>
              <p className="text-gray-400 text-sm mb-4">
                Les jetons sont valides 24 heures. Chaque jeton est à usage unique et permet à un créateur de s'inscrire et publier des vidéos.
              </p>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <label className="text-gray-300 text-sm">Nombre :</label>
                  <select
                    value={tokenCount}
                    onChange={e => setTokenCount(Number(e.target.value))}
                    className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500"
                  >
                    {[1, 2, 3, 5, 10].map(n => (
                      <option key={n} value={n}>{n} jeton{n > 1 ? 's' : ''}</option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={handleGenerate}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-semibold rounded-xl transition-all shadow-lg"
                >
                  <Plus size={18} /> Générer les jetons
                </button>
              </div>
            </div>

            {/* Active tokens */}
            <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <CheckCircle className="text-green-400" size={18} />
                Jetons disponibles ({activeTokens.length})
              </h3>
              {activeTokens.length === 0 ? (
                <p className="text-gray-500 text-sm py-4 text-center">Aucun jeton actif. Générez-en de nouveaux ci-dessus.</p>
              ) : (
                <div className="space-y-2">
                  {activeTokens.map(token => (
                    <div
                      key={token.id}
                      className={`flex items-center justify-between p-4 rounded-lg border transition-all ${
                        justGenerated.includes(token.id)
                          ? 'bg-amber-900/30 border-amber-600 animate-pulse'
                          : 'bg-gray-900/50 border-gray-700 hover:border-gray-600'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-amber-900/30 rounded-lg flex items-center justify-center">
                          <Key className="text-amber-400" size={18} />
                        </div>
                        <div>
                          <p className="text-amber-300 font-mono text-lg font-bold tracking-wider">{token.code}</p>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-gray-500 text-xs">
                              Créé: {new Date(token.createdAt).toLocaleString('fr-FR')}
                            </span>
                            <span className="text-green-400 text-xs flex items-center gap-1">
                              <Clock size={10} /> Expire dans: {getTimeRemaining(token.expiresAt)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => copyToClipboard(token.code)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                            copiedCode === token.code
                              ? 'bg-green-900/30 text-green-400 border border-green-800'
                              : 'bg-gray-700 text-gray-300 hover:bg-gray-600 border border-gray-600'
                          }`}
                        >
                          {copiedCode === token.code ? <CheckCircle size={14} /> : <Copy size={14} />}
                          {copiedCode === token.code ? 'Copié!' : 'Copier'}
                        </button>
                        <button
                          onClick={() => onDeleteToken(token.id)}
                          className="p-1.5 text-red-400 hover:bg-red-900/30 rounded-lg transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Used tokens */}
            {usedTokens.length > 0 && (
              <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <Users className="text-blue-400" size={18} />
                  Jetons utilisés ({usedTokens.length})
                </h3>
                <div className="space-y-2">
                  {usedTokens.map(token => (
                    <div key={token.id} className="flex items-center justify-between p-3 bg-blue-900/10 rounded-lg border border-blue-800/30">
                      <div className="flex items-center gap-3">
                        <Key className="text-blue-400" size={16} />
                        <div>
                          <p className="text-blue-300 font-mono text-sm">{token.code}</p>
                          <p className="text-gray-500 text-xs mt-0.5">
                            Utilisé par <span className="text-blue-400 font-medium">{token.usedByName}</span>
                            {token.usedAt && ` le ${new Date(token.usedAt).toLocaleString('fr-FR')}`}
                          </p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 bg-blue-900/30 text-blue-400 text-xs rounded-full border border-blue-800">Utilisé</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Expired tokens */}
            {expiredTokens.length > 0 && (
              <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <AlertCircle className="text-red-400" size={18} />
                  Jetons expirés ({expiredTokens.length})
                </h3>
                <div className="space-y-2">
                  {expiredTokens.map(token => (
                    <div key={token.id} className="flex items-center justify-between p-3 bg-red-900/10 rounded-lg border border-red-800/30">
                      <div className="flex items-center gap-3">
                        <Key className="text-red-400 opacity-50" size={16} />
                        <div>
                          <p className="text-red-400/70 font-mono text-sm line-through">{token.code}</p>
                          <p className="text-gray-600 text-xs">Expiré le {new Date(token.expiresAt).toLocaleString('fr-FR')}</p>
                        </div>
                      </div>
                      <button onClick={() => onDeleteToken(token.id)} className="p-1.5 text-red-400 hover:bg-red-900/30 rounded-lg transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================== PAYMENTS TAB ==================== */}
        {activeTab === 'payments' && (
          <div className="space-y-6">
            {/* Bulk action */}
            {pendingPayments.length > 0 && (
              <div className="bg-gradient-to-r from-green-900/30 to-green-800/10 border border-green-800/50 rounded-xl p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <CreditCard className="text-green-400" size={20} />
                      {pendingPayments.length} paiement{pendingPayments.length > 1 ? 's' : ''} en attente
                    </h3>
                    <p className="text-green-400/70 text-sm mt-1">
                      Total: ${totalPending.toFixed(2)} à créditer dans les wallets des créateurs
                    </p>
                  </div>
                  {!showConfirmAll ? (
                    <button
                      onClick={() => setShowConfirmAll(true)}
                      className="flex items-center gap-2 px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition-colors"
                    >
                      <Zap size={18} /> Payer tout
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => { onProcessAllPayments(); setShowConfirmAll(false); }}
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition-colors"
                      >
                        <CheckCircle size={16} /> Confirmer
                      </button>
                      <button
                        onClick={() => setShowConfirmAll(false)}
                        className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-xl transition-colors"
                      >
                        Annuler
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Payment list */}
            <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <DollarSign className="text-green-400" size={20} />
                Tous les paiements
              </h3>
              <div className="space-y-2 max-h-[500px] overflow-y-auto">
                {payments.map(payment => (
                  <div key={payment.id} className="flex items-center justify-between p-4 bg-gray-900/50 rounded-lg border border-gray-700 hover:border-gray-600 transition-colors">
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate">{payment.videoTitle}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-gray-400 text-xs">Créateur: <span className="text-purple-400">{payment.creatorName}</span></span>
                        <span className="text-gray-500 text-xs flex items-center gap-1">
                          <Eye size={10} /> {payment.views >= 1000 ? `${(payment.views / 1000).toFixed(1)}K` : payment.views} vues
                        </span>
                        <span className="text-gray-600 text-xs">{new Date(payment.date).toLocaleDateString('fr-FR')}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="text-white font-bold text-lg">${payment.amount.toFixed(2)}</span>
                      {payment.status === 'paid' ? (
                        <span className="flex items-center gap-1 px-3 py-1 bg-green-900/30 text-green-400 text-xs rounded-full border border-green-800">
                          <CheckCircle size={12} /> Payé
                        </span>
                      ) : (
                        <button
                          onClick={() => onProcessPayment(payment.id)}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-medium rounded-lg transition-colors"
                        >
                          <DollarSign size={14} /> Payer → Wallet
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== CREATORS TAB ==================== */}
        {activeTab === 'creators' && (
          <div className="space-y-6">
            <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Users className="text-purple-400" size={20} />
                Créateurs inscrits
              </h3>
              {creators.length === 0 ? (
                <p className="text-gray-500 text-sm py-8 text-center">Aucun créateur inscrit. Générez des jetons pour permettre aux créateurs de s'inscrire.</p>
              ) : (
                <div className="space-y-3">
                  {creators.map(creator => (
                    <div key={creator.id} className="flex items-center justify-between p-4 bg-gray-900/50 rounded-lg border border-gray-700">
                      <div className="flex items-center gap-3">
                        <img src={creator.avatar} alt="" className="w-10 h-10 rounded-full border-2 border-purple-500" />
                        <div>
                          <p className="text-white font-medium">{creator.username}</p>
                          <p className="text-gray-400 text-xs">{creator.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-green-400 font-bold">${creator.walletBalance.toFixed(2)}</p>
                          <p className="text-gray-500 text-xs">Wallet</p>
                        </div>
                        <div className="text-right">
                          {creator.isTokenValidated ? (
                            <span className="flex items-center gap-1 px-2 py-0.5 bg-green-900/30 text-green-400 text-xs rounded-full border border-green-800">
                              <CheckCircle size={10} /> Jeton validé
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 px-2 py-0.5 bg-yellow-900/30 text-yellow-400 text-xs rounded-full border border-yellow-800">
                              <AlertCircle size={10} /> Non validé
                            </span>
                          )}
                          {creator.tokenCode && (
                            <p className="text-gray-600 text-xs mt-0.5 font-mono">{creator.tokenCode}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
