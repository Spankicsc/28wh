import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Trophy, Star, BookOpen, Globe, Zap, Award } from "lucide-react";

interface EngagementBadge {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<any>;
  threshold: number;
  earned: boolean;
  progress: number;
  color: string;
}

interface UserEngagement {
  articlesRead: number;
  minutesSpent: number;
  languagesSwitched: number;
  categoriesExplored: number;
  streak: number;
}

const badgeDefinitions = [
  {
    id: 'first-reader',
    name: 'First Reader',
    description: 'Read your first article',
    icon: BookOpen,
    threshold: 1,
    color: 'bg-blue-100 text-blue-800'
  },
  {
    id: 'polyglot',
    name: 'Polyglot',
    description: 'Switch between 3 languages',
    icon: Globe,
    threshold: 3,
    color: 'bg-purple-100 text-purple-800'
  },
  {
    id: 'explorer',
    name: 'Explorer',
    description: 'Read articles from 5 different categories',
    icon: Star,
    threshold: 5,
    color: 'bg-yellow-100 text-yellow-800'
  },
  {
    id: 'speed-reader',
    name: 'Speed Reader',
    description: 'Read 10 articles in one session',
    icon: Zap,
    threshold: 10,
    color: 'bg-green-100 text-green-800'
  },
  {
    id: 'dedicated',
    name: 'Dedicated',
    description: 'Spend 30 minutes reading',
    icon: Trophy,
    threshold: 30,
    color: 'bg-orange-100 text-orange-800'
  },
  {
    id: 'champion',
    name: 'Champion',
    description: '7-day reading streak',
    icon: Award,
    threshold: 7,
    color: 'bg-red-100 text-red-800'
  }
];

export function EngagementBadges() {
  const { t } = useLanguage();
  const [userEngagement, setUserEngagement] = useState<UserEngagement>({
    articlesRead: 0,
    minutesSpent: 0,
    languagesSwitched: 0,
    categoriesExplored: 0,
    streak: 0
  });
  const [badges, setBadges] = useState<EngagementBadge[]>([]);
  const [newlyEarned, setNewlyEarned] = useState<string[]>([]);

  useEffect(() => {
    // Initialize badges
    const initialBadges = badgeDefinitions.map(def => ({
      ...def,
      earned: false,
      progress: 0
    }));
    setBadges(initialBadges);
    
    // Load user engagement from localStorage
    const saved = localStorage.getItem('userEngagement');
    if (saved) {
      setUserEngagement(JSON.parse(saved));
    }

    // Track page visit
    trackEngagement('visit');
  }, []);

  useEffect(() => {
    // Update badge progress based on user engagement
    setBadges(prev => prev.map(badge => {
      let progress = 0;
      let currentValue = 0;

      switch (badge.id) {
        case 'first-reader':
          currentValue = userEngagement.articlesRead;
          break;
        case 'polyglot':
          currentValue = userEngagement.languagesSwitched;
          break;
        case 'explorer':
          currentValue = userEngagement.categoriesExplored;
          break;
        case 'speed-reader':
          currentValue = userEngagement.articlesRead;
          break;
        case 'dedicated':
          currentValue = userEngagement.minutesSpent;
          break;
        case 'champion':
          currentValue = userEngagement.streak;
          break;
      }

      progress = Math.min((currentValue / badge.threshold) * 100, 100);
      const earned = progress >= 100;

      // Track newly earned badges
      if (earned && !badge.earned) {
        setNewlyEarned(prev => [...prev, badge.id]);
        setTimeout(() => {
          setNewlyEarned(prev => prev.filter(id => id !== badge.id));
        }, 5000);
      }

      return {
        ...badge,
        progress,
        earned
      };
    }));
  }, [userEngagement]);

  const trackEngagement = (action: string, data?: any) => {
    setUserEngagement(prev => {
      const updated = { ...prev };
      
      switch (action) {
        case 'read-article':
          updated.articlesRead += 1;
          break;
        case 'language-switch':
          updated.languagesSwitched += 1;
          break;
        case 'category-explore':
          if (data && !prev.categoriesExplored) {
            updated.categoriesExplored = 1;
          } else if (data) {
            updated.categoriesExplored += 1;
          }
          break;
        case 'time-spent':
          updated.minutesSpent += data || 1;
          break;
        case 'visit':
          // Track daily streak logic would go here
          break;
      }

      localStorage.setItem('userEngagement', JSON.stringify(updated));
      return updated;
    });
  };

  // Expose tracking function globally for other components
  useEffect(() => {
    (window as any).trackEngagement = trackEngagement;
  }, []);

  const earnedBadges = badges.filter(badge => badge.earned);
  const inProgressBadges = badges.filter(badge => !badge.earned && badge.progress > 0);

  return (
    <div className="space-y-4">
      {/* Newly earned badges notification */}
      {newlyEarned.length > 0 && (
        <Card className="border-2 border-yellow-300 bg-yellow-50 animate-pulse">
          <CardContent className="p-4">
            <div className="text-center">
              <Trophy className="w-8 h-8 mx-auto text-yellow-600 mb-2" />
              <p className="font-medium text-yellow-800">
                ¡Nueva Insignia Obtenida!
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Earned badges */}
      {earnedBadges.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-2">
            Insignias Obtenidas ({earnedBadges.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {earnedBadges.map(badge => {
              const IconComponent = badge.icon;
              return (
                <Badge key={badge.id} className={badge.color}>
                  <IconComponent className="w-3 h-3 mr-1" />
                  {badge.name}
                </Badge>
              );
            })}
          </div>
        </div>
      )}

      {/* In progress badges */}
      {inProgressBadges.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-2">
            En Progreso
          </h3>
          <div className="space-y-2">
            {inProgressBadges.slice(0, 3).map(badge => {
              const IconComponent = badge.icon;
              return (
                <div key={badge.id} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                  <IconComponent className="w-4 h-4 text-gray-600" />
                  <div className="flex-1">
                    <div className="text-xs font-medium text-gray-700">{badge.name}</div>
                    <div className="w-full bg-gray-200 rounded-full h-1">
                      <div 
                        className="bg-purple-600 h-1 rounded-full"
                        style={{ width: `${badge.progress}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-xs text-gray-500">
                    {Math.round(badge.progress)}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}