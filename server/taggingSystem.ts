import { db } from "./db";
import { articles } from "@shared/schema";
import { eq, sql, like, or, and, inArray } from "drizzle-orm";

export interface ArticleTag {
  id: string;
  name: string;
  color: string;
  description?: string;
  count: number;
}

export interface TaggedArticle {
  articleId: string;
  tags: string[];
}

export class TaggingSystem {
  private predefinedTags: ArticleTag[] = [
    { id: 'leadership', name: 'Liderazgo Femenino', color: '#9333ea', description: 'Artículos sobre mujeres en posiciones de liderazgo', count: 0 },
    { id: 'innovation', name: 'Innovación', color: '#2563eb', description: 'Avances e innovaciones en salud y farmacéutica', count: 0 },
    { id: 'research', name: 'Investigación', color: '#16a34a', description: 'Estudios y investigaciones científicas', count: 0 },
    { id: 'policy', name: 'Políticas Públicas', color: '#dc2626', description: 'Regulaciones y políticas de salud', count: 0 },
    { id: 'awards', name: 'Reconocimientos', color: '#ea580c', description: 'Premios y reconocimientos en la industria', count: 0 },
    { id: 'healthcare', name: 'Sistemas de Salud', color: '#0891b2', description: 'Sistemas y servicios de salud', count: 0 },
    { id: 'pharma', name: 'Industria Farmacéutica', color: '#7c3aed', description: 'Noticias de la industria farmacéutica', count: 0 },
    { id: 'technology', name: 'Tecnología Médica', color: '#059669', description: 'Tecnologías aplicadas a la medicina', count: 0 },
    { id: 'education', name: 'Educación Médica', color: '#d97706', description: 'Educación y formación en ciencias de la salud', count: 0 },
    { id: 'preventive', name: 'Medicina Preventiva', color: '#65a30d', description: 'Prevención y promoción de la salud', count: 0 }
  ];

  // Auto-tagging based on content analysis
  async autoTagArticle(articleId: string, title: string, content: string, category: string): Promise<string[]> {
    const text = `${title} ${content} ${category}`.toLowerCase();
    const suggestedTags: string[] = [];

    // Keyword-based tagging rules
    const taggingRules: { [key: string]: string[] } = {
      'leadership': ['líder', 'director', 'ceo', 'presidente', 'jefe', 'coordinador', 'responsable', 'cargo', 'puesto'],
      'innovation': ['innovación', 'nuevo', 'desarrolla', 'tecnología', 'avance', 'revoluciona', 'digital'],
      'research': ['estudio', 'investigación', 'análisis', 'datos', 'resultados', 'evidencia', 'científico'],
      'policy': ['ley', 'regulación', 'política', 'gobierno', 'ministerio', 'secretaría', 'normativa'],
      'awards': ['premio', 'reconocimiento', 'galardón', 'distinción', 'honor', 'mención', 'celebra'],
      'healthcare': ['salud', 'hospital', 'clínica', 'paciente', 'tratamiento', 'diagnóstico', 'terapia'],
      'pharma': ['farmacéutica', 'medicamento', 'fármaco', 'laboratorio', 'industria', 'comercial'],
      'technology': ['tecnología', 'digital', 'app', 'software', 'dispositivo', 'inteligencia artificial'],
      'education': ['educación', 'universidad', 'formación', 'capacitación', 'curso', 'programa'],
      'preventive': ['prevención', 'vacuna', 'inmunización', 'screening', 'detección', 'promoción']
    };

    // Apply tagging rules
    for (const [tag, keywords] of Object.entries(taggingRules)) {
      const hasKeyword = keywords.some(keyword => text.includes(keyword));
      if (hasKeyword) {
        suggestedTags.push(tag);
      }
    }

    // Category-based auto-tagging
    const categoryTags: { [key: string]: string[] } = {
      'Instituciones y Regulación': ['policy', 'healthcare'],
      'Industria y Empresas': ['pharma', 'innovation'],
      'Ciencia y Salud Femenina': ['research', 'healthcare'],
      'Políticas Públicas y Programas': ['policy', 'preventive'],
      'Comunidad y Premiaciones 28WH': ['awards', 'leadership'],
      'Campañas de Marketing Farma': ['pharma', 'innovation']
    };

    if (categoryTags[category]) {
      suggestedTags.push(...categoryTags[category]);
    }

    // Remove duplicates and return unique tags
    return [...new Set(suggestedTags)];
  }

  async getTagStats(): Promise<ArticleTag[]> {
    // Get tag counts from articles (this would require a tags table in a real implementation)
    // For now, return predefined tags with simulated counts
    const tagsWithCounts = await Promise.all(
      this.predefinedTags.map(async (tag) => {
        // In a real implementation, you'd query the database for actual counts
        // For now, we'll estimate based on category and content analysis
        const estimatedCount = await this.estimateTagCount(tag.id);
        return {
          ...tag,
          count: estimatedCount
        };
      })
    );

    return tagsWithCounts.sort((a, b) => b.count - a.count);
  }

  private async estimateTagCount(tagId: string): Promise<number> {
    // This is a simplified estimation - in a real implementation,
    // you'd have a proper tags table and relationship
    const articleCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(articles)
      .where(eq(articles.published, true));

    // Simulate different tag popularity
    const popularityFactors: { [key: string]: number } = {
      'healthcare': 0.4,
      'pharma': 0.3,
      'research': 0.25,
      'policy': 0.2,
      'innovation': 0.15,
      'leadership': 0.1,
      'awards': 0.08,
      'technology': 0.12,
      'education': 0.06,
      'preventive': 0.18
    };

    const factor = popularityFactors[tagId] || 0.05;
    return Math.floor((articleCount[0]?.count || 0) * factor);
  }

  async getTagsByPopularity(): Promise<ArticleTag[]> {
    const tags = await this.getTagStats();
    return tags.filter(tag => tag.count > 0);
  }

  async getTagsForCategory(category: string): Promise<ArticleTag[]> {
    const categoryTagMap: { [key: string]: string[] } = {
      'Instituciones y Regulación': ['policy', 'healthcare', 'preventive'],
      'Industria y Empresas': ['pharma', 'innovation', 'technology'],
      'Ciencia y Salud Femenina': ['research', 'healthcare', 'leadership'],
      'Políticas Públicas y Programas': ['policy', 'preventive', 'healthcare'],
      'Comunidad y Premiaciones 28WH': ['awards', 'leadership', 'innovation'],
      'Campañas de Marketing Farma': ['pharma', 'innovation', 'technology']
    };

    const relevantTagIds = categoryTagMap[category] || [];
    const allTags = await this.getTagStats();
    
    return allTags.filter(tag => relevantTagIds.includes(tag.id));
  }

  getTagByName(name: string): ArticleTag | undefined {
    return this.predefinedTags.find(tag => 
      tag.name.toLowerCase() === name.toLowerCase() || 
      tag.id === name.toLowerCase()
    );
  }

  getAllTags(): ArticleTag[] {
    return this.predefinedTags;
  }

  async searchArticlesByTags(tagIds: string[]): Promise<any[]> {
    if (tagIds.length === 0) return [];

    // This is a simplified search - in a real implementation,
    // you'd have proper tag relationships in the database
    const searchTerms = tagIds.map(tagId => {
      const tag = this.predefinedTags.find(t => t.id === tagId);
      return tag?.name || tagId;
    });

    // Search in title, content, and category
    const searchConditions = searchTerms.flatMap(term => [
      like(articles.title, `%${term}%`),
      like(articles.content, `%${term}%`),
      like(articles.category, `%${term}%`)
    ]);

    const results = await db
      .select()
      .from(articles)
      .where(
        and(
          eq(articles.published, true),
          or(...searchConditions)
        )
      )
      .limit(50);

    return results;
  }
}

export const taggingSystem = new TaggingSystem();