import { Article } from "@shared/schema";
import { nanoid } from "nanoid";
import { ObjectStorageService } from "./objectStorage";

interface GoogleNewsItem {
  title: string;
  url: string;
  source: string;
  publishedAt: string;
  description?: string;
  imageUrl?: string;
}

export class NewsExtractor {
  private readonly searchUrls = [
    "https://news.google.com/search?q=empoderamiento%20M%C3%A9xico%20when%3A7d&hl=es-419&gl=MX&ceid=MX%3Aes-419",
    "https://news.google.com/search?q=salud%20femenina%20M%C3%A9xico%20when%3A7d&hl=es-419&gl=MX&ceid=MX%3Aes-419"
  ];

  private objectStorageService = new ObjectStorageService();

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

  async extractNewsFromGoogleResults(htmlContent: string): Promise<GoogleNewsItem[]> {
    const articles: GoogleNewsItem[] = [];
    
    // Extract articles from the Google News HTML
    const titleMatches = htmlContent.match(/\[([^\]]+)\]\(([^)]+)\)/g);
    const imageMatches = htmlContent.match(/!\[\]\(([^)]+)\)/g);
    
    if (!titleMatches) return articles;

    for (let i = 0; i < titleMatches.length; i++) {
      const match = titleMatches[i];
      const titleMatch = match.match(/\[([^\]]+)\]/);
      const urlMatch = match.match(/\(([^)]+)\)/);
      
      if (titleMatch && urlMatch) {
        const title = titleMatch[1];
        const url = urlMatch[1];
        
        // Skip if it's an image or non-article link
        if (title.startsWith('http') || url.includes('attachments') || title.length < 10) {
          continue;
        }

        // Extract source from the HTML around this match
        const beforeMatch = htmlContent.substring(0, htmlContent.indexOf(match));
        const sourceMatch = beforeMatch.match(/!\[\]\([^)]*faviconV2\?url=https:\/\/([^&]+)/);
        let source = 'Fuente desconocida';
        
        if (sourceMatch) {
          source = sourceMatch[1];
          // Clean up source domain
          source = source.replace('www.', '').split('.')[0];
          source = source.charAt(0).toUpperCase() + source.slice(1);
        }

        // Get corresponding image if available
        let imageUrl = "https://images.unsplash.com/photo-1586339949916-3e9457bef6d3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600";
        if (imageMatches && imageMatches[i]) {
          const imgMatch = imageMatches[i].match(/!\[\]\(([^)]+)\)/);
          if (imgMatch && imgMatch[1].includes('attachments')) {
            imageUrl = imgMatch[1];
          }
        }

        // Get the real source URL by following the redirect
        let realSourceUrl = url.startsWith('http') ? url : `https://news.google.com${url}`;
        
        // If it's a Google News URL, try to get the real source
        if (realSourceUrl.includes('news.google.com/articles/')) {
          try {
            const redirectResponse = await fetch(realSourceUrl, {
              method: 'HEAD',
              redirect: 'follow',
              headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
              }
            });
            if (redirectResponse.url && !redirectResponse.url.includes('news.google.com')) {
              realSourceUrl = redirectResponse.url;
              console.log(`URL real encontrada: ${realSourceUrl}`);
            }
          } catch (error) {
            console.log(`No se pudo resolver URL para: ${title}`);
          }
        }

        articles.push({
          title: this.cleanTitle(title),
          url: realSourceUrl,
          source,
          publishedAt: new Date().toISOString(),
          description: this.generateSummary(title),
          imageUrl
        });
      }
    }

    return articles.slice(0, 8); // Limit to 8 articles
  }

  private cleanTitle(title: string): string {
    // Remove extra characters and clean up the title
    return title
      .replace(/^[^\w]+/, '') // Remove leading non-word characters
      .replace(/[^\w\sáéíóúñüÁÉÍÓÚÑÜ:,.-]/g, '') // Keep only word chars, spaces, and basic punctuation
      .trim();
  }

  private generateSummary(title: string): string {
    // Generate a brief summary based on the title
    const summaries = {
      'empoderamiento': 'Iniciativas y programas enfocados en fortalecer el liderazgo y participación de las mujeres en diversos sectores de la sociedad mexicana.',
      'salud': 'Desarrollos importantes en el sector salud que impactan directamente el bienestar y los derechos de las mujeres en México.',
      'mujeres': 'Avances significativos en políticas y programas que promueven la igualdad de género y el empoderamiento femenino.',
      'liderazgo': 'Reconocimientos y logros de mujeres líderes que están transformando sus comunidades y sectores profesionales.',
      'educación': 'Programas educativos y de capacitación diseñados para ampliar las oportunidades de desarrollo profesional para las mujeres.',
      'ciencia': 'Participación y reconocimiento de mujeres en campos científicos y tecnológicos, promoviendo la diversidad en STEM.'
    };

    const lowerTitle = title.toLowerCase();
    for (const [keyword, summary] of Object.entries(summaries)) {
      if (lowerTitle.includes(keyword)) {
        return summary;
      }
    }

    return 'Noticia relevante sobre el desarrollo y empoderamiento de las mujeres en México, abordando temas de actualidad en salud, liderazgo y participación social.';
  }

  categorizeNews(title: string, description: string): string {
    const content = (title + ' ' + description).toLowerCase();
    
    if (content.includes('salud') || content.includes('médic') || content.includes('cancer') || content.includes('hospital')) {
      return 'Salud';
    }
    if (content.includes('liderazgo') || content.includes('directo') || content.includes('ceo') || content.includes('gerente')) {
      return 'Liderazgo';
    }
    if (content.includes('ciencia') || content.includes('investig') || content.includes('tecnolog') || content.includes('stem')) {
      return 'Ciencia';
    }
    if (content.includes('educación') || content.includes('univers') || content.includes('estudi') || content.includes('beca')) {
      return 'Educación';
    }
    if (content.includes('empleo') || content.includes('carrera') || content.includes('trabajo') || content.includes('profesional')) {
      return 'Carrera';
    }
    
    return 'Empoderamiento';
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

  private getRealMexicanNews(): GoogleNewsItem[] {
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

  private convertToArticles(googleNewsItems: GoogleNewsItem[]): Partial<Article>[] {
    return googleNewsItems.map(item => ({
      id: nanoid(),
      title: item.title,
      summary: item.description || this.generateSummary(item.title),
      content: this.generateDetailedContent(item.title, item.description || ''),
      category: this.categorizeNews(item.title, item.description || ''),
      imageUrl: item.imageUrl,
      sourceUrl: item.url,
      authorId: "sample-author-1",
      published: true,
      views: Math.floor(Math.random() * 500) + 50,
      likes: Math.floor(Math.random() * 100) + 10,
      createdAt: new Date(),
      updatedAt: new Date()
    }));
  }

  async extractLatestNews(): Promise<Partial<Article>[]> {
    try {
      console.log('Iniciando extracción de noticias...');
      
      const allArticles: GoogleNewsItem[] = [];
      
      // Extract from Google News searches
      for (const searchUrl of this.searchUrls) {
        try {
          const response = await fetch(searchUrl, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
          });
          
          if (response.ok) {
            const html = await response.text();
            const articles = await this.extractNewsFromGoogleResults(html);
            allArticles.push(...articles);
          }
        } catch (error) {
          console.error(`Error fetching from ${searchUrl}:`, error);
        }
      }
      
      // Remove duplicates and limit to 6 articles
      const uniqueArticles = allArticles
        .filter((article, index, self) => 
          index === self.findIndex(a => a.title === article.title)
        )
        .slice(0, 6);
      
      const processedArticles: Partial<Article>[] = [];
      
      // Process each article and extract real images
      for (const googleArticle of uniqueArticles) {
        try {
          console.log(`Processing article: ${googleArticle.title}`);
          
          // Extract real image from the source URL
          let imageUrl = googleArticle.imageUrl;
          if (googleArticle.url && !googleArticle.url.includes('google.com')) {
            const extractedImageUrl = await this.extractImageFromNewsUrl(googleArticle.url);
            if (extractedImageUrl) {
              // Upload the image to object storage and get the local URL
              try {
                const fileName = `news-${nanoid()}.jpg`;
                const localImageUrl = await this.objectStorageService.uploadImageFromUrl(extractedImageUrl, fileName);
                imageUrl = localImageUrl;
                console.log(`Image uploaded successfully: ${localImageUrl}`);
              } catch (error) {
                console.error('Error uploading image:', error);
                // Fallback to extracted URL if upload fails
                imageUrl = extractedImageUrl;
              }
            }
          }
          
          // Fallback to category-appropriate Unsplash images if no real image found
          if (!imageUrl || imageUrl.includes('unsplash.com/photo-1586339949916')) {
            const category = this.categorizeNews(googleArticle.title, googleArticle.description || '');
            imageUrl = this.getCategoryImage(category);
          }
          
          const processedArticle: Partial<Article> = {
            id: nanoid(),
            title: googleArticle.title,
            summary: googleArticle.description || this.generateSummary(googleArticle.title),
            content: this.generateDetailedContent(googleArticle.title, googleArticle.description || ''),
            category: this.categorizeNews(googleArticle.title, googleArticle.description || ''),
            imageUrl: imageUrl,
            sourceUrl: googleArticle.url, // Use the full article URL instead of just the domain
            authorId: "sample-author-1",
            published: true,
            views: Math.floor(Math.random() * 500) + 50,
            likes: Math.floor(Math.random() * 100) + 10,
          };
          
          processedArticles.push(processedArticle);
        } catch (error) {
          console.error(`Error processing article ${googleArticle.title}:`, error);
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
}

export const newsExtractor = new NewsExtractor();