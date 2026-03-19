import { useState } from 'react';
import { X, Mail, Lock, User, Eye, EyeOff, ArrowLeft, Video, Key, Shield } from 'lucide-react';

interface AuthModalProps {
  onClose: () => void;
  onLogin: (email: string, password: string) => { success: boolean; message: string };
  onRegister: (username: string, email: string, password: string, isCreator: boolean, tokenCode?: string) => { success: boolean; message: string };
  onResetPassword: (email: string) => { success: boolean; message: string };
}

type AuthView = 'login' | 'register' | 'forgot';

export default function AuthModal({ onClose, onLogin, onRegister, onResetPassword }: AuthModalProps) {
  const [view, setView] = useState<AuthView>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [username, setUsername] = useState('');
  const [isCreator, setIsCreator] = useState(false);
  const [tokenCode, setTokenCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const resetFields = () => {
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setUsername('');
    setTokenCode('');
    setIsCreator(false);
    setMessage(null);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const result = onLogin(email, password);
    if (result.success) {
      setMessage({ text: result.message, type: 'success' });
      setTimeout(onClose, 1000);
    } else {
      setMessage({ text: result.message, type: 'error' });
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setMessage({ text: 'Les mots de passe ne correspondent pas.', type: 'error' });
      return;
    }
    if (password.length < 6) {
      setMessage({ text: 'Le mot de passe doit contenir au moins 6 caractères.', type: 'error' });
      return;
    }
    const result = onRegister(username, email, password, isCreator, tokenCode || undefined);
    if (result.success) {
      setMessage({ text: result.message, type: 'success' });
      setTimeout(onClose, 1500);
    } else {
      setMessage({ text: result.message, type: 'error' });
    }
  };

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    const result = onResetPassword(email);
    setMessage({ text: result.message, type: result.success ? 'success' : 'error' });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md bg-gray-900 rounded-2xl shadow-2xl border border-gray-700 overflow-hidden max-h-[90vh] overflow-y-auto">
        {/* Header gradient */}
        <div className="h-2 bg-gradient-to-r from-red-600 via-purple-600 to-blue-600" />
        
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors z-10">
          <X size={24} />
        </button>

        <div className="p-8">
          {/* Logo */}
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-red-700 rounded-xl flex items-center justify-center">
              <Video className="text-white" size={24} />
            </div>
            <span className="text-2xl font-bold text-white">StreamVerse</span>
          </div>

          {view === 'login' && (
            <>
              <h2 className="text-xl font-bold text-white text-center mb-6">Connexion</h2>
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all"
                  />
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Mot de passe"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    className="w-full pl-10 pr-12 py-3 bg-gray-800 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white">
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {/* Admin hint */}
                <div className="p-3 bg-gray-800/50 rounded-lg border border-gray-700">
                  <p className="text-gray-500 text-xs flex items-center gap-1">
                    <Shield size={12} /> Admin : admin@streamverse.com / admin123
                  </p>
                </div>

                {message && (
                  <div className={`p-3 rounded-lg text-sm ${message.type === 'success' ? 'bg-green-900/50 text-green-400 border border-green-800' : 'bg-red-900/50 text-red-400 border border-red-800'}`}>
                    {message.text}
                  </div>
                )}

                <button type="submit" className="w-full py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-semibold rounded-xl transition-all shadow-lg hover:shadow-red-900/30">
                  Se connecter
                </button>
              </form>

              <button onClick={() => { resetFields(); setView('forgot'); }} className="w-full mt-3 text-sm text-red-400 hover:text-red-300 transition-colors">
                Mot de passe oublié ?
              </button>

              <div className="mt-6 pt-6 border-t border-gray-700 text-center">
                <p className="text-gray-400 text-sm">Pas encore de compte ?</p>
                <button onClick={() => { resetFields(); setView('register'); }} className="mt-2 text-red-400 hover:text-red-300 font-semibold transition-colors">
                  Créer un compte
                </button>
              </div>
            </>
          )}

          {view === 'register' && (
            <>
              <button onClick={() => { resetFields(); setView('login'); }} className="flex items-center gap-1 text-gray-400 hover:text-white mb-4 transition-colors">
                <ArrowLeft size={16} /> Retour
              </button>
              <h2 className="text-xl font-bold text-white text-center mb-6">Créer un compte</h2>
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="text"
                    placeholder="Nom d'utilisateur"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all"
                  />
                </div>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all"
                  />
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Mot de passe (min. 6 caractères)"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    className="w-full pl-10 pr-12 py-3 bg-gray-800 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white">
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="password"
                    placeholder="Confirmer le mot de passe"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all"
                  />
                </div>

                {/* Creator toggle */}
                <label className="flex items-center gap-3 p-3 bg-gray-800 rounded-xl border border-gray-600 cursor-pointer hover:border-purple-500 transition-colors">
                  <input
                    type="checkbox"
                    checked={isCreator}
                    onChange={e => setIsCreator(e.target.checked)}
                    className="w-5 h-5 rounded accent-red-600"
                  />
                  <div className="flex-1">
                    <p className="text-white text-sm font-medium">Je suis créateur de contenu</p>
                    <p className="text-gray-400 text-xs">Publiez des vidéos et gagnez de l'argent</p>
                  </div>
                  <Video size={18} className="text-purple-400" />
                </label>

                {/* Token code field - only shown when isCreator */}
                {isCreator && (
                  <div className="space-y-2">
                    <div className="relative">
                      <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-400" size={18} />
                      <input
                        type="text"
                        placeholder="Code Jeton Créateur (ex: SV-XXXX-XXXX)"
                        value={tokenCode}
                        onChange={e => setTokenCode(e.target.value.toUpperCase())}
                        required
                        className="w-full pl-10 pr-4 py-3 bg-amber-900/20 border border-amber-600/50 rounded-xl text-amber-200 placeholder-amber-600/60 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all font-mono text-sm tracking-wider"
                      />
                    </div>
                    <div className="p-3 bg-amber-900/20 rounded-lg border border-amber-800/40">
                      <div className="flex items-start gap-2">
                        <Key size={14} className="text-amber-400 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-amber-300 text-xs font-medium">Code Jeton Créateur Requis</p>
                          <p className="text-amber-500/80 text-xs mt-1">
                            Pour vous inscrire en tant que créateur, vous devez disposer d'un code jeton valide généré par l'administrateur. 
                            Ce code est valide 24h et à usage unique. Contactez l'admin pour en obtenir un.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {message && (
                  <div className={`p-3 rounded-lg text-sm ${message.type === 'success' ? 'bg-green-900/50 text-green-400 border border-green-800' : 'bg-red-900/50 text-red-400 border border-red-800'}`}>
                    {message.text}
                  </div>
                )}

                <button type="submit" className="w-full py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-semibold rounded-xl transition-all shadow-lg hover:shadow-red-900/30">
                  {isCreator ? '🔑 S\'inscrire avec Jeton' : 'S\'inscrire'}
                </button>
              </form>

              <div className="mt-6 pt-6 border-t border-gray-700 text-center">
                <p className="text-gray-400 text-sm">Déjà un compte ?</p>
                <button onClick={() => { resetFields(); setView('login'); }} className="mt-2 text-red-400 hover:text-red-300 font-semibold transition-colors">
                  Se connecter
                </button>
              </div>
            </>
          )}

          {view === 'forgot' && (
            <>
              <button onClick={() => { resetFields(); setView('login'); }} className="flex items-center gap-1 text-gray-400 hover:text-white mb-4 transition-colors">
                <ArrowLeft size={16} /> Retour
              </button>
              <h2 className="text-xl font-bold text-white text-center mb-2">Mot de passe oublié</h2>
              <p className="text-gray-400 text-sm text-center mb-6">
                Entrez votre email pour recevoir un lien de réinitialisation
              </p>
              <form onSubmit={handleReset} className="space-y-4">
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="email"
                    placeholder="Votre email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all"
                  />
                </div>

                {message && (
                  <div className={`p-3 rounded-lg text-sm ${message.type === 'success' ? 'bg-green-900/50 text-green-400 border border-green-800' : 'bg-red-900/50 text-red-400 border border-red-800'}`}>
                    {message.text}
                  </div>
                )}

                <button type="submit" className="w-full py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-semibold rounded-xl transition-all">
                  Envoyer le lien
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
