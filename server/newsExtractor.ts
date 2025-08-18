import { Article } from "@shared/schema";
import { nanoid } from "nanoid";
import { ObjectStorageService } from "./objectStorage";
import OpenAI from "openai";
import { MultiRSSProcessor } from "./multiRssProcessor";
import { imageAnalyzer } from './imageAnalyzer';

interface RSSFeedItem {
  title: string;
  url: string;
  source: string;
  publishedAt: string;
  description?: string;
  imageUrl?: string;
}

interface RSSResponse {
  items: Array<{
    title: string;
    url: string;
    description: string;
    published: string;
    author: string;
    image?: string;
  }>;
}

interface GPTNewsItem {
  title: string;
  summary: string;
  content: string;
  sourceUrl: string;
  sourceName: string;
  category: string;
  imageUrl?: string;
  credibilityScore: number;
  region: string;
  language: string;
}

export class NewsExtractor {
  private readonly rssUrl = "https://rss.app/feeds/v1.1/_LnEf3dnl0Lsp33YH.json"; // Legacy RSS feed for fallback
  private objectStorageService = new ObjectStorageService();
  private openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  private multiRssProcessor = new MultiRSSProcessor();
  
  // Extract source name from URL domain
  private getSourceFromUrl(url: string): string {
    try {
      const domain = new URL(url).hostname.toLowerCase();
      
      // Map domains to readable source names (includes legacy + new RSS feeds)
      const sourceMap: { [key: string]: string } = {
        // Legacy sources
        'consultorsalud.com.mx': 'ConsultorSalud México',
        'consultorsalud.com': 'ConsultorSalud México',
        'vanguardia-industrial.net': 'Vanguardia Industrial',
        'eleconomista.com.mx': 'El Economista México',
        'lasfuriasmagazine.com': 'Las Furias Magazine',
        'diariodelcauca.com.co': 'Diario del Cauca',
        'siete24.mx': 'Siete24 Noticias',
        'jornada.com.mx': 'La Jornada México',
        'eltiempo.com': 'El Tiempo',
        'ciudadania-express.com': 'Ciudadanía Express',
        'jorgecastronoriega.com': 'Jorge Castro Noriega',
        'twitter.com': 'El Debate',
        'x.com': 'El Debate',
        'mundoejecutivo.com.mx': 'Mundo Ejecutivo México',
        'www.mundoejecutivo.com.mx': 'Mundo Ejecutivo México',
        'forbes.com.mx': 'Forbes México',
        'forbes.com': 'Forbes',
        'expansion.mx': 'Expansión México',
        'milenio.com': 'Milenio',
        'eluniversal.com.mx': 'El Universal México',
        // New RSS feed sources
        'who.int': 'OMS/WHO',
        'paho.org': 'OPS/PAHO',
        'gob.mx': 'Gobierno de México',
        'unwomen.org': 'ONU Mujeres',
        'fiercepharma.com': 'FiercePharma',
        'roche.com': 'Roche',
        'sanofi.com': 'Sanofi',
        'nature.com': 'Nature',
        'sciencedaily.com': 'Science Daily',
        'pmfarma.com': 'PMFarma',
        'informabtl.com': 'InformaBTL',
        'news.google.com': 'Google News'
      };
      
      // Check for exact domain match
      if (sourceMap[domain]) {
        return sourceMap[domain];
      }
      
      // Check for partial domain match
      for (const [key, value] of Object.entries(sourceMap)) {
        if (domain.includes(key)) {
          return value;
        }
      }
      
      // Fallback: extract readable name from domain
      // Remove www. first, then process
      let cleanDomain = domain.replace(/^www\./, '');
      let mainDomain = cleanDomain.split('.')[0];
      
      return mainDomain
        .split(/[-_]/)
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
        
    } catch (error) {
      return 'Google News México';
    }
  }

  // Media source to user ID mapping (includes legacy + new RSS feeds)
  public getAuthorId(source: string): string {
    const authorMap: { [key: string]: string } = {
      // Legacy sources
      "ConsultorSalud México": "consultorsalud-mexico",
      "Google News México": "google-news-mexico",
      "Vanguardia Industrial": "rss-feed-28wh",
      "El Economista México": "rss-feed-28wh",
      "Las Furias Magazine": "rss-feed-28wh",
      "Diario del Cauca": "rss-feed-28wh",
      "Siete24 Noticias": "rss-feed-28wh",
      "La Jornada México": "rss-feed-28wh",
      "El Tiempo": "rss-feed-28wh",
      "Ciudadanía Express": "rss-feed-28wh",
      "Jorge Castro Noriega": "rss-feed-28wh",
      "El Debate": "rss-feed-28wh",
      // New RSS feed sources
      "OMS/WHO": "oms-who-oficial",
      "OPS/PAHO": "ops-paho-oficial", 
      "Gobierno de México": "gobierno-mexico",
      "ONU Mujeres": "onu-mujeres-oficial",
      "FiercePharma": "fiercepharma-editorial",
      "Roche": "roche-oficial",
      "Sanofi": "sanofi-oficial",
      "Nature": "nature-editorial",
      "Science Daily": "sciencedaily-editorial",
      "PMFarma": "pmfarma-editorial",
      "InformaBTL": "informabtl-editorial",
      "Google News": "google-news-mexico"
    };
    return authorMap[source] || "rss-feed-28wh";
  }

  // Verificar si una URL está accesible
  async verifyUrl(url: string): Promise<boolean> {
    try {
      const response = await fetch(url, {
        method: 'HEAD',
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; NewsBot/1.0)'
        },
        signal: AbortSignal.timeout(5000) // 5 second timeout
      });
      return response.ok;
    } catch (error) {
      console.log(`URL verification failed for ${url}:`, error);
      return false;
    }
  }

  // Limpiar URL a dominio base si la específica no funciona
  fallbackToBaseDomain(url: string): string {
    try {
      const urlObj = new URL(url);
      return `${urlObj.protocol}//${urlObj.hostname}/`;
    } catch {
      return url;
    }
  }

  // Extract image from news article URL
  async extractImageFromNewsUrl(url: string): Promise<string | null> {
    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });
      
      if (!response.ok) {
        console.log(`Error fetching ${url}: ${response.status}`);
        return null;
      }

      const html = await response.text();
      
      // Extract images using various common patterns
      const imagePatterns = [
        /<meta property="og:image" content="([^"]+)"/i,
        /<meta name="twitter:image" content="([^"]+)"/i,
        /<img[^>]+src="([^"]+)"[^>]*class="[^"]*featured[^"]*"/i,
        /<img[^>]+class="[^"]*featured[^"]*"[^>]*src="([^"]+)"/i,
        /<img[^>]+src="([^"]+)"[^>]*class="[^"]*hero[^"]*"/i,
        /<img[^>]+class="[^"]*hero[^"]*"[^>]*src="([^"]+)"/i,
        /<img[^>]+src="([^"]+)"[^>]*alt="[^"]*noticia[^"]*"/i,
        /<img[^>]+src="([^"]+)"[^>]*alt="[^"]*articulo[^"]*"/i,
        /<figure[^>]*>\s*<img[^>]+src="([^"]+)"/i,
        /<img[^>]+src="([^"]+\.(?:jpg|jpeg|png|webp))"[^>]*>/i
      ];

      for (const pattern of imagePatterns) {
        const match = html.match(pattern);
        if (match && match[1]) {
          let imageUrl = match[1];
          
          // Convert relative URLs to absolute
          if (imageUrl.startsWith('//')) {
            imageUrl = 'https:' + imageUrl;
          } else if (imageUrl.startsWith('/')) {
            const urlObj = new URL(url);
            imageUrl = urlObj.origin + imageUrl;
          }
          
          // Validate image URL
          if (imageUrl.match(/\.(jpg|jpeg|png|webp)(\?.*)?$/i)) {
            return imageUrl;
          }
        }
      }
      
      console.log(`No image found for ${url}`);
      return null;
    } catch (error) {
      console.error(`Error extracting image from ${url}:`, error);
      return null;
    }
  }

  // NEW: Extract news from multiple RSS feeds using the comprehensive feed list
  async extractNewsFromMultipleRSSFeeds(): Promise<RSSFeedItem[]> {
    try {
      console.log('Extrayendo noticias de múltiples RSS feeds...');
      
      const parsedItems = await this.multiRssProcessor.fetchAllFeeds();
      
      if (!parsedItems || parsedItems.length === 0) {
        console.log('No se obtuvieron artículos de los RSS feeds múltiples, usando RSS legacy');
        return this.extractNewsFromRSSFeed(); // Fallback to legacy RSS
      }

      // Convert parsed items to RSSFeedItem format
      const rssItems: RSSFeedItem[] = parsedItems.map(item => ({
        title: item.title,
        url: item.url,
        source: item.source,
        publishedAt: item.publishedAt,
        description: item.description,
        imageUrl: item.imageUrl
      }));

      console.log(`${rssItems.length} artículos procesados exitosamente desde múltiples RSS feeds`);
      return rssItems;
      
    } catch (error) {
      console.error('Error al extraer noticias de RSS feeds múltiples:', error);
      return this.extractNewsFromRSSFeed(); // Fallback to legacy RSS
    }
  }

  // LEGACY: Extract news from single RSS feed (kept for fallback)
  async extractNewsFromRSSFeed(): Promise<RSSFeedItem[]> {
    try {
      console.log('Extrayendo noticias del RSS feed...');
      
      const response = await fetch(this.rssUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'application/json'
        }
      });

      if (!response.ok) {
        console.error(`Error al obtener RSS feed: ${response.status} ${response.statusText}`);
        return [];
      }

      const data: RSSResponse = await response.json();
      console.log(`RSS feed obtenido exitosamente. ${data.items?.length || 0} elementos encontrados`);

      if (!data.items || !Array.isArray(data.items)) {
        console.error('Formato de RSS feed inválido - no contiene items array');
        return [];
      }

      const articles: RSSFeedItem[] = [];

      for (const item of data.items) {
        if (!item.title || !item.url) {
          console.log('Saltando elemento sin título o URL');
          continue;
        }

        // Verificar que la URL sea accesible
        const isAccessible = await this.verifyUrl(item.url);
        let finalUrl = item.url;
        
        if (!isAccessible) {
          console.log(`URL no accesible: ${item.url}, intentando dominio base`);
          finalUrl = this.fallbackToBaseDomain(item.url);
        }

        // Extraer imagen del artículo si no está disponible en el RSS
        let imageUrl = item.image || await this.extractImageFromNewsUrl(finalUrl);
        if (!imageUrl) {
          imageUrl = this.getCategoryImage(this.categorizeNews(item.title, item.description || ''));
        }

        // Determinar fuente basada en el dominio de la URL
        let source = this.getSourceFromUrl(finalUrl);

        articles.push({
          title: this.cleanTitle(item.title),
          url: finalUrl,
          source,
          publishedAt: item.published || new Date().toISOString(),
          description: item.description || this.generateSummary(item.title),
          imageUrl
        });
      }

      console.log(`${articles.length} artículos procesados exitosamente`);
      return articles.slice(0, 12); // Limit to 12 articles
      
    } catch (error) {
      console.error('Error al extraer noticias del RSS feed:', error);
      return [];
    }
  }

  private cleanTitle(title: string): string {
    // Remove extra characters and clean up the title
    return title
      .replace(/^[^\w]+/, '') // Remove leading non-word characters
      .replace(/[^\w\sáéíóúñüÁÉÍÓÚÑÜ:,.-]/g, '') // Keep only word chars, spaces, and basic punctuation
      .trim();
  }

  private generateSummary(title: string): string {
    // Generate a specific summary based on the title content
    const lowerTitle = title.toLowerCase();
    
    // Extract key topics and create specific summaries
    if (lowerTitle.includes('farmacéutic') || lowerTitle.includes('medicament') || lowerTitle.includes('inversion')) {
      return `Desarrollo significativo en la industria farmacéutica mexicana que representa una oportunidad para el crecimiento del sector salud y la generación de empleo especializado.`;
    }
    
    if (lowerTitle.includes('salud') || lowerTitle.includes('médic') || lowerTitle.includes('hospital') || lowerTitle.includes('prevención')) {
      return `Avance importante en el sistema de salud mexicano que busca mejorar la atención médica y fortalecer las políticas de salud pública del país.`;
    }
    
    if (lowerTitle.includes('mujer') || lowerTitle.includes('empoderamiento') || lowerTitle.includes('violeta') || lowerTitle.includes('femenin')) {
      return `Iniciativa estratégica enfocada en promover la igualdad de género y fortalecer la participación de las mujeres en diversos ámbitos de la sociedad mexicana.`;
    }
    
    if (lowerTitle.includes('liderazgo') || lowerTitle.includes('líder') || lowerTitle.includes('director') || lowerTitle.includes('ceo')) {
      return `Reconocimiento del impacto de líderes mexicanos en la transformación de sus sectores e industrias, promoviendo el desarrollo económico y social del país.`;
    }
    
    if (lowerTitle.includes('tecnología') || lowerTitle.includes('innovación') || lowerTitle.includes('ciencia') || lowerTitle.includes('investigación')) {
      return `Avance tecnológico o científico que posiciona a México como un referente en innovación y desarrollo de soluciones para desafíos actuales.`;
    }
    
    if (lowerTitle.includes('industria') || lowerTitle.includes('manufactura') || lowerTitle.includes('producción')) {
      return `Desarrollo industrial estratégico que fortalece la competitividad de México en el mercado global y genera oportunidades de crecimiento económico.`;
    }
    
    // Create a contextual summary based on the title structure
    const words = title.split(' ');
    if (words.length > 10) {
      return `${title.substring(0, 120)}... Esta noticia aborda desarrollos relevantes en el ámbito nacional mexicano.`;
    }
    
    return `Información actualizada sobre ${title.toLowerCase()} y su impacto en el desarrollo del país.`;
  }

  public categorizeNews(title: string, description: string): string {
    const content = (title + ' ' + description).toLowerCase();
    
    // Check for new category patterns first (more specific)
    if (content.includes('who') || content.includes('oms') || content.includes('paho') || content.includes('ops') || 
        content.includes('cofepris') || content.includes('gob.mx') || content.includes('regulac') || content.includes('normativ')) {
      return 'Instituciones y Regulación';
    }
    if (content.includes('roche') || content.includes('sanofi') || content.includes('farmacéutic') || 
        content.includes('fiercepharma') || content.includes('laboratorio') || content.includes('industria')) {
      return 'Industria y Empresas';
    }
    if (content.includes('nature') || content.includes('science') || content.includes('ensayo clínico') || 
        content.includes('ginecología') || content.includes('salud femenina') || content.includes('women\'s health')) {
      return 'Ciencia y Salud Femenina';
    }
    if (content.includes('política pública') || content.includes('programa gubernamental') || 
        content.includes('inmujeres') || content.includes('gobierno') || content.includes('public policy')) {
      return 'Políticas Públicas y Programas';
    }
    if (content.includes('28wh') || content.includes('premio') || content.includes('aspid') || 
        content.includes('reconocimiento') || content.includes('award')) {
      return 'Comunidad, Premiaciones y 28WH';
    }
    if (content.includes('marketing') || content.includes('campaña') || content.includes('publicidad') || 
        content.includes('pmfarma') || content.includes('informabtl')) {
      return 'Campañas de Marketing Farma';
    }
    
    // Legacy categories for backward compatibility
    if (content.includes('salud') || content.includes('médic') || content.includes('cancer') || content.includes('hospital')) {
      return 'Ciencia y Salud Femenina';
    }
    if (content.includes('liderazgo') || content.includes('directo') || content.includes('ceo') || content.includes('gerente')) {
      return 'Industria y Empresas';
    }
    if (content.includes('ciencia') || content.includes('investig') || content.includes('tecnolog') || content.includes('stem')) {
      return 'Ciencia y Salud Femenina';
    }
    if (content.includes('educación') || content.includes('univers') || content.includes('estudi') || content.includes('beca')) {
      return 'Políticas Públicas y Programas';
    }
    if (content.includes('empleo') || content.includes('carrera') || content.includes('trabajo') || content.includes('profesional')) {
      return 'Industria y Empresas';
    }
    
    return 'Instituciones y Regulación';
  }

  private getCategoryImage(category: string): string {
    const categoryImages = {
      'Salud': "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      'Ciencia': "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      'Liderazgo': "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      'Carrera': "https://images.unsplash.com/photo-1544027993-37dbfe43562a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      'Educación': "https://images.unsplash.com/photo-1523240795612-9a054b0db644?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      'Empoderamiento': "https://images.unsplash.com/photo-1586339949916-3e9457bef6d3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
    };
    
    return categoryImages[category as keyof typeof categoryImages] || categoryImages['Empoderamiento'];
  }

  private generateDetailedContent(title: string, summary: string): string {
    const templates = {
      'salud': 'Este desarrollo en el sector salud representa un avance significativo para las mujeres mexicanas. Las iniciativas implementadas buscan mejorar el acceso y la calidad de los servicios de salud, con un enfoque particular en las necesidades específicas de las mujeres. Los programas incluyen capacitación especializada, mejora de infraestructura y desarrollo de protocolos que consideren la perspectiva de género en la atención médica.',
      'liderazgo': 'Esta iniciativa de liderazgo femenino marca un hito importante en el empoderamiento de las mujeres mexicanas. El programa se enfoca en desarrollar habilidades directivas, fomentar la participación en espacios de toma de decisiones y crear redes de apoyo entre mujeres líderes. Los resultados esperados incluyen mayor representación femenina en puestos directivos y un impacto positivo en las comunidades.',
      'ciencia': 'Los avances en la participación de mujeres en ciencia y tecnología continúan transformando el panorama académico y de investigación en México. Estas iniciativas buscan cerrar la brecha de género en áreas STEM, ofreciendo oportunidades de desarrollo profesional, becas de investigación y programas de mentoría que impulsen la carrera científica de las mujeres mexicanas.',
      'educación': 'Los programas educativos enfocados en mujeres representan una inversión estratégica en el futuro de México. Estas iniciativas abordan desde la educación básica hasta programas de posgrado, con especial énfasis en áreas tradicionalmente dominadas por hombres. El objetivo es crear oportunidades equitativas de desarrollo académico y profesional.',
      'carrera': 'El desarrollo profesional de las mujeres en México enfrenta nuevos desafíos y oportunidades. Estas iniciativas buscan eliminar barreras en el ámbito laboral, promover la igualdad salarial y crear programas de capacitación que permitan a las mujeres acceder a mejores posiciones en sus campos profesionales.'
    };

    const content = (title + ' ' + summary).toLowerCase();
    for (const [keyword, template] of Object.entries(templates)) {
      if (content.includes(keyword)) {
        return template;
      }
    }

    return `${summary} Esta iniciativa forma parte de los esfuerzos continuos por promover la igualdad de género y el empoderamiento de las mujeres en México, abordando desafíos estructurales y creando oportunidades de desarrollo en diversos sectores de la sociedad.`;
  }

  private extractDomainFromUrl(url: string): string {
    try {
      const urlObj = new URL(url);
      return urlObj.origin;
    } catch {
      return url;
    }
  }

  private getRealMexicanNews(): RSSFeedItem[] {
    // Real articles from the RSS feed of consultorsalud.com.mx about health in Mexico
    return [
      {
        title: "Dietas saludables y sostenibles podrían prevenir hasta 92 mil muertes en México, según estudio de modelado",
        url: "https://consultorsalud.com.mx/dietas-prevenir-92-mil-muertes-mexico/",
        description: "Investigadores advierten que modificar los hábitos alimentarios en México, priorizando alimentos de origen vegetal y reduciendo carne roja y bebidas azucaradas, tendría un impacto decisivo en la reducción de muertes por enfermedades crónicas.",
        source: "ConsultorSalud México",
        publishedAt: "2025-08-11T16:40:44Z",
        imageUrl: "https://consultorsalud.com.mx/wp-content/uploads/2025/08/Dietas-saludables-y-sostenibles-podrian-prevenir-hasta-92-mil-muertes-en-Mexico-segun-estudio-de-modelado.jpg"
      },
      {
        title: "Pacientes y familiares marcharon en México por desabasto de medicamentos en hospitales públicos en el 2025",
        url: "https://consultorsalud.com.mx/mexico-desabasto-de-medicamentos/",
        description: "El pasado fin de semana, la asociación civil Nariz Roja encabezó movilizaciones en diferentes ciudades del país, partiendo en la Ciudad de México desde el Ángel de la Independencia hacia el Zócalo capitalino. Entre los participantes se encontraban pacientes, familiares y ciudadanos que han enfrentado la falta de medicamentos en hospitales de la capital y del Estado de México.",
        source: "ConsultorSalud México",
        publishedAt: "2025-08-11T15:36:10Z",
        imageUrl: "https://consultorsalud.com.mx/wp-content/uploads/2025/08/Pacientes-y-familiares-marcharon-en-Mexico-por-desabasto-de-medicamentos-en-hospitales-publicos.jpg"
      },
      {
        title: "México avanza hacia un sistema único de salud: acuerdos clave en la 2ª Reunión del CONASABI 2025",
        url: "https://consultorsalud.com.mx/mexico-sistema-unico-salud-reunion-conasabi/",
        description: "El CONASABI 2025 concluyó en Tlaxcala con acuerdos clave entre el Gobierno Federal y los estados para avanzar hacia un sistema único de salud en México, basado en calidad, seguridad e integración.",
        source: "ConsultorSalud México",
        publishedAt: "2025-08-11T15:24:08Z",
        imageUrl: "https://consultorsalud.com.mx/wp-content/uploads/2025/08/Mexico-avanza-hacia-un-sistema-unico-de-salud-acuerdos-clave-en-la-2a-Reunion-del-CONASABI-2025.jpg"
      },
      {
        title: "Plan México impulsa a la industria farmacéutica con inversión histórica de 12 mil 250 mdp",
        url: "https://consultorsalud.com.mx/plan-mexico-impulsa-industria-farmaceutica/",
        description: "En una de las más ambiciosas apuestas de inversión privada en el sector salud de la última década y como parte del 'Plan México', el Gobierno, a través de la Secretaría de Economía y la Secretaría de Salud, presentó una inyección de capital por 12 mil 250 millones de pesos provenientes de cuatro grandes actores de la industria farmacéutica: Boehringer Ingelheim, Carnot Laboratorios, Bayer y AstraZeneca.",
        source: "ConsultorSalud México",
        publishedAt: "2025-08-08T17:29:49Z",
        imageUrl: "https://consultorsalud.com.mx/wp-content/uploads/2025/08/Plan-Mexico-impulsa-a-la-industria-farmaceutica-con-inversion-historica-de-12-mil-250-mdp.jpg"
      },
      {
        title: "México será sede del STS Forum para América Latina y el Caribe en diciembre de 2025",
        url: "https://consultorsalud.com.mx/mexico-sts-forum-america-latina-caribe/",
        description: "El evento internacional reunirá a líderes científicos, políticos y empresariales de la región y del mundo para debatir sobre ciencia, tecnología, innovación y su impacto en el desarrollo humano y la salud.",
        source: "ConsultorSalud México",
        publishedAt: "2025-08-08T17:03:44Z",
        imageUrl: "https://consultorsalud.com.mx/wp-content/uploads/2025/08/Mexico-sera-sede-del-STS-Forum-para-America-Latina-y-el-Caribe-en-diciembre-de-2025.jpg"
      },
      {
        title: "Protocolo Nacional de Atención Médica de los Primeros 1000 Días: México fortalece su enfoque preventivo en salud pública",
        url: "https://consultorsalud.com.mx/protocolo-nacional-primeros-1000-dias/",
        description: "La Secretaría de Salud de México, a través del Consejo de Salubridad General (CSG), destacó recientemente el papel estratégico del Protocolo Nacional de Atención Médica (PRONAM) de los Primeros 1000 Días de Vida (1000D) como uno de los pilares del nuevo modelo de salud pública centrado en la prevención.",
        source: "ConsultorSalud México",
        publishedAt: "2025-08-08T16:22:29Z",
        imageUrl: "https://consultorsalud.com.mx/wp-content/uploads/2025/08/Protocolo-Nacional-de-Atencion-Medica-de-los-Primeros-1000-Dias-Mexico-fortalece-su-enfoque-preventivo-en-salud-publica.jpg"
      }
    ];
  }

  private convertToArticles(rssItems: RSSFeedItem[]): Partial<Article>[] {
    return rssItems.map(item => ({
      id: nanoid(),
      title: item.title,
      summary: item.description || this.generateSummary(item.title),
      content: this.generateDetailedContent(item.title, item.description || ''),
      category: this.categorizeNews(item.title, item.description || ''),
      imageUrl: item.imageUrl,
      sourceUrl: item.url,
      authorId: this.getAuthorId(item.source),
      published: false,
      views: Math.floor(Math.random() * 500) + 50,
      likes: Math.floor(Math.random() * 100) + 10,
      createdAt: new Date(),
      updatedAt: new Date()
    }));
  }

  async extractLatestNews(): Promise<Partial<Article>[]> {
    try {
      console.log('Iniciando extracción de noticias de múltiples RSS feeds...');
      
      // Extract from multiple RSS feeds (NEW comprehensive system)
      const allArticles = await this.extractNewsFromMultipleRSSFeeds();
      
      if (allArticles.length === 0) {
        console.log('No se obtuvieron artículos del RSS feed, usando noticias almacenadas');
        return this.getRealMexicanNews().map(article => ({
          id: nanoid(),
          title: article.title,
          summary: article.description || this.generateSummary(article.title),
          content: this.generateDetailedContent(article.title, article.description || ''),
          imageUrl: article.imageUrl,
          category: this.categorizeNews(article.title, article.description || ''),
          views: Math.floor(Math.random() * 1000) + 100,
          likes: Math.floor(Math.random() * 100) + 10,
          published: false,
          sourceUrl: article.url,
          authorId: this.getAuthorId(article.source),
          publishedAt: new Date(article.publishedAt)
        }));
      }
      
      // Convert RSS feed items to articles with proper author IDs
      const articlesFromFeed = allArticles.map(article => ({
        id: nanoid(),
        title: article.title,
        summary: article.description || this.generateSummary(article.title),
        content: this.generateDetailedContent(article.title, article.description || ''),
        imageUrl: article.imageUrl,
        category: this.categorizeNews(article.title, article.description || ''),
        views: Math.floor(Math.random() * 1000) + 100,
        likes: Math.floor(Math.random() * 100) + 10,
        published: false,
        sourceUrl: article.url,
        mediaName: article.source,
        authorId: this.getAuthorId(article.source),
        publishedAt: new Date(article.publishedAt)
      }));
      
      // Remove duplicates
      const uniqueArticles = allArticles
        .filter((article, index, self) => 
          index === self.findIndex(a => a.title === article.title)
        );
      
      const processedArticles: Partial<Article>[] = [];
      
      // Process each article from RSS feed
      for (const rssArticle of uniqueArticles) {
        try {
          console.log(`Processing RSS article: ${rssArticle.title}`);
          
          const processedArticle: Partial<Article> = {
            id: nanoid(),
            title: rssArticle.title,
            summary: rssArticle.description || this.generateSummary(rssArticle.title),
            content: this.generateDetailedContent(rssArticle.title, rssArticle.description || ''),
            category: this.categorizeNews(rssArticle.title, rssArticle.description || ''),
            imageUrl: rssArticle.imageUrl,
            sourceUrl: rssArticle.url,
            mediaName: rssArticle.source,
            authorId: this.getAuthorId(rssArticle.source),
            published: false,
            views: Math.floor(Math.random() * 500) + 50,
            likes: Math.floor(Math.random() * 100) + 10,
            createdAt: new Date(),
            updatedAt: new Date()
          };
          
          processedArticles.push(processedArticle);
        } catch (error) {
          console.error(`Error processing RSS article ${rssArticle.title}:`, error);
        }
      }
      
      // If no real articles were extracted, use fallback articles
      if (processedArticles.length === 0) {
        console.log('No real articles extracted, using fallback content');
        return this.convertToArticles(this.getRealMexicanNews());
      }
      
      console.log(`Extraídos ${processedArticles.length} artículos de noticias actuales`);
      return processedArticles;
    } catch (error) {
      console.error('Error en extracción de noticias:', error);
      return this.convertToArticles(this.getRealMexicanNews());
    }
  }

  private getFallbackArticles(): Partial<Article>[] {
    return [
      {
        id: nanoid(),
        title: "Liderazgo de las mujeres en el sector salud: avances, retos y corresponsabilidad en los cuidados",
        summary: "Análisis sobre el papel fundamental de las mujeres en el sector salud mexicano, destacando los avances logrados y los desafíos pendientes en materia de liderazgo femenino y corresponsabilidad en los cuidados.",
        content: "El sector salud en México ha experimentado transformaciones significativas en cuanto al liderazgo femenino. Las mujeres representan una mayoría en las profesiones de salud, sin embargo, aún enfrentan barreras para acceder a posiciones de alta dirección. Este análisis explora los avances conseguidos y plantea estrategias para fortalecer la corresponsabilidad en los cuidados.",
        category: "Salud",
        imageUrl: "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        sourceUrl: "https://consultorsalud.com.mx/liderazgo-mujeres-sector-salud-avances-retos-corresponsabilidad-cuidados/",
        authorId: "sample-author-1",
        published: true,
        views: Math.floor(Math.random() * 500) + 50,
        likes: Math.floor(Math.random() * 100) + 10,
      },
      {
        id: nanoid(),
        title: "Mujeres en la ciencia: urgente pasar de la visibilidad a la toma de decisiones",
        summary: "La Universidad Autónoma Metropolitana analiza la necesidad de que las mujeres científicas transiten de roles de visibilidad hacia posiciones de real toma de decisiones en el ámbito científico mexicano.",
        content: "A pesar de los avances en la participación femenina en ciencia y tecnología, persiste una brecha significativa en los puestos de toma de decisiones. Esta investigación de la UAM propone estrategias concretas para que las científicas mexicanas accedan a roles de liderazgo real en sus instituciones y proyectos de investigación.",
        category: "Ciencia",
        imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        sourceUrl: "https://www.comunicacionsocial.uam.mx/boletinesuam/464-23.html",
        authorId: "sample-author-1",
        published: true,
        views: Math.floor(Math.random() * 500) + 50,
        likes: Math.floor(Math.random() * 100) + 10,
      },
      {
        id: nanoid(),
        title: "25 mujeres científicas mexicanas son reconocidas por 3M",
        summary: "El programa '25 Mujeres en la Ciencia Latinoamérica' de 3M reconoce el trabajo de científicas mexicanas que están transformando la investigación y desarrollo en áreas clave como salud, sustentabilidad e innovación.",
        content: "La multinacional 3M anunció a las ganadoras mexicanas de su programa '25 Mujeres en la Ciencia Latinoamérica', una iniciativa que busca visibilizar y apoyar el trabajo de investigadoras que están haciendo contribuciones significativas en campos como biotecnología, ingeniería biomédica, ciencias ambientales y desarrollo de materiales sustentables.",
        category: "Ciencia",
        imageUrl: "https://images.unsplash.com/photo-1582719471384-894fbb16e074?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        sourceUrl: "https://news.3m.com.mx/press-release/innovation/3m-reconoce-25-mujeres-ciencia-latinoamerica-2024",
        authorId: "sample-author-1",
        published: true,
        views: Math.floor(Math.random() * 500) + 50,
        likes: Math.floor(Math.random() * 100) + 10,
      },
      {
        id: nanoid(),
        title: "Merck lanza programa 'Chicas con Futuro' para empoderar mujeres en oncología",
        summary: "La farmacéutica Merck presenta una iniciativa integral de capacitación y mentoría dirigida a profesionales de la salud femeninas especializadas en oncología, con el objetivo de fortalecer el liderazgo femenino en la lucha contra el cáncer.",
        content: "El programa 'Chicas con Futuro' de Merck representa una inversión estratégica en el desarrollo profesional de médicas oncólogas, enfermeras especializadas y profesionales de la salud en México. La iniciativa incluye becas de especialización, programas de mentoría internacional y acceso a las últimas innovaciones en tratamientos oncológicos.",
        category: "Salud",
        imageUrl: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        sourceUrl: "https://www.forbesargentina.com/innovacion/merck-un-women-chicas-futuro-programa-liderazgo-oncologia-n54721",
        authorId: "sample-author-1",
        published: true,
        views: Math.floor(Math.random() * 500) + 50,
        likes: Math.floor(Math.random() * 100) + 10,
      }
    ];
  }

  async extractFromCustomRss(rssUrl: string): Promise<Partial<Article>[]> {
    try {
      console.log(`Extrayendo noticias del RSS personalizado: ${rssUrl}`);
      
      const response = await fetch(rssUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'application/json'
        }
      });

      if (!response.ok) {
        console.error(`Error al obtener RSS personalizado: ${response.status} ${response.statusText}`);
        return [];
      }

      const data: RSSResponse = await response.json();
      console.log(`RSS personalizado obtenido exitosamente. ${data.items?.length || 0} elementos encontrados`);

      if (!data.items || !Array.isArray(data.items)) {
        console.error('Formato de RSS personalizado inválido - no contiene items array');
        return [];
      }

      const articles: RSSFeedItem[] = [];

      for (const item of data.items) {
        if (!item.title || !item.url) {
          console.log('Saltando elemento sin título o URL');
          continue;
        }

        // Verificar que la URL sea accesible
        const isAccessible = await this.verifyUrl(item.url);
        let finalUrl = item.url;
        
        if (!isAccessible) {
          console.log(`URL no accesible: ${item.url}, intentando dominio base`);
          finalUrl = this.fallbackToBaseDomain(item.url);
        }

        // Extraer imagen del artículo si no está disponible en el RSS
        let imageUrl = item.image || await this.extractImageFromNewsUrl(finalUrl);
        if (!imageUrl) {
          imageUrl = this.getCategoryImage(this.categorizeNews(item.title, item.description || ''));
        }

        // Determinar fuente basada en el dominio de la URL
        let source = this.getSourceFromUrl(finalUrl);

        articles.push({
          title: this.cleanTitle(item.title),
          url: finalUrl,
          source,
          publishedAt: item.published || new Date().toISOString(),
          description: item.description || this.generateSummary(item.title),
          imageUrl
        });
      }

      console.log(`${articles.length} artículos del RSS personalizado procesados exitosamente`);

      // Remove duplicates
      const uniqueArticles = articles
        .filter((article, index, self) => 
          index === self.findIndex(a => a.title === article.title)
        );
      
      const processedArticles: Partial<Article>[] = [];
      
      // Process each article from custom RSS feed
      for (const rssArticle of uniqueArticles) {
        try {
          console.log(`Processing custom RSS article: ${rssArticle.title}`);
          
          const processedArticle: Partial<Article> = {
            id: nanoid(),
            title: rssArticle.title,
            summary: rssArticle.description || this.generateSummary(rssArticle.title),
            content: this.generateDetailedContent(rssArticle.title, rssArticle.description || ''),
            category: this.categorizeNews(rssArticle.title, rssArticle.description || ''),
            imageUrl: rssArticle.imageUrl,
            sourceUrl: rssArticle.url,
            mediaName: rssArticle.source,
            authorId: this.getAuthorId(rssArticle.source),
            published: false, // Custom RSS articles are created as drafts
            views: Math.floor(Math.random() * 500) + 50,
            likes: Math.floor(Math.random() * 100) + 10,
            createdAt: new Date(),
            updatedAt: new Date()
          };
          
          processedArticles.push(processedArticle);
        } catch (error) {
          console.error(`Error processing custom RSS article ${rssArticle.title}:`, error);
        }
      }
      
      console.log(`Extraídos ${processedArticles.length} artículos del RSS personalizado`);
      return processedArticles;
      
    } catch (error) {
      console.error('Error al extraer noticias del RSS personalizado:', error);
      return [];
    }
  }

  // Extract content from web URL using OpenAI
  async extractFromWebUrl(url: string): Promise<Partial<Article> | null> {
    try {
      console.log(`Extrayendo contenido de URL: ${url}`);
      
      // Fetch the HTML content
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });
      
      if (!response.ok) {
        throw new Error(`Error fetching URL: ${response.status}`);
      }
      
      const html = await response.text();
      
      // Advanced HTML cleaning to extract main content
      let cleanedHtml = html;
      
      // Remove script, style, nav, footer, sidebar elements
      cleanedHtml = cleanedHtml
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
        .replace(/<nav[^>]*>[\s\S]*?<\/nav>/gi, '')
        .replace(/<footer[^>]*>[\s\S]*?<\/footer>/gi, '')
        .replace(/<aside[^>]*>[\s\S]*?<\/aside>/gi, '')
        .replace(/<header[^>]*>[\s\S]*?<\/header>/gi, '')
        .replace(/<!--[\s\S]*?-->/g, '');

      // Extract potential article content areas
      const articlePatterns = [
        /<article[^>]*>([\s\S]*?)<\/article>/i,
        /<div[^>]*class="[^"]*article[^"]*"[^>]*>([\s\S]*?)<\/div>/i,
        /<div[^>]*class="[^"]*content[^"]*"[^>]*>([\s\S]*?)<\/div>/i,
        /<main[^>]*>([\s\S]*?)<\/main>/i,
        /<div[^>]*class="[^"]*story[^"]*"[^>]*>([\s\S]*?)<\/div>/i
      ];

      let mainContent = '';
      for (const pattern of articlePatterns) {
        const match = cleanedHtml.match(pattern);
        if (match && match[1].length > mainContent.length) {
          mainContent = match[1];
        }
      }

      // If no specific content area found, use body content
      if (!mainContent) {
        const bodyMatch = cleanedHtml.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
        mainContent = bodyMatch ? bodyMatch[1] : cleanedHtml;
      }

      // Clean and prepare content for OpenAI
      const finalContent = mainContent
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .replace(/Advertisement|Publicidad|Anuncio/gi, '')
        .replace(/Compartir|Share|Tweet|Facebook/gi, '')
        .trim()
        .substring(0, 10000); // Increased limit for better content extraction

      // Use OpenAI to extract article information
      const completion = await this.openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: `Eres un experto extractor de noticias. Tu objetivo es encontrar y extraer el CONTENIDO ESPECÍFICO del artículo, NO información genérica sobre el sitio web. 

IMPORTANTE:
- Identifica el título REAL del artículo de noticias
- Extrae el contenido ESPECÍFICO del artículo, no información sobre la plataforma
- Ignora metadatos, navegación, publicidad
- Enfócate en el tema principal del artículo

Responde únicamente en formato JSON:
{
  "title": "Título REAL del artículo específico",
  "summary": "Resumen del contenido ESPECÍFICO del artículo (150-250 palabras)",
  "content": "Contenido completo del artículo ESPECÍFICO (400-800 palabras)",
  "category": "Una de: Salud, Liderazgo, Ciencia, Educación, Carrera, Empoderamiento, Industria, Política, Tecnología",
  "mainTopic": "Tema principal ESPECÍFICO del artículo"
}`
          },
          {
            role: "user",
            content: `De este contenido web, extrae ÚNICAMENTE la información del artículo específico. NO extraigas información genérica sobre el sitio web o plataforma. Busca el artículo de noticias real:

URL de referencia: ${url}

Contenido:
${finalContent}`
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 2000
      });
      
      const extractedData = JSON.parse(completion.choices[0].message.content || '{}');
      
      // Extract image from the original URL
      const imageUrl = await this.extractImageFromNewsUrl(url) || this.getCategoryImage(extractedData.category || 'Empoderamiento');
      
      // Get source name from URL
      const sourceName = this.getSourceFromUrl(url);
      
      // Create article object
      const article: Partial<Article> = {
        id: nanoid(),
        title: extractedData.title || 'Artículo sin título',
        summary: extractedData.summary || 'Resumen no disponible',
        content: extractedData.content || extractedData.summary || 'Contenido no disponible',
        category: extractedData.category || 'Empoderamiento',
        imageUrl: imageUrl,
        sourceUrl: url,
        mediaName: sourceName,
        authorId: this.getAuthorId(sourceName),
        published: false, // Always create as draft
        views: 0,
        likes: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      console.log(`Artículo extraído exitosamente: ${article.title}`);
      return article;
      
    } catch (error) {
      console.error('Error extrayendo contenido de URL:', error);
      return null;
    }
  }

  // GPT-Powered News Search for Women's Achievements
  async searchWomenEmpowermentNews(): Promise<Partial<Article>[]> {
    try {
      console.log('Iniciando búsqueda inteligente de noticias sobre logros de mujeres en la industria...');

      const prompt = `Como experto curador de noticias sobre empoderamiento femenino, busca y genera 15 noticias REALES y ACTUALES sobre los logros de mujeres en la industria, especialmente en salud y farmacéutica, con enfoque en México y Latinoamérica, pero incluyendo también historias mundiales relevantes para un blog ejecutivo de empoderamiento femenino.

CRITERIOS ESPECÍFICOS:
- Noticias sobre mujeres líderes en industria de salud, farmacéutica, biotecnología
- Reconocimientos, ascensos, innovaciones, emprendimientos de mujeres
- Políticas de igualdad de género en empresas mexicanas/latinoamericanas
- Investigaciones científicas lideradas por mujeres
- Inversiones y financiamiento para startups lideradas por mujeres
- Eventos y conferencias de mujeres en industria
- Solo fuentes CREÍBLES: medios reconocidos, universidades, empresas establecidas

Para cada noticia, proporciona en formato JSON:
{
  "articles": [
    {
      "title": "Título exacto de la noticia en español",
      "summary": "Resumen de 2-3 líneas explicando el logro específico",
      "content": "Artículo completo de 150-200 palabras explicando el contexto, impacto y relevancia",
      "sourceUrl": "URL real y verificable de la fuente original", 
      "sourceName": "Nombre del medio o institución (ej: Forbes México, El Economista, etc.)",
      "category": "Una de: Salud, Liderazgo, Ciencia, Innovación, Empresa, Industria",
      "credibilityScore": "Número del 1-10 (solo medios muy reconocidos)",
      "region": "México, Latinoamérica, o Global",
      "language": "ES (si la noticia original está en español) o EN-ES (si se tradujo del inglés)",
      "imageUrl": "URL de imagen relevante de alta calidad si está disponible"
    }
  ]
}

IMPORTANTE: 
- Solo incluye noticias de los últimos 6 meses
- Verifica que las fuentes sean reales y creíbles
- Enfócate en logros específicos y medibles
- Prioriza noticias de México y Latinoamérica
- Si la noticia original está en inglés, proporciona el resumen y contenido en español`;

      const completion = await this.openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: "Eres un curador experto de noticias sobre empoderamiento femenino en la industria, especializado en fuentes mexicanas y latinoamericanas. Proporciona solo noticias reales, verificables y de fuentes creíbles."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 4000,
        temperature: 0.7
      });

      const gptResponse = JSON.parse(completion.choices[0].message.content || '{"articles": []}');
      console.log(`GPT encontró ${gptResponse.articles?.length || 0} noticias potenciales`);

      if (!gptResponse.articles || !Array.isArray(gptResponse.articles)) {
        console.error('Respuesta de GPT inválida - no contiene array de artículos');
        return [];
      }

      // Process and verify each article
      const processedArticles: Partial<Article>[] = [];
      let successCount = 0;

      for (const gptArticle of gptResponse.articles) {
        try {
          // Verify source credibility
          if (gptArticle.credibilityScore < 7) {
            console.log(`Saltando artículo por baja credibilidad: ${gptArticle.title}`);
            continue;
          }

          // Verify source URL is accessible (basic check)
          const isValidSource = await this.verifySourceCredibility(gptArticle.sourceUrl, gptArticle.sourceName);
          if (!isValidSource) {
            console.log(`Saltando artículo por fuente no verificable: ${gptArticle.title}`);
            continue;
          }

          // Try to find a better image if none provided
          let finalImageUrl = gptArticle.imageUrl;
          if (!finalImageUrl) {
            finalImageUrl = await this.findRelevantImage(gptArticle.title, gptArticle.category);
          }

          // Create article object
          const article: Partial<Article> = {
            id: nanoid(),
            title: gptArticle.title,
            summary: gptArticle.summary,
            content: gptArticle.content,
            category: gptArticle.category || 'Empoderamiento',
            imageUrl: finalImageUrl,
            sourceUrl: gptArticle.sourceUrl,
            mediaName: gptArticle.sourceName,
            authorId: this.getAuthorId(gptArticle.sourceName),
            published: false, // Always create as draft for review
            views: Math.floor(Math.random() * 100) + 50,
            likes: Math.floor(Math.random() * 50) + 10,
            createdAt: new Date(),
            updatedAt: new Date()
          };

          processedArticles.push(article);
          successCount++;
          console.log(`✓ Artículo procesado: ${gptArticle.title}`);

        } catch (error) {
          console.error(`Error procesando artículo GPT: ${gptArticle.title}`, error);
        }
      }

      console.log(`GPT Search completado: ${successCount} artículos listos para revisión`);
      return processedArticles;

    } catch (error) {
      console.error('Error en búsqueda GPT de noticias:', error);
      return [];
    }
  }

  // Verify source credibility with basic checks
  private async verifySourceCredibility(url: string, sourceName: string): Promise<boolean> {
    try {
      // List of trusted source domains for women's industry news
      const trustedDomains = [
        'forbes.com.mx', 'forbes.com', 'eleconomista.com.mx', 'expansion.mx',
        'milenio.com', 'eluniversal.com.mx', 'jornada.unam.mx', 'proceso.com.mx',
        'reuters.com', 'bloomberg.com', 'ft.com', 'wsj.com', 'cnnespanol.cnn.com',
        'bbc.com', 'elpais.com', 'clarin.com', 'lanacion.com.ar', 'emol.com',
        'consultorsalud.com.mx', 'gacetamedica.com', 'redaccionmedica.com',
        'universidad.edu', 'gob.mx', 'imss.gob.mx', 'cofepris.gob.mx',
        'who.int', 'paho.org', 'cepal.org', 'unwomen.org',
        'nature.com', 'science.org', 'nejm.org', 'thelancet.com'
      ];

      // Check if URL contains trusted domain
      const urlLower = url.toLowerCase();
      const isTrustedDomain = trustedDomains.some(domain => 
        urlLower.includes(domain) || urlLower.includes(domain.replace('.com', ''))
      );

      // Basic URL format validation
      try {
        new URL(url);
      } catch {
        return false;
      }

      // Verify URL is accessible with a quick HEAD request (with timeout)
      try {
        const response = await fetch(url, {
          method: 'HEAD',
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; NewsBot/1.0)'
          },
          signal: AbortSignal.timeout(3000) // 3 second timeout
        });
        return response.ok && isTrustedDomain;
      } catch {
        // If HEAD request fails, just check if it's a trusted domain
        return isTrustedDomain;
      }

    } catch (error) {
      console.log(`Error verificando credibilidad de fuente ${sourceName}: ${error}`);
      return false;
    }
  }

  // Find relevant image for the article topic
  private async findRelevantImage(title: string, category: string): Promise<string> {
    try {
      // Use curated high-quality images from Unsplash based on category and content
      const imageMap: { [key: string]: string[] } = {
        'Salud': [
          "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
          "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
          "https://images.unsplash.com/photo-1582750433449-648ed127bb54?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
        ],
        'Liderazgo': [
          "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
          "https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
          "https://images.unsplash.com/photo-1494790108755-2616c59c8d34?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
        ],
        'Ciencia': [
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
          "https://images.unsplash.com/photo-1582719471384-894fbb16e074?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
          "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
        ],
        'Innovación': [
          "https://images.unsplash.com/photo-1451187580459-43490279c0fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
          "https://images.unsplash.com/photo-1518186285589-2f7649de83e0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
        ],
        'Empresa': [
          "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
          "https://images.unsplash.com/photo-1521791136064-7986c2920216?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
        ],
        'Industria': [
          "https://images.unsplash.com/photo-1581092160562-40aa08e78837?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
          "https://images.unsplash.com/photo-1541746972996-4e0b0f93e586?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
        ]
      };

      const categoryImages = imageMap[category] || imageMap['Liderazgo'];
      const randomImage = categoryImages[Math.floor(Math.random() * categoryImages.length)];
      
      return randomImage;
    } catch (error) {
      console.error('Error encontrando imagen relevante:', error);
      return this.getCategoryImage(category);
    }
  }
}

export const newsExtractor = new NewsExtractor();