export interface UserLocation {
  address: string;
  neighborhood: string;
  lat?: number;
  lng?: number;
  isGpsDetected?: boolean;
}

export interface RequestLocation {
  address: string;
  neighborhood: string;
  approxArea: string;
  lat?: number;
  lng?: number;
}

export interface NeighborMatch {
  id: string;
  name: string;
  neighborhood: string;
  rating: number;
  completedTasks: number;
  bio: string;
  badge: string;
  avatarUrl?: string;
  locationArea?: string;
  distanceFromRequest?: string;
  walkTime?: string;
}

export interface MatchResult {
  summary: string;
  neighborhood: string;
  requestLocation?: RequestLocation;
  userLocation?: UserLocation;
  distanceInfo?: {
    distanceKm: string;
    walkTimeMinutes: string;
    proximityBadge: string;
  };
  category: string;
  urgency: string;
  estimatedHours: string;
  suggestedRate: string;
  privacyScore: string;
  matches: NeighborMatch[];
  aiGreeting: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'neighbor' | 'ai';
  text: string;
  timestamp: string;
}

export interface NeighborhoodInfo {
  id: string;
  name: string;
  activeNeighbors: number;
  imageUrl: string;
  description: string;
  popularCategories: string[];
  recentRequestsCount: number;
}

export interface HelpCategory {
  id: string;
  label: string;
  icon: string;
  desc: string;
}
