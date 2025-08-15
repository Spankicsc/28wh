import { useState } from "react";
import { Article } from "@shared/schema";
import { Eye, Heart, ImageIcon } from "lucide-react";

interface ArticleCardProps {
  article: Article;
}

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

export default function ArticleCard({ article }: ArticleCardProps) {
  const handleClick = () => {
    window.location.href = `/article/${article.id}`;
  };

  return (
    <article 
      onClick={handleClick}
      className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden group magazine-card-hover"
      data-testid={`card-article-${article.id}`}
    >
      <ArticleImage 
        src={article.imageUrl} 
        alt={article.title}
        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
      />
      <div className="p-6">
        <div className="flex items-center space-x-2 mb-3">
          <span className="bg-primary/10 text-primary px-2 py-1 rounded-full text-xs font-medium">
            {article.category}
          </span>
          <span className="text-xs text-magazine-neutral">
            {new Date(article.createdAt!).toLocaleDateString('es-ES')}
          </span>
        </div>
        
        <h3 className="text-xl font-heading font-semibold text-magazine-gray-900 mb-3 leading-tight group-hover:text-primary transition-colors">
          {article.title}
        </h3>
        
        <p className="text-magazine-neutral text-sm mb-4 line-clamp-3">
          {cleanMarkdownText(article.summary)}
        </p>
        
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 magazine-gradient rounded-full flex items-center justify-center">
              <span className="text-white font-medium text-xs">
                {article.authorId.charAt(0).toUpperCase()}
              </span>
            </div>
            <span className="text-sm font-medium text-magazine-gray-900">
              {article.mediaName || 'Editor'}
            </span>
          </div>
          
          <div className="flex items-center space-x-3 text-magazine-neutral">
            <span className="flex items-center space-x-1 text-xs" data-testid={`text-views-${article.id}`}>
              <Eye className="w-3 h-3" />
              <span>{article.views || 0}</span>
            </span>
            <span className="flex items-center space-x-1 text-xs" data-testid={`text-likes-${article.id}`}>
              <Heart className="w-3 h-3" />
              <span>{article.likes || 0}</span>
            </span>
          </div>
        </div>
        
        {/* Source Link */}
        {article.sourceUrl && (
          <div className="pt-3 border-t border-gray-100">
            <a 
              href={article.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-xs text-primary hover:text-primary/80 transition-colors font-medium"
              data-testid={`link-source-${article.id}`}
            >
              Ver fuente original →
            </a>
          </div>
        )}
      </div>
    </article>
  );
}
