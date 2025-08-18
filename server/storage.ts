import {
  users,
  articles,
  subscribers,
  type User,
  type UpsertUser,
  type Article,
  type InsertArticle,
  type Subscriber,
  type InsertSubscriber,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, inArray, like } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Article operations
  getArticles(): Promise<Article[]>;
  getArticle(id: string): Promise<Article | undefined>;
  createArticle(article: InsertArticle): Promise<Article>;
  updateArticle(id: string, article: Partial<InsertArticle>): Promise<Article>;
  deleteArticle(id: string): Promise<void>;
  deleteMultipleArticles(ids: string[]): Promise<void>;
  publishMultipleArticles(ids: string[]): Promise<Article[]>;
  checkDuplicateByTitle(title: string): Promise<Article | undefined>;
  incrementViews(id: string): Promise<void>;
  incrementLikes(id: string): Promise<void>;
  getArticlesByCategory(category: string): Promise<Article[]>;
  getPublishedArticles(): Promise<Article[]>;
  getPublishedArticlesWithPinning(): Promise<Article[]>;
  clearAllArticles(): Promise<void>;
  togglePublished(id: string): Promise<Article>;
  pinArticle(id: string, position: number): Promise<Article>;
  unpinArticle(id: string): Promise<Article>;
  toggleHeroPin(id: string): Promise<Article>;
  
  // Subscriber operations
  getSubscribers(): Promise<Subscriber[]>;
  createSubscriber(subscriber: InsertSubscriber): Promise<Subscriber>;
  getSubscriberByEmail(email: string): Promise<Subscriber | undefined>;
  updateSubscriber(id: string, updates: Partial<InsertSubscriber>): Promise<Subscriber>;
  deleteSubscriber(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Article operations
  async getArticles(): Promise<Article[]> {
    return await db
      .select()
      .from(articles)
      .orderBy(desc(articles.createdAt));
  }

  async getPublishedArticles(): Promise<Article[]> {
    return await db
      .select()
      .from(articles)
      .where(eq(articles.published, true))
      .orderBy(desc(articles.createdAt));
  }

  async getArticle(id: string): Promise<Article | undefined> {
    const [article] = await db
      .select()
      .from(articles)
      .where(eq(articles.id, id));
    return article;
  }

  async createArticle(articleData: InsertArticle): Promise<Article> {
    // Check for duplicates by title
    const existingArticle = await this.checkDuplicateByTitle(articleData.title);
    if (existingArticle) {
      console.log(`Artículo duplicado encontrado: ${articleData.title}`);
      return existingArticle;
    }
    
    const [article] = await db
      .insert(articles)
      .values(articleData)
      .returning();
    return article;
  }

  async updateArticle(id: string, articleData: Partial<InsertArticle>): Promise<Article> {
    const [article] = await db
      .update(articles)
      .set({ ...articleData, updatedAt: new Date() })
      .where(eq(articles.id, id))
      .returning();
    return article;
  }

  async deleteArticle(id: string): Promise<void> {
    await db.delete(articles).where(eq(articles.id, id));
  }

  async deleteMultipleArticles(ids: string[]): Promise<void> {
    if (ids.length === 0) return;
    await db.delete(articles).where(inArray(articles.id, ids));
  }

  async publishMultipleArticles(ids: string[]): Promise<Article[]> {
    if (ids.length === 0) return [];
    return await db
      .update(articles)
      .set({ published: true, updatedAt: new Date() })
      .where(inArray(articles.id, ids))
      .returning();
  }

  async checkDuplicateByTitle(title: string): Promise<Article | undefined> {
    const [article] = await db
      .select()
      .from(articles)
      .where(eq(articles.title, title))
      .limit(1);
    return article;
  }

  async incrementViews(id: string): Promise<void> {
    await db
      .update(articles)
      .set({ views: sql`${articles.views} + 1` })
      .where(eq(articles.id, id));
  }

  async incrementLikes(id: string): Promise<void> {
    await db
      .update(articles)
      .set({ likes: sql`${articles.likes} + 1` })
      .where(eq(articles.id, id));
  }

  async getArticlesByCategory(category: string): Promise<Article[]> {
    return await db
      .select()
      .from(articles)
      .where(eq(articles.category, category))
      .orderBy(desc(articles.createdAt));
  }

  async clearAllArticles(): Promise<void> {
    await db.delete(articles);
  }

  async togglePublished(id: string): Promise<Article> {
    const [article] = await db
      .update(articles)
      .set({ published: sql`NOT ${articles.published}` })
      .where(eq(articles.id, id))
      .returning();
    return article;
  }

  // Ensure system users exist for media sources
  async ensureSystemUsers(): Promise<{ [key: string]: string }> {
    const systemUsers = [
      // Legacy RSS feed users
      {
        id: "consultorsalud-mexico",
        email: "noticias@consultorsalud.com.mx",
        firstName: "ConsultorSalud",
        lastName: "México"
      },
      {
        id: "google-news-mexico", 
        email: "news@google.com.mx",
        firstName: "Google News",
        lastName: "México"
      },
      {
        id: "rss-feed-28wh",
        email: "rss@28wh.com",
        firstName: "RSS Feed",
        lastName: "28WH"
      },
      // New comprehensive RSS feed users
      {
        id: "oms-who-oficial",
        email: "media@who.int",
        firstName: "OMS",
        lastName: "WHO"
      },
      {
        id: "ops-paho-oficial",
        email: "media@paho.org",
        firstName: "OPS",
        lastName: "PAHO"
      },
      {
        id: "gobierno-mexico",
        email: "comunicacion@gob.mx",
        firstName: "Gobierno de",
        lastName: "México"
      },
      {
        id: "onu-mujeres-oficial",
        email: "communications@unwomen.org",
        firstName: "ONU",
        lastName: "Mujeres"
      },
      {
        id: "fiercepharma-editorial",
        email: "editorial@fiercepharma.com",
        firstName: "FiercePharma",
        lastName: "Editorial"
      },
      {
        id: "roche-oficial",
        email: "media@roche.com",
        firstName: "Roche",
        lastName: "Oficial"
      },
      {
        id: "sanofi-oficial",
        email: "media@sanofi.com",
        firstName: "Sanofi",
        lastName: "Oficial"
      },
      {
        id: "nature-editorial",
        email: "editorial@nature.com",
        firstName: "Nature",
        lastName: "Editorial"
      },
      {
        id: "sciencedaily-editorial",
        email: "editorial@sciencedaily.com",
        firstName: "Science Daily",
        lastName: "Editorial"
      },
      {
        id: "pmfarma-editorial",
        email: "redaccion@pmfarma.com",
        firstName: "PMFarma",
        lastName: "Editorial"
      },
      {
        id: "informabtl-editorial",
        email: "redaccion@informabtl.com",
        firstName: "InformaBTL",
        lastName: "Editorial"
      }
    ];

    const userIds: { [key: string]: string } = {};

    for (const userData of systemUsers) {
      try {
        await this.upsertUser(userData);
        userIds[userData.firstName + " " + userData.lastName] = userData.id;
      } catch (error) {
        console.error(`Error creating system user ${userData.firstName} ${userData.lastName}:`, error);
      }
    }

    return userIds;
  }

  async getPublishedArticlesWithPinning(): Promise<Article[]> {
    const allPublished = await db
      .select()
      .from(articles)
      .where(eq(articles.published, true))
      .orderBy(desc(articles.createdAt));

    // Separate hero, pinned, and regular articles
    const heroArticle = allPublished.find(a => a.heroPin);
    const pinnedArticles = allPublished.filter(a => a.pinnedPosition !== null && !a.heroPin).sort((a, b) => (a.pinnedPosition || 0) - (b.pinnedPosition || 0));
    const regularArticles = allPublished.filter(a => a.pinnedPosition === null && !a.heroPin);

    // Build result array with proper positioning
    const result: Article[] = [];
    
    // Hero article goes first if it exists
    if (heroArticle) {
      result.push(heroArticle);
    }
    
    let regularIndex = 0;

    // Fill positions, considering pinned articles at specific positions
    for (let i = heroArticle ? 1 : 0; i < Math.max(regularArticles.length + pinnedArticles.length + (heroArticle ? 1 : 0), 10); i++) {
      const pinnedAtPosition = pinnedArticles.find(a => a.pinnedPosition === i + 1);
      
      if (pinnedAtPosition) {
        result.push(pinnedAtPosition);
      } else if (regularIndex < regularArticles.length) {
        result.push(regularArticles[regularIndex]);
        regularIndex++;
      }
    }

    return result;
  }

  async pinArticle(id: string, position: number): Promise<Article> {
    // First, unpin any existing article at this position
    await db
      .update(articles)
      .set({ pinnedPosition: null, updatedAt: new Date() })
      .where(eq(articles.pinnedPosition, position));

    // Then pin the new article
    const [article] = await db
      .update(articles)
      .set({ pinnedPosition: position, updatedAt: new Date() })
      .where(eq(articles.id, id))
      .returning();
    
    return article;
  }

  async unpinArticle(id: string): Promise<Article> {
    const [article] = await db
      .update(articles)
      .set({ pinnedPosition: null, updatedAt: new Date() })
      .where(eq(articles.id, id))
      .returning();
    
    return article;
  }

  async toggleHeroPin(id: string): Promise<Article> {
    // First get current state of the article
    const currentArticle = await this.getArticle(id);
    if (!currentArticle) {
      throw new Error('Article not found');
    }

    if (currentArticle.heroPin) {
      // If currently hero pinned, unpin it
      const [article] = await db
        .update(articles)
        .set({ heroPin: false, updatedAt: new Date() })
        .where(eq(articles.id, id))
        .returning();
      return article;
    } else {
      // If not hero pinned, first unpin any existing hero article, then pin this one
      await db
        .update(articles)
        .set({ heroPin: false, updatedAt: new Date() })
        .where(eq(articles.heroPin, true));

      const [article] = await db
        .update(articles)
        .set({ heroPin: true, updatedAt: new Date() })
        .where(eq(articles.id, id))
        .returning();
      return article;
    }
  }

  // Subscriber operations
  async getSubscribers(): Promise<Subscriber[]> {
    return await db.select().from(subscribers);
  }

  async createSubscriber(subscriberData: InsertSubscriber): Promise<Subscriber> {
    const [subscriber] = await db
      .insert(subscribers)
      .values(subscriberData)
      .returning();
    return subscriber;
  }

  async getSubscriberByEmail(email: string): Promise<Subscriber | undefined> {
    const [subscriber] = await db
      .select()
      .from(subscribers)
      .where(eq(subscribers.email, email));
    return subscriber;
  }

  async updateSubscriber(id: string, updates: Partial<InsertSubscriber>): Promise<Subscriber> {
    const [updatedSubscriber] = await db
      .update(subscribers)
      .set(updates)
      .where(eq(subscribers.id, id))
      .returning();
    return updatedSubscriber;
  }

  async deleteSubscriber(id: string): Promise<void> {
    await db.delete(subscribers).where(eq(subscribers.id, id));
  }
}

export const storage = new DatabaseStorage();
