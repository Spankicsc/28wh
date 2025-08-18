import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Article } from "@shared/schema";
import { Heart, TrendingUp, Clock, ArrowRight, Sparkles } from "lucide-react";

interface UserPreferences {
  favoriteCategories: string[];
  readingHistory: string[];
  engagementPatterns: {
    timeOfDay: 'morning' | 'afternoon' | 'evening';
    sessionLength: 'short' | 'medium' | 'long';
    difficulty: 'easy' | 'medium' | 'hard';
  };
  interests: string[];
}

interface PersonalizedContentFlowProps {
  articles: Article[];
  onArticleSelect: (article: Article) => void;
}

export function PersonalizedContentFlow({ articles, onArticleSelect }: PersonalizedContentFlowProps) {
  const { t } = useLanguage();
  const [preferences, setPreferences] = useState<UserPreferences>({
    favoriteCategories: [],
    readingHistory: [],
    engagementPatterns: {
      timeOfDay: 'morning',
      sessionLength: 'medium',
      difficulty: 'medium'
    },
    interests: []
  });
  const [recommendedArticles, setRecommendedArticles] = useState<Article[]>([]);
  const [currentFlow, setCurrentFlow] = useState<'discover' | 'trending' | 'personalized'>('discover');

  useEffect(() => {
    // Load user preferences from localStorage
    const saved = localStorage.getItem('userPreferences');
    if (saved) {
      setPreferences(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    generateRecommendations();
  }, [articles, preferences, currentFlow]);

  const generateRecommendations = () => {
    if (!articles.length) return;

    let filtered = [...articles];

    switch (currentFlow) {
      case 'personalized':
        // Filter by favorite categories
        if (preferences.favoriteCategories.length > 0) {
          filtered = filtered.filter(article => 
            preferences.favoriteCategories.includes(article.category)
          );
        }
        
        // Exclude recently read
        filtered = filtered.filter(article => 
          !preferences.readingHistory.includes(article.id.toString())
        );
        
        // Sort by relevance score
        filtered.sort((a, b) => calculateRelevanceScore(b) - calculateRelevanceScore(a));
        break;

      case 'trending':
        // Sort by engagement metrics
        filtered.sort((a, b) => (b.views + b.likes * 2) - (a.views + a.likes * 2));
        break;

      case 'discover':
        // Mix of recent and diverse content
        filtered = filtered.slice().sort(() => Math.random() - 0.5);
        break;
    }

    setRecommendedArticles(filtered.slice(0, 6));
  };

  const calculateRelevanceScore = (article: Article): number => {
    let score = 0;
    
    // Category preference
    if (preferences.favoriteCategories.includes(article.category)) {
      score += 10;
    }
    
    // Recency
    const daysSincePublished = Math.floor(
      (Date.now() - new Date(article.createdAt!).getTime()) / (1000 * 60 * 60 * 24)
    );
    score += Math.max(5 - daysSincePublished, 0);
    
    // Engagement
    score += (article.views * 0.1) + (article.likes * 0.5);
    
    return score;
  };

  const handleCategoryInterest = (category: string) => {
    setPreferences(prev => {
      const updated = {
        ...prev,
        favoriteCategories: prev.favoriteCategories.includes(category)
          ? prev.favoriteCategories.filter(c => c !== category)
          : [...prev.favoriteCategories, category]
      };
      localStorage.setItem('userPreferences', JSON.stringify(updated));
      return updated;
    });
  };

  const handleArticleClick = (article: Article) => {
    // Track reading history
    setPreferences(prev => {
      const updated = {
        ...prev,
        readingHistory: [article.id.toString(), ...prev.readingHistory.slice(0, 19)] // Keep last 20
      };
      localStorage.setItem('userPreferences', JSON.stringify(updated));
      return updated;
    });
    
    onArticleSelect(article);
  };

  const flowConfigs = {
    discover: {
      title: 'Descubrir',
      icon: Sparkles,
      color: 'text-purple-600'
    },
    trending: {
      title: 'Tendencias',
      icon: TrendingUp,
      color: 'text-orange-600'
    },
    personalized: {
      title: 'Para Ti',
      icon: Heart,
      color: 'text-pink-600'
    }
  };

  return (
    <div className="space-y-6">
      {/* Flow Selection */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {Object.entries(flowConfigs).map(([flow, config]) => {
          const IconComponent = config.icon;
          return (
            <Button
              key={flow}
              variant={currentFlow === flow ? "default" : "outline"}
              size="sm"
              onClick={() => setCurrentFlow(flow as any)}
              className="whitespace-nowrap"
            >
              <IconComponent className={`w-4 h-4 mr-2 ${config.color}`} />
              {config.title}
            </Button>
          );
        })}
      </div>

      {/* Category Interests (for personalized flow) */}
      {currentFlow === 'personalized' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Tus Intereses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {['Salud', 'Empoderamiento', 'Industria', 'Ciencia', 'Liderazgo'].map(category => (
                <Badge
                  key={category}
                  variant={preferences.favoriteCategories.includes(category) ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => handleCategoryInterest(category)}
                >
                  {preferences.favoriteCategories.includes(category) && <Heart className="w-3 h-3 mr-1" />}
                  {category}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recommended Articles */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {recommendedArticles.map((article, index) => (
          <Card 
            key={article.id} 
            className="cursor-pointer hover:shadow-lg transition-all duration-200 group"
            onClick={() => handleArticleClick(article)}
          >
            <CardContent className="p-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="text-xs">
                    {article.category}
                  </Badge>
                  {index === 0 && currentFlow === 'trending' && (
                    <Badge className="bg-orange-100 text-orange-800">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      #{index + 1}
                    </Badge>
                  )}
                  {currentFlow === 'personalized' && (
                    <Badge className="bg-pink-100 text-pink-800">
                      <Heart className="w-3 h-3 mr-1" />
                      {Math.round(calculateRelevanceScore(article))}%
                    </Badge>
                  )}
                </div>
                
                <h3 className="font-medium text-gray-900 leading-tight group-hover:text-primary transition-colors">
                  {article.title}
                </h3>
                
                <p className="text-sm text-gray-600 line-clamp-2">
                  {article.summary}
                </p>
                
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(article.createdAt!).toLocaleDateString()}
                  </div>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Reading Progress */}
      {preferences.readingHistory.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Progreso de Lectura</p>
                <p className="text-xs text-gray-600">
                  {preferences.readingHistory.length} artículos leídos
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-16 h-2 bg-gray-200 rounded-full">
                  <div 
                    className="h-2 bg-primary rounded-full"
                    style={{ width: `${Math.min((preferences.readingHistory.length / 10) * 100, 100)}%` }}
                  />
                </div>
                <span className="text-xs text-gray-500">
                  {Math.min(preferences.readingHistory.length, 10)}/10
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}