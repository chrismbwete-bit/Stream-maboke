import { useState, useCallback } from 'react';
import { User, Video, Notification, PaymentRecord, CreatorToken, WalletTransaction } from '../types';
import { generateVideos, generatePayments, generateNotifications, generateInitialTokens, defaultUser, adminUser } from '../data/mockData';

const INITIAL_VIDEOS = generateVideos();
const INITIAL_PAYMENTS = generatePayments(INITIAL_VIDEOS);
const INITIAL_NOTIFICATIONS = generateNotifications(INITIAL_VIDEOS);
const INITIAL_TOKENS = generateInitialTokens();

// Simple store using module-level state
let registeredUsers: User[] = [adminUser];
let storedCurrentUser: User | null = null;
let storedTokens: CreatorToken[] = INITIAL_TOKENS;
let storedWalletTransactions: WalletTransaction[] = [];

function generateTokenCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const seg1 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  const seg2 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `SV-${seg1}-${seg2}`;
}

export function useAppStore() {
  const [currentUser, setCurrentUser] = useState<User | null>(storedCurrentUser);
  const [videos, setVideos] = useState<Video[]>(INITIAL_VIDEOS);
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);
  const [payments, setPayments] = useState<PaymentRecord[]>(INITIAL_PAYMENTS);
  const [tokens, setTokens] = useState<CreatorToken[]>(storedTokens);
  const [walletTransactions, setWalletTransactions] = useState<WalletTransaction[]>(storedWalletTransactions);

  const updateUser = (user: User) => {
    storedCurrentUser = user;
    setCurrentUser(user);
    const idx = registeredUsers.findIndex(u => u.id === user.id);
    if (idx >= 0) registeredUsers[idx] = user;
  };

  const login = useCallback((email: string, password: string): { success: boolean; message: string } => {
    const user = registeredUsers.find(u => u.email === email && u.password === password);
    if (user) {
      storedCurrentUser = user;
      setCurrentUser(user);
      return { success: true, message: 'Connexion réussie !' };
    }
    return { success: false, message: 'Email ou mot de passe incorrect.' };
  }, []);

  const register = useCallback((username: string, email: string, password: string, isCreator: boolean, tokenCode?: string): { success: boolean; message: string } => {
    if (registeredUsers.find(u => u.email === email)) {
      return { success: false, message: 'Cet email est déjà utilisé.' };
    }

    let tokenValidated = false;
    let linkedToken: CreatorToken | undefined;

    if (isCreator) {
      if (!tokenCode || tokenCode.trim() === '') {
        return { success: false, message: 'Le code jeton créateur est obligatoire pour s\'inscrire en tant que créateur.' };
      }
      linkedToken = storedTokens.find(t =>
        t.code === tokenCode.trim().toUpperCase() && !t.isUsed
      );
      if (!linkedToken) {
        return { success: false, message: 'Code jeton invalide ou déjà utilisé.' };
      }
      if (new Date(linkedToken.expiresAt) < new Date()) {
        return { success: false, message: 'Ce code jeton a expiré. Demandez un nouveau jeton à l\'administrateur.' };
      }
      tokenValidated = true;
    }

    const newUser: User = {
      ...defaultUser,
      id: Math.random().toString(36).substring(2, 15),
      username,
      email,
      password,
      isCreator,
      role: isCreator ? 'creator' : 'user',
      avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop`,
      tokenCode: tokenCode || null,
      isTokenValidated: tokenValidated,
      walletBalance: 0,
    };

    registeredUsers.push(newUser);

    // Mark token as used
    if (linkedToken) {
      const updatedTokens = storedTokens.map(t =>
        t.id === linkedToken!.id
          ? { ...t, isUsed: true, usedBy: newUser.id, usedByName: newUser.username, usedAt: new Date().toISOString() }
          : t
      );
      storedTokens = updatedTokens;
      setTokens(updatedTokens);
    }

    storedCurrentUser = newUser;
    setCurrentUser(newUser);
    return { success: true, message: isCreator ? 'Inscription créateur réussie ! Jeton validé ✓' : 'Inscription réussie !' };
  }, []);

  const logout = useCallback(() => {
    storedCurrentUser = null;
    setCurrentUser(null);
  }, []);

  const resetPassword = useCallback((email: string): { success: boolean; message: string } => {
    const user = registeredUsers.find(u => u.email === email);
    if (user) {
      return { success: true, message: 'Un lien de réinitialisation a été envoyé à votre email.' };
    }
    return { success: false, message: 'Aucun compte associé à cet email.' };
  }, []);

  const subscribe = useCallback((plan: 'free' | 'basic' | 'premium' | 'ultra') => {
    if (currentUser) {
      const expiry = new Date();
      expiry.setMonth(expiry.getMonth() + 1);
      const updated = {
        ...currentUser,
        isSubscribed: plan !== 'free',
        subscriptionPlan: plan,
        subscriptionExpiry: plan !== 'free' ? expiry.toISOString() : null,
      };
      updateUser(updated);
    }
  }, [currentUser]);

  const incrementViews = useCallback((videoId: string) => {
    setVideos(prev => prev.map(v => {
      if (v.id === videoId) {
        const newViews = v.views + 1;
        const ratePerView = 0.003;
        return {
          ...v,
          views: newViews,
          earnings: newViews >= 5000 ? parseFloat((newViews * ratePerView).toFixed(2)) : 0,
        };
      }
      return v;
    }));
  }, []);

  const likeVideo = useCallback((videoId: string) => {
    setVideos(prev => prev.map(v => v.id === videoId ? { ...v, likes: v.likes + 1 } : v));
  }, []);

  const markNotificationRead = useCallback((notifId: string) => {
    setNotifications(prev => prev.map(n => n.id === notifId ? { ...n, read: true } : n));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const addComment = useCallback((videoId: string, text: string) => {
    if (!currentUser) return;
    setVideos(prev => prev.map(v => {
      if (v.id === videoId) {
        return {
          ...v,
          comments: [...v.comments, {
            id: Math.random().toString(36).substring(2, 15),
            userId: currentUser.id,
            username: currentUser.username,
            avatar: currentUser.avatar,
            text,
            date: new Date().toISOString(),
            likes: 0,
          }],
        };
      }
      return v;
    }));
  }, [currentUser]);

  // ==================== ADMIN: Token Management ====================

  const generateTokens = useCallback((count: number): CreatorToken[] => {
    const newTokens: CreatorToken[] = [];
    for (let i = 0; i < count; i++) {
      const now = new Date();
      const expiry = new Date(now);
      expiry.setHours(expiry.getHours() + 24);
      newTokens.push({
        id: Math.random().toString(36).substring(2, 15),
        code: generateTokenCode(),
        createdAt: now.toISOString(),
        expiresAt: expiry.toISOString(),
        isUsed: false,
        usedBy: null,
        usedByName: null,
        usedAt: null,
      });
    }
    const updated = [...storedTokens, ...newTokens];
    storedTokens = updated;
    setTokens(updated);
    return newTokens;
  }, []);

  const deleteToken = useCallback((tokenId: string) => {
    const updated = storedTokens.filter(t => t.id !== tokenId);
    storedTokens = updated;
    setTokens(updated);
  }, []);

  // ==================== ADMIN: Process Payment to Creator Wallet ====================

  const processPaymentToWallet = useCallback((paymentId: string) => {
    const payment = payments.find(p => p.id === paymentId);
    if (!payment || payment.status === 'paid') return;

    // Update payment status
    setPayments(prev => prev.map(p =>
      p.id === paymentId ? { ...p, status: 'paid' as const } : p
    ));

    // Find creator user and credit wallet
    const creatorUser = registeredUsers.find(u => u.id === payment.creatorId || u.username === payment.creatorName);
    if (creatorUser) {
      creatorUser.walletBalance += payment.amount;
      if (currentUser && currentUser.id === creatorUser.id) {
        updateUser({ ...currentUser, walletBalance: creatorUser.walletBalance });
      }
    }

    // Add wallet transaction
    const tx: WalletTransaction = {
      id: Math.random().toString(36).substring(2, 15),
      userId: payment.creatorId,
      type: 'credit',
      amount: payment.amount,
      date: new Date().toISOString(),
      description: `Paiement pour "${payment.videoTitle}" (${payment.views} vues)`,
      status: 'completed',
    };
    storedWalletTransactions.push(tx);
    setWalletTransactions([...storedWalletTransactions]);

    // Add notification
    setNotifications(prev => [{
      id: Math.random().toString(36).substring(2, 15),
      type: 'wallet' as const,
      title: '💰 Paiement reçu dans votre wallet !',
      message: `$${payment.amount.toFixed(2)} crédité pour "${payment.videoTitle}"`,
      date: new Date().toISOString(),
      read: false,
    }, ...prev]);
  }, [payments, currentUser]);

  const processAllPayments = useCallback(() => {
    const pendingPayments = payments.filter(p => p.status !== 'paid');
    pendingPayments.forEach(p => {
      // Update status
      const creatorUser = registeredUsers.find(u => u.id === p.creatorId || u.username === p.creatorName);
      if (creatorUser) {
        creatorUser.walletBalance += p.amount;
      }
      const tx: WalletTransaction = {
        id: Math.random().toString(36).substring(2, 15),
        userId: p.creatorId,
        type: 'credit',
        amount: p.amount,
        date: new Date().toISOString(),
        description: `Paiement pour "${p.videoTitle}" (${p.views} vues)`,
        status: 'completed',
      };
      storedWalletTransactions.push(tx);
    });

    setPayments(prev => prev.map(p => ({ ...p, status: 'paid' as const })));
    setWalletTransactions([...storedWalletTransactions]);

    if (currentUser && currentUser.role === 'creator') {
      const u = registeredUsers.find(r => r.id === currentUser.id);
      if (u) updateUser({ ...u });
    }

    setNotifications(prev => [{
      id: Math.random().toString(36).substring(2, 15),
      type: 'wallet' as const,
      title: '💰 Tous les paiements traités !',
      message: `${pendingPayments.length} paiements ont été crédités dans les wallets des créateurs.`,
      date: new Date().toISOString(),
      read: false,
    }, ...prev]);
  }, [payments, currentUser]);

  // ==================== CREATOR: Wallet & Withdrawal ====================

  const requestWithdrawal = useCallback((amount: number, phoneNumber: string, method: string): { success: boolean; message: string } => {
    if (!currentUser) return { success: false, message: 'Non connecté.' };
    if (amount <= 0) return { success: false, message: 'Montant invalide.' };
    if (amount > currentUser.walletBalance) return { success: false, message: 'Solde insuffisant.' };
    if (!phoneNumber.trim()) return { success: false, message: 'Numéro de téléphone requis.' };

    const updated = {
      ...currentUser,
      walletBalance: currentUser.walletBalance - amount,
      phoneNumber,
    };
    updateUser(updated);

    const tx: WalletTransaction = {
      id: Math.random().toString(36).substring(2, 15),
      userId: currentUser.id,
      type: 'withdrawal',
      amount,
      date: new Date().toISOString(),
      description: `Retrait via ${method} vers ${phoneNumber}`,
      status: 'completed',
      method,
      phoneNumber,
    };
    storedWalletTransactions.push(tx);
    setWalletTransactions([...storedWalletTransactions]);

    setNotifications(prev => [{
      id: Math.random().toString(36).substring(2, 15),
      type: 'wallet' as const,
      title: '📱 Retrait effectué !',
      message: `$${amount.toFixed(2)} envoyé vers ${phoneNumber} via ${method}`,
      date: new Date().toISOString(),
      read: false,
    }, ...prev]);

    return { success: true, message: `Retrait de $${amount.toFixed(2)} effectué via ${method} vers ${phoneNumber}` };
  }, [currentUser]);

  const getCreatorTransactions = useCallback((userId: string) => {
    return storedWalletTransactions.filter(t => t.userId === userId);
  }, [walletTransactions]);

  const getAllCreators = useCallback(() => {
    return registeredUsers.filter(u => u.role === 'creator' || u.isCreator);
  }, [currentUser, tokens]);

  return {
    currentUser,
    videos,
    notifications,
    payments,
    tokens,
    walletTransactions,
    login,
    register,
    logout,
    resetPassword,
    subscribe,
    incrementViews,
    likeVideo,
    markNotificationRead,
    markAllNotificationsRead,
    addComment,
    // Admin
    generateTokens,
    deleteToken,
    processPaymentToWallet,
    processAllPayments,
    getAllCreators,
    // Creator
    requestWithdrawal,
    getCreatorTransactions,
  };
}
