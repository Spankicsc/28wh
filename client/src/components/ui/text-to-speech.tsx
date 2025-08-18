import { useState, useRef } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Play, Pause, Square, Volume2, VolumeX, SkipForward, SkipBack } from "lucide-react";

interface TextToSpeechProps {
  text: string;
  title?: string;
  autoHighlight?: boolean;
}

export function TextToSpeech({ text, title, autoHighlight = true }: TextToSpeechProps) {
  const { language } = useLanguage();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [rate, setRate] = useState(1);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const getLanguageCode = () => {
    switch (language) {
      case 'es': return 'es-ES';
      case 'pt': return 'pt-BR';
      case 'en': return 'en-US';
      default: return 'es-ES';
    }
  };

  const startSpeech = () => {
    if (!('speechSynthesis' in window)) {
      alert('Tu navegador no soporta síntesis de voz');
      return;
    }

    // Stop any current speech
    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = getLanguageCode();
    utterance.rate = rate;
    utterance.volume = isMuted ? 0 : 1;

    utterance.onstart = () => {
      setIsPlaying(true);
      setIsPaused(false);
      startProgressTracking();
    };

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
      setProgress(100);
      stopProgressTracking();
    };

    utterance.onerror = () => {
      setIsPlaying(false);
      setIsPaused(false);
      stopProgressTracking();
    };

    utterance.onpause = () => {
      setIsPaused(true);
      stopProgressTracking();
    };

    utterance.onresume = () => {
      setIsPaused(false);
      startProgressTracking();
    };

    utteranceRef.current = utterance;
    speechSynthesis.speak(utterance);
  };

  const pauseSpeech = () => {
    if (speechSynthesis.speaking && !speechSynthesis.paused) {
      speechSynthesis.pause();
    }
  };

  const resumeSpeech = () => {
    if (speechSynthesis.paused) {
      speechSynthesis.resume();
    }
  };

  const stopSpeech = () => {
    speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
    setProgress(0);
    stopProgressTracking();
  };

  const startProgressTracking = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    
    const words = text.split(' ').length;
    const estimatedDuration = (words / (rate * 150)) * 60 * 1000; // ~150 words per minute
    const updateInterval = estimatedDuration / 100; // Update 100 times during speech

    let currentProgress = 0;
    intervalRef.current = setInterval(() => {
      currentProgress += 1;
      if (currentProgress <= 100) {
        setProgress(currentProgress);
      } else {
        stopProgressTracking();
      }
    }, updateInterval);
  };

  const stopProgressTracking = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    if (utteranceRef.current) {
      utteranceRef.current.volume = isMuted ? 1 : 0;
    }
  };

  const changeRate = (newRate: number) => {
    setRate(newRate);
    if (isPlaying) {
      // Restart with new rate
      stopSpeech();
      setTimeout(() => startSpeech(), 100);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Volume2 className="w-5 h-5 text-purple-600" />
          {title || 'Lectura en Voz Alta'}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Progreso</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Main Controls */}
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => changeRate(Math.max(0.5, rate - 0.25))}
            disabled={isPlaying}
          >
            <SkipBack className="w-4 h-4" />
          </Button>

          {!isPlaying ? (
            <Button
              onClick={startSpeech}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              <Play className="w-4 h-4 mr-2" />
              Reproducir
            </Button>
          ) : isPaused ? (
            <Button
              onClick={resumeSpeech}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              <Play className="w-4 h-4 mr-2" />
              Continuar
            </Button>
          ) : (
            <Button
              onClick={pauseSpeech}
              className="bg-yellow-600 hover:bg-yellow-700 text-white"
            >
              <Pause className="w-4 h-4 mr-2" />
              Pausar
            </Button>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={stopSpeech}
            disabled={!isPlaying && !isPaused}
          >
            <Square className="w-4 h-4" />
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => changeRate(Math.min(2, rate + 0.25))}
            disabled={isPlaying}
          >
            <SkipForward className="w-4 h-4" />
          </Button>
        </div>

        {/* Secondary Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleMute}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </Button>
            <span className="text-xs text-gray-600">
              {isMuted ? 'Silenciado' : 'Audio'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-600">Velocidad:</span>
            <select
              value={rate}
              onChange={(e) => changeRate(Number(e.target.value))}
              disabled={isPlaying}
              className="text-xs border rounded px-1 py-0.5"
            >
              <option value="0.5">0.5x</option>
              <option value="0.75">0.75x</option>
              <option value="1">1x</option>
              <option value="1.25">1.25x</option>
              <option value="1.5">1.5x</option>
              <option value="2">2x</option>
            </select>
          </div>
        </div>

        {/* Language indicator */}
        <div className="text-center">
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
            Idioma: {language === 'es' ? 'Español' : language === 'pt' ? 'Português' : 'English'}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}