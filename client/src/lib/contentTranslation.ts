// Sistema de traducción de contenido dinámico usando OpenAI
import { LanguageCode } from '../contexts/LanguageContext';

interface TranslationCache {
  [key: string]: {
    [lang in LanguageCode]?: string;
  };
}

// Cache en memoria para evitar re-traducciones
const translationCache: TranslationCache = {};

// Función para generar una clave de cache única
function getCacheKey(text: string): string {
  return text.toLowerCase().trim().slice(0, 100);
}

// Función principal de traducción
export async function translateContent(
  text: string, 
  targetLanguage: LanguageCode,
  contentType: 'title' | 'summary' | 'category' = 'summary'
): Promise<string> {
  // Si el idioma es español o texto vacío, retornar el texto original
  if (targetLanguage === 'es' || !text || !text.trim()) {
    return text;
  }

  const cacheKey = getCacheKey(text);
  
  // Verificar cache
  if (translationCache[cacheKey]?.[targetLanguage]) {
    return translationCache[cacheKey][targetLanguage]!;
  }

  try {
    const response = await fetch('/api/translate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        targetLanguage,
        contentType
      }),
    });

    if (!response.ok) {
      throw new Error(`Translation failed: ${response.status}`);
    }

    const { translatedText } = await response.json();
    
    // Guardar en cache
    if (!translationCache[cacheKey]) {
      translationCache[cacheKey] = {};
    }
    translationCache[cacheKey][targetLanguage] = translatedText;
    
    return translatedText;
  } catch (error) {
    console.warn('Translation failed, using original text:', error);
    return text; // Fallback al texto original
  }
}

// Hook para traducir múltiples campos de un artículo
export async function translateArticle(article: any, language: LanguageCode) {
  if (language === 'es') {
    return article; // Retornar original si es español
  }

  try {
    const [translatedTitle, translatedSummary, translatedCategory] = await Promise.all([
      translateContent(article.title, language, 'title'),
      translateContent(article.summary, language, 'summary'),
      translateContent(article.category, language, 'category')
    ]);

    return {
      ...article,
      title: translatedTitle,
      summary: translatedSummary,
      category: translatedCategory
    };
  } catch (error) {
    console.warn('Article translation failed:', error);
    return article; // Fallback al artículo original
  }
}

// Función para traducir arrays de artículos
export async function translateArticles(articles: any[], language: LanguageCode): Promise<any[]> {
  if (language === 'es') {
    return articles;
  }

  const { translateArticle } = useArticleTranslation();
  
  try {
    const translatedArticles = await Promise.all(
      articles.map(article => translateArticle(article, language))
    );
    
    return translatedArticles;
  } catch (error) {
    console.warn('Batch article translation failed:', error);
    return articles;
  }
}