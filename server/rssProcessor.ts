import { db } from "./db";
import { articles } from "@shared/schema";

interface RSSItem {
  title: string;
  description: string;
  link: string;
  pubDate: string;
  image?: string;
}

export async function processRSSFeed(rssContent: string) {
  const items: RSSItem[] = [];
  
  // Parse RSS content manually since it's XML
  const itemMatches = rssContent.match(/<item>[\s\S]*?<\/item>/g) || [];
  
  for (const itemXML of itemMatches) {
    try {
      const title = extractCDATA(itemXML.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/)?.[1] || '');
      const description = extractText(itemXML.match(/<description>([\s\S]*?)<\/description>/)?.[1] || '');
      const link = itemXML.match(/<link>(.*?)<\/link>/)?.[1] || '';
      const pubDate = itemXML.match(/<pubDate>(.*?)<\/pubDate>/)?.[1] || '';
      const imageMatch = itemXML.match(/!\[.*?\]\((.*?)\)/);
      const image = imageMatch ? imageMatch[1] : getDefaultImageForCategory(title);
      
      if (title && link) {
        items.push({
          title: title.trim(),
          description: cleanDescription(description),
          link: link.trim(),
          pubDate: pubDate.trim(),
          image
        });
      }
    } catch (error) {
      console.error('Error processing RSS item:', error);
    }
  }
  
  return items.slice(0, 25); // Limit to 25 articles as requested
}

function extractCDATA(text: string): string {
  if (!text) return '';
  return text.replace(/^<!\[CDATA\[/, '').replace(/\]\]>$/, '');
}

function extractText(html: string): string {
  if (!html) return '';
  // Remove HTML tags and decode entities
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .trim();
}

function cleanDescription(description: string): string {
  // Clean and limit description
  let cleaned = extractText(description)
    .replace(/\s+/g, ' ')
    .trim();
  
  // Limit to reasonable length
  if (cleaned.length > 300) {
    cleaned = cleaned.substring(0, 300) + '...';
  }
  
  return cleaned || 'Contenido disponible en la fuente original.';
}

function categorizeArticle(title: string, description: string): string {
  const content = (title + ' ' + description).toLowerCase();
  
  if (content.includes('farmacéutica') || content.includes('medicament') || content.includes('salud') || content.includes('hospital') || content.includes('médic') || content.includes('rehabilitación')) {
    return 'Salud';
  }
  
  if (content.includes('mujer') || content.includes('mujeres') || content.includes('empoderamiento') || content.includes('conferencia regional')) {
    return 'Empoderamiento';
  }
  
  if (content.includes('industria') || content.includes('manufactura') || content.includes('inversión') || content.includes('mdp')) {
    return 'Industria';
  }
  
  if (content.includes('ciencia') || content.includes('tecnología') || content.includes('innovación') || content.includes('patente')) {
    return 'Ciencia';
  }
  
  if (content.includes('liderazgo') || content.includes('líder') || content.includes('directora')) {
    return 'Liderazgo';
  }
  
  if (content.includes('empresa') || content.includes('negocio') || content.includes('económic')) {
    return 'Empresa';
  }
  
  if (content.includes('cultura') || content.includes('moda') || content.includes('artesanal')) {
    return 'Cultura';
  }
  
  return 'Salud'; // Default category
}

function getDefaultImageForCategory(title: string): string {
  const category = categorizeArticle(title, '');
  
  const imageMap: Record<string, string> = {
    'Salud': 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&h=600&fit=crop',
    'Empoderamiento': 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&h=600&fit=crop',
    'Industria': 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=800&h=600&fit=crop',
    'Ciencia': 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=600&fit=crop',
    'Liderazgo': 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=800&h=600&fit=crop',
    'Empresa': 'https://images.unsplash.com/photo-1556761175-4b46a572b786?w=800&h=600&fit=crop',
    'Cultura': 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&h=600&fit=crop'
  };
  
  return imageMap[category] || imageMap['Salud'];
}

function getMediaNameFromLink(link: string): string {
  try {
    const url = new URL(link);
    const hostname = url.hostname.toLowerCase();
    
    if (hostname.includes('consultorsalud')) return 'ConsultorSalud México';
    if (hostname.includes('vanguardia-industrial')) return 'Vanguardia Industrial';
    if (hostname.includes('pereira.gov')) return 'Gobierno Pereira';
    if (hostname.includes('peninsulardigital')) return 'Peninsular Digital';
    if (hostname.includes('eltiempo')) return 'El Tiempo';
    if (hostname.includes('siete24')) return 'Siete24 Noticias';
    if (hostname.includes('presidencia.gob')) return 'Presidencia República Dominicana';
    if (hostname.includes('eleconomista')) return 'El Economista México';
    if (hostname.includes('hola.com')) return 'Revista Hola';
    if (hostname.includes('listindiario')) return 'Listín Diario';
    if (hostname.includes('ipsnoticias')) return 'IPS Noticias';
    if (hostname.includes('valor-compartido')) return 'Valor Compartido';
    if (hostname.includes('vietnam.vn')) return 'Vietnam News';
    if (hostname.includes('jornada.com')) return 'La Jornada México';
    if (hostname.includes('lacronicadehoy')) return 'La Crónica de Hoy';
    
    return 'Redacción 28WH';
  } catch {
    return 'Redacción 28WH';
  }
}

export async function insertArticlesFromRSS(items: RSSItem[]) {
  const articlesToInsert = items.map((item, index) => {
    const category = categorizeArticle(item.title, item.description);
    const mediaName = getMediaNameFromLink(item.link);
    
    // Parse date
    let createdAt: Date;
    try {
      createdAt = new Date(item.pubDate);
      if (isNaN(createdAt.getTime())) {
        // If date parsing fails, use recent dates
        createdAt = new Date(Date.now() - (index * 3600000)); // Each article 1 hour apart
      }
    } catch {
      createdAt = new Date(Date.now() - (index * 3600000));
    }
    
    return {
      title: item.title,
      summary: item.description,
      content: item.description + '\n\nPara leer el artículo completo, visita la fuente original.',
      imageUrl: item.image || getDefaultImageForCategory(item.title),
      category,
      published: true,
      authorId: 'rss-feed-28wh',
      mediaName,
      sourceUrl: item.link,
      views: Math.floor(Math.random() * 500) + 100,
      likes: Math.floor(Math.random() * 50) + 10,
      createdAt,
      updatedAt: createdAt
    };
  });
  
  // Insert articles
  await db.insert(articles).values(articlesToInsert);
  
  console.log(`Successfully inserted ${articlesToInsert.length} articles from RSS feed`);
  return articlesToInsert.length;
}