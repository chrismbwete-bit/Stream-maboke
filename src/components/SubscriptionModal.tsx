import { useState } from 'react';
import { X, Check, Crown, CreditCard, Shield, Zap, Star, ArrowLeft, ChevronLeft } from 'lucide-react';
import { SUBSCRIPTION_PLANS } from '../data/mockData';

interface SubscriptionModalProps {
  onClose: () => void;
  onSubscribe: (plan: 'free' | 'basic' | 'premium' | 'ultra') => void;
  currentPlan: string;
  isLoggedIn: boolean;
  onOpenAuth: () => void;
}

export default function SubscriptionModal({ onClose, onSubscribe, currentPlan, isLoggedIn, onOpenAuth }: SubscriptionModalProps) {
  const [selectedPlan, setSelectedPlan] = useState<string>(currentPlan);
  const [step, setStep] = useState<'plans' | 'payment' | 'success'>('plans');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [cardName, setCardName] = useState('');

  const planIcons: Record<string, React.ReactNode> = {
    free: <Shield size={24} />,
    basic: <Zap size={24} />,
    premium: <Crown size={24} />,
    ultra: <Star size={24} />,
  };

  const planColors: Record<string, string> = {
    free: 'from-gray-600 to-gray-700',
    basic: 'from-blue-600 to-blue-700',
    premium: 'from-purple-600 to-purple-700',
    ultra: 'from-amber-500 to-amber-600',
  };

  const planBorders: Record<string, string> = {
    free: 'border-gray-600 hover:border-gray-500',
    basic: 'border-blue-600 hover:border-blue-500',
    premium: 'border-purple-600 hover:border-purple-500',
    ultra: 'border-amber-500 hover:border-amber-400',
  };

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    onSubscribe(selectedPlan as 'free' | 'basic' | 'premium' | 'ultra');
    setStep('success');
  };

  const handleBack = () => {
    if (step === 'payment') {
      setStep('plans');
    } else {
      onClose();
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
        <div className="relative bg-gray-900 rounded-2xl p-8 max-w-md w-full text-center border border-gray-700">
          {/* Bouton Retour */}
          <button
            onClick={onClose}
            className="absolute top-4 left-4 flex items-center gap-1 text-gray-400 hover:text-white transition-colors group"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            <span className="text-sm font-medium">Retour</span>
          </button>
          <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white">
            <X size={24} />
          </button>
          <Crown className="text-yellow-400 mx-auto mb-4 mt-4" size={48} />
          <h2 className="text-2xl font-bold text-white mb-2">Connectez-vous d'abord</h2>
          <p className="text-gray-400 mb-6">Vous devez être connecté pour souscrire à un abonnement.</p>
          <div className="flex gap-3">
            <button onClick={onClose} className="flex-1 py-3 bg-gray-800 hover:bg-gray-700 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2">
              <ChevronLeft size={18} /> Retour
            </button>
            <button onClick={onOpenAuth} className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-colors">
              Se connecter
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-5xl bg-gray-900 rounded-2xl shadow-2xl border border-gray-700 overflow-hidden my-8">
        {/* Barre de progression des étapes */}
        <div className="h-2 bg-gray-800">
          <div
            className={`h-full bg-gradient-to-r from-blue-600 via-purple-600 to-amber-500 transition-all duration-500 ${
              step === 'plans' ? 'w-1/3' : step === 'payment' ? 'w-2/3' : 'w-full'
            }`}
          />
        </div>

        {/* Header avec navigation */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
          {/* Bouton Retour */}
          <button
            onClick={handleBack}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors group px-3 py-2 rounded-lg hover:bg-gray-800"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            <span className="text-sm font-medium">
              {step === 'plans' ? 'Retour à l\'accueil' : step === 'payment' ? 'Retour aux plans' : 'Retour'}
            </span>
          </button>

          {/* Indicateur d'étapes */}
          <div className="flex items-center gap-2">
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
              step === 'plans' ? 'bg-blue-600/20 text-blue-400' : 'bg-green-600/20 text-green-400'
            }`}>
              {step !== 'plans' ? <Check size={12} /> : <span className="w-4 h-4 rounded-full bg-blue-600 flex items-center justify-center text-white text-[10px]">1</span>}
              Plans
            </div>
            <div className="w-4 h-px bg-gray-700" />
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
              step === 'payment' ? 'bg-blue-600/20 text-blue-400' : step === 'success' ? 'bg-green-600/20 text-green-400' : 'bg-gray-800 text-gray-500'
            }`}>
              {step === 'success' ? <Check size={12} /> : <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${step === 'payment' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-400'}`}>2</span>}
              Paiement
            </div>
            <div className="w-4 h-px bg-gray-700" />
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
              step === 'success' ? 'bg-green-600/20 text-green-400' : 'bg-gray-800 text-gray-500'
            }`}>
              <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${step === 'success' ? 'bg-green-600 text-white' : 'bg-gray-700 text-gray-400'}`}>
                {step === 'success' ? '✓' : '3'}
              </span>
              Confirmation
            </div>
          </div>

          {/* Bouton Fermer */}
          <button onClick={onClose} className="text-gray-400 hover:text-white p-2 rounded-lg hover:bg-gray-800 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-8">
          {/* ======================== ÉTAPE 1: CHOIX DU PLAN ======================== */}
          {step === 'plans' && (
            <>
              <div className="text-center mb-8">
                <Crown className="text-yellow-400 mx-auto mb-3" size={40} />
                <h2 className="text-3xl font-bold text-white mb-2">Choisissez votre abonnement</h2>
                <p className="text-gray-400">Accédez à tout le contenu de nos créateurs avec un abonnement mensuel</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {SUBSCRIPTION_PLANS.map(plan => (
                  <div
                    key={plan.id}
                    onClick={() => setSelectedPlan(plan.id)}
                    className={`relative rounded-xl border-2 p-6 cursor-pointer transition-all ${
                      selectedPlan === plan.id
                        ? `${planBorders[plan.id]} shadow-lg scale-105 bg-gray-800`
                        : 'border-gray-700 hover:border-gray-600 bg-gray-800/50'
                    } ${currentPlan === plan.id ? 'ring-2 ring-green-500' : ''}`}
                  >
                    {plan.id === 'premium' && (
                      <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-purple-600 text-white text-xs font-bold rounded-full">
                        POPULAIRE
                      </span>
                    )}
                    {currentPlan === plan.id && (
                      <span className="absolute -top-3 right-4 px-3 py-0.5 bg-green-600 text-white text-xs font-bold rounded-full">
                        ACTUEL
                      </span>
                    )}
                    
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${planColors[plan.id]} flex items-center justify-center text-white mb-4`}>
                      {planIcons[plan.id]}
                    </div>
                    
                    <h3 className="text-white font-bold text-lg">{plan.name}</h3>
                    <div className="my-3">
                      <span className="text-3xl font-bold text-white">${plan.price}</span>
                      {plan.price > 0 && <span className="text-gray-400 text-sm">/mois</span>}
                    </div>
                    
                    <ul className="space-y-2">
                      {plan.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                          <Check size={16} className="text-green-400 flex-shrink-0 mt-0.5" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row justify-center items-center gap-3">
                {/* Bouton Retour en bas */}
                <button
                  onClick={onClose}
                  className="px-8 py-3 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white font-medium rounded-xl transition-all flex items-center gap-2 border border-gray-700"
                >
                  <ArrowLeft size={18} />
                  Retour
                </button>

                <button
                  onClick={() => {
                    if (selectedPlan === 'free') {
                      onSubscribe('free');
                      setStep('success');
                    } else {
                      setStep('payment');
                    }
                  }}
                  disabled={selectedPlan === currentPlan}
                  className={`px-12 py-3 font-bold rounded-xl transition-all text-white ${
                    selectedPlan === currentPlan
                      ? 'bg-gray-700 cursor-not-allowed'
                      : 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 shadow-lg hover:shadow-red-900/30'
                  }`}
                >
                  {selectedPlan === currentPlan ? 'Plan actuel' : selectedPlan === 'free' ? 'Passer au gratuit' : 'Continuer vers le paiement →'}
                </button>
              </div>
            </>
          )}

          {/* ======================== ÉTAPE 2: PAIEMENT ======================== */}
          {step === 'payment' && (
            <>
              <div className="text-center mb-8">
                <CreditCard className="text-blue-400 mx-auto mb-3" size={40} />
                <h2 className="text-2xl font-bold text-white mb-2">Paiement sécurisé</h2>
                <p className="text-gray-400">
                  Abonnement {SUBSCRIPTION_PLANS.find(p => p.id === selectedPlan)?.name} — 
                  ${SUBSCRIPTION_PLANS.find(p => p.id === selectedPlan)?.price}/mois
                </p>
              </div>

              <form onSubmit={handlePayment} className="max-w-md mx-auto space-y-4">
                <div>
                  <label className="text-gray-300 text-sm mb-1 block">Nom sur la carte</label>
                  <input
                    type="text"
                    value={cardName}
                    onChange={e => setCardName(e.target.value)}
                    placeholder="Jean Dupont"
                    required
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-gray-300 text-sm mb-1 block">Numéro de carte</label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={e => setCardNumber(e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim())}
                    placeholder="1234 5678 9012 3456"
                    required
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-gray-300 text-sm mb-1 block">Expiration</label>
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={e => setCardExpiry(e.target.value.replace(/\D/g, '').slice(0, 4).replace(/(.{2})/, '$1/'))}
                      placeholder="MM/AA"
                      required
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-gray-300 text-sm mb-1 block">CVC</label>
                    <input
                      type="text"
                      value={cardCvc}
                      onChange={e => setCardCvc(e.target.value.replace(/\D/g, '').slice(0, 3))}
                      placeholder="123"
                      required
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="p-4 bg-gray-800 rounded-xl border border-gray-700">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-400">Abonnement {SUBSCRIPTION_PLANS.find(p => p.id === selectedPlan)?.name}</span>
                    <span className="text-white">${SUBSCRIPTION_PLANS.find(p => p.id === selectedPlan)?.price}</span>
                  </div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-400">Taxes</span>
                    <span className="text-white">$0.00</span>
                  </div>
                  <div className="border-t border-gray-700 pt-2 flex justify-between font-bold">
                    <span className="text-white">Total/mois</span>
                    <span className="text-white">${SUBSCRIPTION_PLANS.find(p => p.id === selectedPlan)?.price}</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  {/* Bouton Retour vers les plans */}
                  <button
                    type="button"
                    onClick={() => setStep('plans')}
                    className="flex-1 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-xl transition-colors flex items-center justify-center gap-2 border border-gray-700"
                  >
                    <ArrowLeft size={18} />
                    Retour aux plans
                  </button>
                  <button type="submit" className="flex-1 py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold rounded-xl transition-all">
                    💳 Payer ${SUBSCRIPTION_PLANS.find(p => p.id === selectedPlan)?.price}/mois
                  </button>
                </div>

                <p className="text-gray-500 text-xs text-center flex items-center justify-center gap-1">
                  <Shield size={12} /> Paiement sécurisé et crypté SSL
                </p>
              </form>
            </>
          )}

          {/* ======================== ÉTAPE 3: SUCCÈS ======================== */}
          {step === 'success' && (
            <div className="text-center py-8">
              <div className="w-20 h-20 bg-green-600/20 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                <Check size={40} className="text-green-400" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">🎉 Abonnement activé !</h2>
              <p className="text-gray-400 mb-2">
                Vous êtes maintenant abonné au plan <strong className="text-white">{SUBSCRIPTION_PLANS.find(p => p.id === selectedPlan)?.name}</strong>.
              </p>
              <p className="text-gray-500 text-sm mb-6">
                Vous avez accès à toutes les vidéos publiées par nos créateurs.
              </p>
              <div className="flex flex-col sm:flex-row justify-center items-center gap-3">
                {/* Bouton Retour à l'accueil */}
                <button
                  onClick={onClose}
                  className="px-8 py-3 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white font-medium rounded-xl transition-all flex items-center gap-2 border border-gray-700"
                >
                  <ArrowLeft size={18} />
                  Retour à l'accueil
                </button>
                <button onClick={onClose} className="px-8 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors">
                  Explorer les vidéos →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
