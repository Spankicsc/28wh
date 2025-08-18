import { JSDOM } from 'jsdom';

export interface ImageCandidate {
  url: string;
  alt?: string;
  score: number;
  width?: number;
  height?: number;
  aspectRatio?: number;
  isRelevant: boolean;
  isDecorative: boolean;
}

export class ImageAnalyzer {
  private decorativeKeywords = [
    'banner', 'ad', 'advertisement', 'logo', 'icon', 'button', 'decoration',
    'arrow', 'bullet', 'separator', 'divider', 'background', 'texture',
    'social', 'share', 'follow', 'subscribe', 'newsletter'
  ];

  private relevantKeywords = [
    'news', 'article', 'story', 'report', 'featured', 'main', 'primary',
    'content', 'photo', 'image', 'picture', 'mujer', 'woman', 'salud',
    'health', 'medicina', 'pharmaceutical', 'ciencia', 'science', 'industry'
  ];

  async analyzeArticleImages(htmlContent: string, articleTitle: string, articleUrl: string): Promise<ImageCandidate[]> {
    try {
      const dom = new JSDOM(htmlContent);
      const document = dom.window.document;
      
      const images = Array.from(document.querySelectorAll('img'));
      const candidates: ImageCandidate[] = [];

      for (const img of images) {
        const candidate = await this.analyzeImage(img, articleTitle, articleUrl);
        if (candidate) {
          candidates.push(candidate);
        }
      }

      // Sort by relevance score
      return candidates.sort((a, b) => b.score - a.score);
    } catch (error) {
      console.error('Error analyzing images:', error);
      return [];
    }
  }

  private async analyzeImage(img: HTMLImageElement, articleTitle: string, articleUrl: string): Promise<ImageCandidate | null> {
    const src = img.src || img.getAttribute('data-src') || img.getAttribute('data-lazy-src');
    if (!src) return null;

    // Resolve relative URLs
    const imageUrl = this.resolveUrl(src, articleUrl);
    
    const alt = img.alt || '';
    const className = img.className || '';
    const id = img.id || '';
    
    // Get dimensions if available
    const width = img.width || parseInt(img.getAttribute('width') || '0');
    const height = img.height || parseInt(img.getAttribute('height') || '0');
    const aspectRatio = width && height ? width / height : undefined;

    // Calculate relevance score
    let score = 0;
    let isRelevant = false;
    let isDecorative = false;

    // Check if image is decorative
    if (this.isDecorativeImage(src, alt, className, id)) {
      isDecorative = true;
      score -= 50;
    }

    // Check if image is relevant to content
    if (this.isRelevantImage(src, alt, className, id, articleTitle)) {
      isRelevant = true;
      score += 30;
    }

    // Size scoring (prefer larger images)
    if (width && height) {
      if (width >= 300 && height >= 200) {
        score += 20;
      }
      if (width >= 600 && height >= 400) {
        score += 30;
      }
      
      // Prefer landscape orientation for article images
      if (aspectRatio && aspectRatio >= 1.2 && aspectRatio <= 2.0) {
        score += 15;
      }
    }

    // Position scoring (images near top are more likely to be main images)
    const position = this.getImagePosition(img);
    if (position === 'hero' || position === 'top') {
      score += 25;
    }

    // Alt text quality scoring
    if (alt.length > 10 && alt.length < 150) {
      score += 10;
    }

    // File format preferences
    if (src.includes('.jpg') || src.includes('.jpeg') || src.includes('.webp')) {
      score += 5;
    }

    // High quality image indicators
    if (src.includes('high-res') || src.includes('hd') || src.includes('large')) {
      score += 10;
    }

    return {
      url: imageUrl,
      alt,
      score,
      width: width || undefined,
      height: height || undefined,
      aspectRatio,
      isRelevant,
      isDecorative
    };
  }

  private isDecorativeImage(src: string, alt: string, className: string, id: string): boolean {
    const allText = `${src} ${alt} ${className} ${id}`.toLowerCase();
    return this.decorativeKeywords.some(keyword => allText.includes(keyword));
  }

  private isRelevantImage(src: string, alt: string, className: string, id: string, title: string): boolean {
    const allText = `${src} ${alt} ${className} ${id} ${title}`.toLowerCase();
    return this.relevantKeywords.some(keyword => allText.includes(keyword));
  }

  private getImagePosition(img: HTMLImageElement): 'hero' | 'top' | 'middle' | 'bottom' {
    const parent = img.parentElement;
    if (!parent) return 'middle';

    // Check if it's in a hero section
    const heroSelectors = ['hero', 'banner', 'featured', 'main-image', 'article-image'];
    for (const selector of heroSelectors) {
      if (parent.className.includes(selector) || parent.id.includes(selector)) {
        return 'hero';
      }
    }

    // Simple position estimation based on DOM order
    const allImages = Array.from(img.ownerDocument.querySelectorAll('img'));
    const position = allImages.indexOf(img);
    const total = allImages.length;

    if (position < total * 0.2) return 'top';
    if (position > total * 0.8) return 'bottom';
    return 'middle';
  }

  private resolveUrl(url: string, baseUrl: string): string {
    try {
      return new URL(url, baseUrl).href;
    } catch {
      return url;
    }
  }

  async getBestImage(htmlContent: string, articleTitle: string, articleUrl: string): Promise<string | null> {
    const candidates = await this.analyzeArticleImages(htmlContent, articleTitle, articleUrl);
    
    // Filter out decorative images and get the best scoring relevant image
    const relevantImages = candidates.filter(img => !img.isDecorative && img.score > 0);
    
    if (relevantImages.length === 0) {
      // If no relevant images found, try to get the best overall image
      const bestOverall = candidates.filter(img => img.score > -20)[0];
      return bestOverall?.url || null;
    }

    return relevantImages[0].url;
  }

  async extractImageMetadata(imageUrl: string): Promise<{ width?: number; height?: number; format?: string } | null> {
    try {
      // For now, we'll extract metadata from URL patterns
      // This could be enhanced with actual image analysis libraries
      const format = this.getImageFormat(imageUrl);
      
      // Extract dimensions from URL if present (common pattern: image_300x200.jpg)
      const dimensionMatch = imageUrl.match(/(\d+)x(\d+)/);
      if (dimensionMatch) {
        return {
          width: parseInt(dimensionMatch[1]),
          height: parseInt(dimensionMatch[2]),
          format
        };
      }

      return { format };
    } catch (error) {
      console.error('Error extracting image metadata:', error);
      return null;
    }
  }

  private getImageFormat(url: string): string | undefined {
    const match = url.match(/\.(jpg|jpeg|png|webp|gif|svg)(\?|$)/i);
    return match ? match[1].toLowerCase() : undefined;
  }
}

export const imageAnalyzer = new ImageAnalyzer();