import { Video, User, SubscriptionPlan, Notification, PaymentRecord, CreatorToken } from '../types';

const CATEGORIES = ['Divertissement', 'Cinéma', 'Comédie', 'Musique'];

const THUMBNAILS = [
  'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=640&h=360&fit=crop',
  'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=640&h=360&fit=crop',
  'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=640&h=360&fit=crop',
  'https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=640&h=360&fit=crop',
  'https://images.unsplash.com/photo-1461896836934-bd45ba8fcb25?w=640&h=360&fit=crop',
  'https://images.unsplash.com/photo-1518770660439-4636190af475?w=640&h=360&fit=crop',
  'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=640&h=360&fit=crop',
  'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=640&h=360&fit=crop',
  'https://images.unsplash.com/photo-1527224857830-43a7acc85260?w=640&h=360&fit=crop',
  'https://images.unsplash.com/photo-1574267432553-4b4628081c31?w=640&h=360&fit=crop',
  'https://images.unsplash.com/photo-1535016120720-40c646be5580?w=640&h=360&fit=crop',
  'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=640&h=360&fit=crop',
  'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=640&h=360&fit=crop',
  'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=640&h=360&fit=crop',
  'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=640&h=360&fit=crop',
  'https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?w=640&h=360&fit=crop',
  'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=640&h=360&fit=crop',
  'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=640&h=360&fit=crop',
  'https://images.unsplash.com/photo-1504593811423-6dd665756598?w=640&h=360&fit=crop',
  'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=640&h=360&fit=crop',
];

const AVATARS = [
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop',
  'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=80&h=80&fit=crop',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&h=80&fit=crop',
];

const CREATOR_NAMES = ['ShowTime TV', 'CinéPassion', 'ComédiePlus', 'MusicFlow', 'DivertMax', 'FilmStudio Pro', 'RireFacile', 'SoundWave'];

const VIDEO_TITLES = [
  // Divertissement
  'Show incroyable - Les meilleurs moments de la soirée',
  'Talent show : les auditions les plus folles',
  'Reality TV - Épisode final explosif',
  'Émission spéciale : les stars se confient',
  'Le grand jeu télévisé - Qui va gagner ?',
  'Gala de divertissement - Soirée exceptionnelle',
  'Les coulisses d\'une émission TV à succès',
  'Top 10 des moments TV les plus drôles',
  // Cinéma
  'Les 10 meilleurs films de tous les temps',
  'Bande-annonce exclusive - Le blockbuster de l\'année',
  'Analyse du dernier chef-d\'œuvre cinématographique',
  'Interview exclusive avec le réalisateur oscarisé',
  'Making-of : Comment ce film a été tourné',
  'Top films d\'action à voir absolument',
  'Critique cinéma - Le thriller qui fait frissonner',
  'Nouvelle série exclusive - Épisode pilote',
  // Comédie
  'Sketch hilarant - La vie quotidienne en 2024',
  'Stand-up comedy - 1 heure de rire non-stop',
  'Les blagues les plus drôles du web',
  'Parodie épique des films célèbres',
  'Caméra cachée - Réactions hilarantes',
  'Humour : compilation des meilleurs moments',
  'One man show - Spectacle complet en live',
  'Challenge impossible - Le défi le plus drôle',
  // Musique
  'Concert live - Session acoustique inédite',
  'Festival de musique - Ambiance incroyable',
  'Clip officiel - Le hit de l\'été',
  'Masterclass piano - Apprendre à jouer facilement',
  'Les coulisses d\'un studio d\'enregistrement',
  'Top 20 des chansons les plus écoutées',
];

function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDate(daysAgo: number): string {
  const date = new Date();
  date.setDate(date.getDate() - randomInt(0, daysAgo));
  return date.toISOString();
}

export function generateVideos(): Video[] {
  const videos: Video[] = [];
  
  for (let i = 0; i < 30; i++) {
    const creatorIndex = i % CREATOR_NAMES.length;
    const views = randomInt(100, 500000);
    const isNew = i < 5;
    const ratePerView = 0.003;
    
    videos.push({
      id: generateId(),
      title: VIDEO_TITLES[i],
      description: `Description détaillée de la vidéo "${VIDEO_TITLES[i]}". Découvrez du contenu exclusif et passionnant sur notre plateforme StreamVerse.`,
      thumbnail: THUMBNAILS[i % THUMBNAILS.length],
      videoUrl: '#',
      creatorId: `creator_${creatorIndex}`,
      creatorName: CREATOR_NAMES[creatorIndex],
      creatorAvatar: AVATARS[creatorIndex % AVATARS.length],
      views,
      likes: Math.floor(views * (Math.random() * 0.1 + 0.02)),
      dislikes: Math.floor(views * (Math.random() * 0.01)),
      comments: generateComments(randomInt(2, 8)),
      category: CATEGORIES[i % CATEGORIES.length],
      tags: [CATEGORIES[i % CATEGORIES.length], 'trending', 'nouveau'],
      duration: `${randomInt(1, 59)}:${randomInt(10, 59)}`,
      uploadDate: randomDate(isNew ? 2 : 60),
      isNew,
      earnings: views >= 5000 ? parseFloat((views * ratePerView).toFixed(2)) : 0,
    });
  }
  
  return videos;
}

function generateComments(count: number): import('../types').Comment[] {
  const commentTexts = [
    'Incroyable vidéo, j\'adore !',
    'Contenu de qualité comme toujours 👏',
    'J\'ai appris beaucoup grâce à cette vidéo',
    'Quand est-ce que la prochaine vidéo sort ?',
    'C\'est exactement ce que je cherchais !',
    'Merci pour ce contenu exceptionnel',
    'Je partage avec tous mes amis !',
    'La meilleure chaîne de la plateforme',
  ];
  
  const comments: import('../types').Comment[] = [];
  for (let i = 0; i < count; i++) {
    comments.push({
      id: generateId(),
      userId: `user_${i}`,
      username: `Utilisateur${randomInt(100, 999)}`,
      avatar: AVATARS[i % AVATARS.length],
      text: commentTexts[i % commentTexts.length],
      date: randomDate(30),
      likes: randomInt(0, 200),
    });
  }
  return comments;
}

export function generatePayments(videos: Video[]): PaymentRecord[] {
  return videos
    .filter(v => v.views >= 5000)
    .map(v => ({
      id: generateId(),
      creatorId: v.creatorId,
      creatorName: v.creatorName,
      amount: v.earnings,
      views: v.views,
      videoId: v.id,
      videoTitle: v.title,
      date: randomDate(30),
      status: (['paid', 'processing', 'pending'] as const)[randomInt(0, 2)],
    }));
}

export function generateNotifications(videos: Video[]): Notification[] {
  const notifications: Notification[] = [];
  
  videos.filter(v => v.isNew).forEach(v => {
    notifications.push({
      id: generateId(),
      type: 'new_video',
      title: '🎬 Nouvelle vidéo publiée !',
      message: `${v.creatorName} a publié "${v.title}"`,
      date: v.uploadDate,
      read: false,
      videoId: v.id,
    });
  });
  
  notifications.push({
    id: generateId(),
    type: 'milestone',
    title: '🎉 Félicitations !',
    message: 'Votre vidéo a atteint 5000 vues ! Les paiements sont activés.',
    date: randomDate(5),
    read: false,
  });
  
  notifications.push({
    id: generateId(),
    type: 'payment',
    title: '💰 Paiement reçu',
    message: 'Vous avez reçu un paiement de $45.00 pour vos vidéos.',
    date: randomDate(3),
    read: true,
  });
  
  return notifications;
}

export function generateInitialTokens(): CreatorToken[] {
  const tokens: CreatorToken[] = [];
  for (let i = 0; i < 5; i++) {
    const created = new Date();
    created.setHours(created.getHours() - randomInt(0, 20));
    const expires = new Date(created);
    expires.setHours(expires.getHours() + 24);
    const isUsed = i < 2;
    tokens.push({
      id: generateId(),
      code: `SV-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      createdAt: created.toISOString(),
      expiresAt: expires.toISOString(),
      isUsed,
      usedBy: isUsed ? `creator_${i}` : null,
      usedByName: isUsed ? CREATOR_NAMES[i] : null,
      usedAt: isUsed ? randomDate(1) : null,
    });
  }
  return tokens;
}

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Gratuit',
    price: 0,
    features: [
      'Accès limité aux vidéos',
      'Publicités incluses',
      'Qualité 480p',
      'Pas de téléchargement',
    ],
    color: 'gray',
  },
  {
    id: 'basic',
    name: 'Basic',
    price: 5.99,
    features: [
      'Accès à toutes les vidéos',
      'Publicités réduites',
      'Qualité HD 720p',
      '5 téléchargements/mois',
      'Support email',
    ],
    color: 'blue',
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 12.99,
    features: [
      'Accès illimité à tout le contenu',
      'Sans publicité',
      'Qualité Full HD 1080p',
      'Téléchargements illimités',
      'Support prioritaire',
      'Accès anticipé aux nouvelles vidéos',
    ],
    color: 'purple',
  },
  {
    id: 'ultra',
    name: 'Ultra',
    price: 19.99,
    features: [
      'Tout Premium inclus',
      'Qualité 4K HDR',
      'Contenu exclusif Ultra',
      '6 écrans simultanés',
      'Support VIP 24/7',
      'Accès aux événements live',
      'Badge Ultra exclusif',
    ],
    color: 'amber',
  },
];

export const defaultUser: User = {
  id: 'default_user',
  username: '',
  email: '',
  password: '',
  avatar: AVATARS[0],
  isCreator: false,
  isSubscribed: false,
  subscriptionPlan: 'free',
  subscriptionExpiry: null,
  createdAt: new Date().toISOString(),
  balance: 0,
  role: 'user',
  walletBalance: 0,
  tokenCode: null,
  tokenExpiry: null,
  isTokenValidated: false,
  phoneNumber: '',
};

export const adminUser: User = {
  id: 'admin_001',
  username: 'Admin',
  email: 'admin@streamverse.com',
  password: 'admin123',
  avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop',
  isCreator: false,
  isSubscribed: true,
  subscriptionPlan: 'ultra',
  subscriptionExpiry: null,
  createdAt: new Date().toISOString(),
  balance: 0,
  role: 'admin',
  walletBalance: 0,
  tokenCode: null,
  tokenExpiry: null,
  isTokenValidated: false,
  phoneNumber: '',
};
