import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Clock, BookOpen, Brain, Zap } from "lucide-react";

interface ReadingAnalysis {
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  estimatedTime: number; // in minutes
  wordCount: number;
  complexity: number; // 1-10 scale
  technicalTerms: number;
  readabilityScore: number;
}

interface ReadingDifficultyProps {
  content: string;
  title: string;
}

export function ReadingDifficultyIndicator({ content, title }: ReadingDifficultyProps) {
  const { t } = useLanguage();
  const [analysis, setAnalysis] = useState<ReadingAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(true);

  useEffect(() => {
    analyzeContent(content, title);
  }, [content, title]);

  const analyzeContent = async (text: string, articleTitle: string) => {
    setIsAnalyzing(true);
    
    // Simulate analysis delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Basic text analysis
    const words = text.split(/\s+/).filter(word => word.length > 0);
    const wordCount = words.length;
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const avgWordsPerSentence = wordCount / Math.max(sentences.length, 1);
    
    // Technical terms detection (simplified)
    const technicalKeywords = [
      'farmacéutica', 'pharmaceutical', 'biotecnología', 'biotechnology',
      'ensayo clínico', 'clinical trial', 'epidemiología', 'epidemiology',
      'genómica', 'genomics', 'proteína', 'protein', 'molécula', 'molecule',
      'patente', 'patent', 'FDA', 'COFEPRIS', 'ANVISA'
    ];
    
    const technicalTerms = technicalKeywords.filter(term => 
      text.toLowerCase().includes(term.toLowerCase())
    ).length;

    // Calculate complexity based on various factors
    let complexity = 1;
    if (avgWordsPerSentence > 20) complexity += 2;
    if (avgWordsPerSentence > 15) complexity += 1;
    if (technicalTerms > 3) complexity += 3;
    if (technicalTerms > 1) complexity += 1;
    if (wordCount > 500) complexity += 1;
    if (wordCount > 1000) complexity += 2;

    complexity = Math.min(complexity, 10);

    // Determine difficulty level
    let difficulty: ReadingAnalysis['difficulty'] = 'easy';
    if (complexity >= 7) difficulty = 'expert';
    else if (complexity >= 5) difficulty = 'hard';
    else if (complexity >= 3) difficulty = 'medium';

    // Estimate reading time (average 200 words per minute, adjusted for complexity)
    const baseReadingSpeed = 200;
    const adjustedSpeed = baseReadingSpeed - (complexity * 10);
    const estimatedTime = Math.ceil(wordCount / adjustedSpeed);

    // Readability score (simplified Flesch-like score)
    const readabilityScore = Math.max(100 - (avgWordsPerSentence * 2) - (technicalTerms * 5), 10);

    setAnalysis({
      difficulty,
      estimatedTime,
      wordCount,
      complexity,
      technicalTerms,
      readabilityScore
    });

    setIsAnalyzing(false);
  };

  if (isAnalyzing) {
    return (
      <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
        <Brain className="w-4 h-4 animate-pulse text-gray-400" />
        <span className="text-sm text-gray-600">Analizando contenido...</span>
      </div>
    );
  }

  if (!analysis) return null;

  const difficultyConfig = {
    easy: {
      color: 'bg-green-100 text-green-800 border-green-200',
      icon: BookOpen,
      label: 'Fácil'
    },
    medium: {
      color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      icon: Clock,
      label: 'Medio'
    },
    hard: {
      color: 'bg-orange-100 text-orange-800 border-orange-200',
      icon: Brain,
      label: 'Difícil'
    },
    expert: {
      color: 'bg-red-100 text-red-800 border-red-200',
      icon: Zap,
      label: 'Experto'
    }
  };

  const config = difficultyConfig[analysis.difficulty];
  const IconComponent = config.icon;

  return (
    <div className="space-y-3 p-4 bg-white border rounded-lg shadow-sm">
      <div className="flex items-center justify-between">
        <Badge className={`${config.color} border`}>
          <IconComponent className="w-3 h-3 mr-1" />
          {config.label}
        </Badge>
        <div className="flex items-center gap-1 text-sm text-gray-600">
          <Clock className="w-3 h-3" />
          {analysis.estimatedTime} minutos
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <div className="text-gray-600">Palabras</div>
          <div className="font-medium">{analysis.wordCount.toLocaleString()}</div>
        </div>
        <div>
          <div className="text-gray-600">Términos técnicos</div>
          <div className="font-medium">{analysis.technicalTerms}</div>
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm text-gray-600">Complejidad</span>
          <span className="text-sm font-medium">{analysis.complexity}/10</span>
        </div>
        <Progress value={analysis.complexity * 10} className="h-2" />
      </div>

      <div>
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm text-gray-600">Legibilidad</span>
          <span className="text-sm font-medium">{analysis.readabilityScore}/100</span>
        </div>
        <Progress value={analysis.readabilityScore} className="h-2" />
      </div>
    </div>
  );
}