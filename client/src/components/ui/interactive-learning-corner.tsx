import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookOpen, Globe, TrendingUp, Award, Volume2 } from "lucide-react";

interface CulturalInsight {
  id: string;
  title: string;
  content: string;
  category: 'health' | 'business' | 'science' | 'culture';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  language: 'es' | 'en' | 'pt';
}

const culturalInsights: CulturalInsight[] = [
  {
    id: '1',
    title: 'Healthcare Innovation in Latin America',
    content: 'Latin American countries are leading in telemedicine adoption, with Mexico showing 40% growth in digital health platforms during 2024.',
    category: 'health',
    difficulty: 'intermediate',
    language: 'en'
  },
  {
    id: '2',
    title: 'Inovação em Saúde na América Latina',
    content: 'Os países latino-americanos estão liderando na adoção de telemedicina, com o México mostrando 40% de crescimento em plataformas de saúde digital.',
    category: 'health',
    difficulty: 'intermediate',
    language: 'pt'
  },
  {
    id: '3',
    title: 'Innovación en Salud en Latinoamérica',
    content: 'Los países latinoamericanos están liderando en adopción de telemedicina, con México mostrando 40% de crecimiento en plataformas de salud digital.',
    category: 'health',
    difficulty: 'intermediate',
    language: 'es'
  },
  {
    id: '4',
    title: 'Women in Pharmaceutical Leadership',
    content: 'Female executives now represent 35% of pharmaceutical C-suite positions globally, with Mexico leading growth at 45% representation.',
    category: 'business',
    difficulty: 'advanced',
    language: 'en'
  },
  {
    id: '5',
    title: 'Mulheres na Liderança Farmacêutica',
    content: 'Executivas femininas agora representam 35% dos cargos de alta direção farmacêutica globalmente, com o México liderando o crescimento.',
    category: 'business',
    difficulty: 'advanced',
    language: 'pt'
  }
];

const categoryIcons = {
  health: BookOpen,
  business: TrendingUp,
  science: Globe,
  culture: Award
};

const difficultyColors = {
  beginner: 'bg-green-100 text-green-800',
  intermediate: 'bg-yellow-100 text-yellow-800',
  advanced: 'bg-red-100 text-red-800'
};

export function InteractiveLearningCorner() {
  const { language, t } = useLanguage();
  const [currentInsight, setCurrentInsight] = useState<CulturalInsight | null>(null);
  const [readingProgress, setReadingProgress] = useState(0);
  const [isReading, setIsReading] = useState(false);

  useEffect(() => {
    // Filter insights by current language
    const languageInsights = culturalInsights.filter(insight => insight.language === language);
    if (languageInsights.length > 0) {
      setCurrentInsight(languageInsights[Math.floor(Math.random() * languageInsights.length)]);
    }
  }, [language]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isReading && readingProgress < 100) {
      interval = setInterval(() => {
        setReadingProgress(prev => Math.min(prev + 2, 100));
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isReading, readingProgress]);

  const handleStartReading = () => {
    setIsReading(true);
    setReadingProgress(0);
  };

  const handleTextToSpeech = () => {
    if (currentInsight && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(currentInsight.content);
      utterance.lang = language === 'es' ? 'es-ES' : language === 'pt' ? 'pt-BR' : 'en-US';
      speechSynthesis.speak(utterance);
    }
  };

  if (!currentInsight) return null;

  const IconComponent = categoryIcons[currentInsight.category];

  return (
    <Card className="w-full max-w-md mx-auto bg-gradient-to-br from-purple-50 to-indigo-50 border-purple-200">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-purple-900 flex items-center gap-2">
            <IconComponent className="w-5 h-5" />
            Rincón de Aprendizaje
          </CardTitle>
          <Badge className={difficultyColors[currentInsight.difficulty]}>
            {currentInsight.difficulty}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h3 className="font-medium text-gray-900 mb-2">{currentInsight.title}</h3>
          <p className="text-sm text-gray-700 leading-relaxed">{currentInsight.content}</p>
        </div>
        
        {/* Reading Progress Bar */}
        {isReading && (
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-purple-600 h-2 rounded-full transition-all duration-100"
              style={{ width: `${readingProgress}%` }}
            />
          </div>
        )}

        <div className="flex gap-2">
          <Button 
            onClick={handleStartReading}
            size="sm" 
            variant="outline"
            className="flex-1"
            disabled={isReading}
          >
            <BookOpen className="w-4 h-4 mr-2" />
            {isReading ? 'Leyendo...' : 'Comenzar Lectura'}
          </Button>
          <Button 
            onClick={handleTextToSpeech}
            size="sm" 
            variant="outline"
          >
            <Volume2 className="w-4 h-4" />
          </Button>
        </div>

        {readingProgress === 100 && (
          <div className="text-center">
            <Badge className="bg-green-100 text-green-800">
              Lectura Completada 🎉
            </Badge>
          </div>
        )}
      </CardContent>
    </Card>
  );
}