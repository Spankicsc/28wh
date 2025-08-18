import { useState, useEffect } from "react";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import CommercialBanner from "@/components/ui/commercial-banner";
import Newsletter from "@/components/ui/newsletter";
import ArticleCard from "@/components/ui/article-card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Article } from "@shared/schema";
import { ImageIcon } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { CategorySelector } from "@/components/CategorySelector";
import { formatTimeAgo } from "@/lib/translations";
import { translateArticle } from "@/lib/contentTranslation";
import { InteractiveLearningCorner } from "@/components/ui/interactive-learning-corner";
import { EngagementBadges } from "@/components/ui/engagement-badges";
import { PersonalizedContentFlow } from "@/components/ui/personalized-content-flow";
import { ReadingDifficultyIndicator } from "@/components/ui/reading-difficulty-indicator";
import { TextToSpeech } from "@/components/ui/text-to-speech";

// Función para limpiar texto markdown del summary
function cleanMarkdownText(text: string): string {
  return text
    .replace(/!\[.*?\]\(.*?\)/g, '') // Remover imágenes markdown ![alt](url)
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Convertir enlaces [text](url) a solo text
    .replace(/\*\*(.*?)\*\*/g, '$1') // Remover negritas **text**
    .replace(/\*(.*?)\*/g, '$1') // Remover cursivas *text*
    .replace(/#{1,6}\s+/g, '') // Remover headers # ## ###
    .replace(/\n+/g, ' ') // Convertir saltos de línea a espacios
    .trim();
}

// Component for handling image loading with fallback
function ArticleImage({ src, alt, className }: { src?: string | null; alt: string; className: string }) {
  const [imageError, setImageError] = useState(false);

  if (!src || imageError) {
    return (
      <div className={`${className} bg-gray-100 flex items-center justify-center`}>
        <ImageIcon className="w-8 h-8 text-gray-400" />
      </div>
    );
  }

  return (
    <img 
      src={src} 
      alt={alt}
      className={className}
      onError={() => setImageError(true)}
    />
  );
}

export default function Landing() {
  const { t, language } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [translatedArticles, setTranslatedArticles] = useState<Article[]>([]);
  
  // Show landing page without authentication checks for now
  const { data: articles, isLoading: articlesLoading } = useQuery<Article[]>({
    queryKey: ["/api/articles"],
  });

  // Efecto para traducir artículos cuando cambia el idioma
  useEffect(() => {
    if (articles && articles.length > 0) {
      if (language === 'es') {
        setTranslatedArticles(articles);
      } else {
        // Traducir artículos a otros idiomas
        const translateAllArticles = async () => {
          try {
            const translated = await Promise.all(
              articles.map(article => translateArticle(article, language))
            );
            setTranslatedArticles(translated);
          } catch (error) {
            console.warn('Failed to translate articles:', error);
            setTranslatedArticles(articles); // Fallback a originales
          }
        };
        translateAllArticles();
      }
    }
  }, [articles, language]);

  // Filtrar artículos traducidos por categoría y término de búsqueda
  const articlesToUse = translatedArticles.length > 0 ? translatedArticles : (articles || []);
  const filteredArticles = articlesToUse?.filter(article => {
    const matchesCategory = !selectedCategory || article.category === selectedCategory;
    const matchesSearch = !searchTerm || 
      article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.summary.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch && article.published;
  }) || [];

  return (
    <div className="min-h-screen bg-magazine-gray-50">
      <Header />
      <CommercialBanner />
      
      {/* Selector de categorías estético debajo del banner */}
      <CategorySelector 
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
      />
      {/* Featured Article Section - Compact */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          {articlesLoading ? (
            <div className="grid lg:grid-cols-2 gap-6 items-center max-w-5xl mx-auto">
              <div>
                <div className="h-6 bg-gray-200 rounded animate-pulse mb-3 w-32"></div>
                <div className="h-8 bg-gray-200 rounded animate-pulse mb-4"></div>
                <div className="h-4 bg-gray-200 rounded animate-pulse mb-3"></div>
                <div className="h-10 bg-gray-200 rounded animate-pulse w-40"></div>
              </div>
              <div className="w-full h-64 bg-gray-200 rounded-xl animate-pulse"></div>
            </div>
          ) : filteredArticles && filteredArticles.length > 0 ? (
            <div className="grid lg:grid-cols-2 gap-8 items-center max-w-5xl mx-auto">
              {/* Content */}
              <div className="order-2 lg:order-1">
                {/* Header with category and source */}
                <div className="flex items-center gap-3 mb-3">
                  <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium">
                    {filteredArticles[0].category}
                  </span>
                  <span className="text-magazine-neutral text-sm">
                    {filteredArticles[0].mediaName || t.author}
                  </span>
                  <span className="text-sm text-magazine-neutral">
                    {filteredArticles[0].createdAt ? formatTimeAgo(new Date(filteredArticles[0].createdAt), t) : t.time.just_now}
                  </span>
                </div>

                {/* Title */}
                <h1 className="text-2xl lg:text-3xl font-heading font-bold text-magazine-gray-900 mb-4 leading-tight">
                  {filteredArticles[0].title}
                </h1>

                {/* Summary */}
                <p className="text-magazine-neutral mb-6 leading-relaxed line-clamp-3">
                  {cleanMarkdownText(filteredArticles[0].summary)}
                </p>

                {/* Stats and action */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <svg className="w-4 h-4 text-magazine-neutral" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
                      </svg>
                      <span className="text-sm text-magazine-neutral">{filteredArticles[0].views}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                      </svg>
                      <span className="text-sm text-magazine-neutral">{filteredArticles[0].likes}</span>
                    </div>
                  </div>
                  <Button 
                    onClick={() => window.location.href = `/article/${filteredArticles[0].id}`}
                    className="magazine-gradient text-white px-4 py-2 text-sm font-medium hover:shadow-lg transition-all"
                    data-testid="button-read-featured"
                  >
                    {t.read_more}
                  </Button>
                </div>
              </div>

              {/* Featured image */}
              <div className="relative order-1 lg:order-2">
                <ArticleImage 
                  src={filteredArticles[0].imageUrl} 
                  alt={filteredArticles[0].title}
                  className="rounded-xl shadow-lg w-full h-64 object-cover"
                />
                {filteredArticles[0].sourceUrl && (
                  <a 
                    href={filteredArticles[0].sourceUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-sm p-2 rounded-lg shadow-md hover:bg-white transition-colors"
                  >
                    <div className="flex items-center gap-1">
                      <svg className="w-3 h-3 text-magazine-neutral" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M14,3V5H17.59L7.76,14.83L9.17,16.24L19,6.41V10H21V3M19,19H5V5H12V3H5C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V12H19V19Z"/>
                      </svg>
                      <span className="text-xs text-magazine-neutral">{t.source}</span>
                    </div>
                  </a>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 magazine-gradient rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z"/>
                </svg>
              </div>
              <h3 className="text-xl font-heading font-semibold text-magazine-gray-900 mb-2">
                {t.loading_main_news}
              </h3>
              <p className="text-magazine-neutral">
                {t.preparing_latest_content}
              </p>
            </div>
          )}
        </div>
      </section>
      {/* Articles Preview Section - Compact */}
      <section className="py-12 bg-magazine-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-heading font-bold text-magazine-gray-900 mb-3">
              {t.latest_news_title.split(' ')[0]} <span className="magazine-gradient-text">{t.latest_news_title.split(' ')[1]}</span>
            </h2>
            <p className="text-lg text-magazine-neutral">{t.empowering_news_desc}</p>
          </div>
          
          {articlesLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl shadow-lg overflow-hidden">
                  <div className="w-full h-48 bg-gray-200 animate-pulse"></div>
                  <div className="p-6">
                    <div className="h-4 bg-gray-200 rounded animate-pulse mb-3"></div>
                    <div className="h-6 bg-gray-200 rounded animate-pulse mb-3"></div>
                    <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredArticles && filteredArticles.length > 0 ? (
            <>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredArticles.slice(1, 7).map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>
              <div className="text-center mt-8">
                <Button 
                  onClick={() => window.location.href = "/api/login"}
                  className="magazine-gradient text-white px-6 py-2 text-base font-medium hover:shadow-lg transition-all"
                  data-testid="button-login-articles"
                >
                  {t.view_all_articles}
                </Button>
              </div>
            </>
          ) : (
            <div className="text-center py-16">
              <div className="w-24 h-24 magazine-gradient rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z"/>
                </svg>
              </div>
              <h3 className="text-2xl font-heading font-semibold text-magazine-gray-900 mb-4">
                {t.coming_soon_articles}
              </h3>
              <p className="text-magazine-neutral mb-8">
                {t.preparing_content}
              </p>
            </div>
          )}
        </div>
      </section>
      {/* Advanced Features Section */}
      <section className="py-16 bg-gradient-to-br from-purple-50 to-indigo-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-heading font-bold text-magazine-gray-900 mb-4">
              Experiencia de Lectura Avanzada
            </h2>
            <p className="text-lg text-magazine-neutral max-w-2xl mx-auto">
              Descubre nuevas formas de interactuar con el contenido
            </p>
          </div>
          
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Interactive Learning Corner */}
            <div className="lg:col-span-1">
              <InteractiveLearningCorner />
            </div>
            
            {/* Personalized Content Flow */}
            <div className="lg:col-span-1">
              {filteredArticles.length > 0 && (
                <PersonalizedContentFlow 
                  articles={filteredArticles.slice(0, 6)} 
                  onArticleSelect={(article) => window.location.href = `/article/${article.id}`}
                />
              )}
            </div>
            
            {/* Engagement & Analysis */}
            <div className="lg:col-span-1 space-y-6">
              <EngagementBadges />
              {filteredArticles.length > 0 && (
                <>
                  <ReadingDifficultyIndicator 
                    content={filteredArticles[0].content || filteredArticles[0].summary}
                    title={filteredArticles[0].title}
                  />
                  <TextToSpeech 
                    text={filteredArticles[0].content || filteredArticles[0].summary}
                    title={`Escuchar: ${filteredArticles[0].title}`}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <Newsletter />
      {/* Features Section - Moved above footer */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-heading font-bold text-magazine-gray-900 mb-4">28WH.News</h2>
            <p className="text-xl text-magazine-neutral">
              {t.platform_description}
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 magazine-gradient rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
              </div>
              <h3 className="text-xl font-heading font-semibold mb-2">{t.exclusive_content}</h3>
              <p className="text-magazine-neutral">
                {t.exclusive_content_desc}
              </p>
            </div>
            
            <div className="text-center p-6">
              <div className="w-16 h-16 magazine-gradient rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                </svg>
              </div>
              <h3 className="text-xl font-heading font-semibold mb-2">{t.daily_updates}</h3>
              <p className="text-magazine-neutral">
                {t.daily_updates_desc}
              </p>
            </div>
            
            <div className="text-center p-6">
              <div className="w-16 h-16 magazine-gradient rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M16 4c0-1.11.89-2 2-2s2 .89 2 2-.89 2-2 2-2-.89-2-2zm4 18v-6h2.5l-2.54-7.63A2.996 2.996 0 0 0 17.06 7H16.94c-1.32 0-2.47.82-2.94 2.06L11.5 16H14v6h6z"/>
                </svg>
              </div>
              <h3 className="text-xl font-heading font-semibold mb-2">{t.female_community}</h3>
              <p className="text-magazine-neutral">
                {t.female_community_desc}
              </p>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
