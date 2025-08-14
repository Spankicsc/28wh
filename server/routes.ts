import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { newsExtractor } from "./newsExtractor";
import { insertArticleSchema } from "@shared/schema";
import { z } from "zod";
import { ObjectStorageService } from "./objectStorage";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Article routes
  app.get('/api/articles', async (req, res) => {
    try {
      const articles = await storage.getPublishedArticles();
      res.json(articles);
    } catch (error) {
      console.error("Error fetching articles:", error);
      res.status(500).json({ message: "Failed to fetch articles" });
    }
  });

  app.get('/api/articles/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const article = await storage.getArticle(id);
      if (!article) {
        return res.status(404).json({ message: "Article not found" });
      }
      
      // Increment views
      await storage.incrementViews(id);
      
      res.json(article);
    } catch (error) {
      console.error("Error fetching article:", error);
      res.status(500).json({ message: "Failed to fetch article" });
    }
  });

  app.post('/api/articles', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const articleData = insertArticleSchema.parse({
        ...req.body,
        authorId: userId,
      });
      
      const article = await storage.createArticle(articleData);
      res.status(201).json(article);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid article data", errors: error.errors });
      }
      console.error("Error creating article:", error);
      res.status(500).json({ message: "Failed to create article" });
    }
  });

  app.put('/api/articles/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      // Check if article exists and user owns it
      const existingArticle = await storage.getArticle(id);
      if (!existingArticle) {
        return res.status(404).json({ message: "Article not found" });
      }
      if (existingArticle.authorId !== userId) {
        return res.status(403).json({ message: "Unauthorized to edit this article" });
      }
      
      const articleData = insertArticleSchema.partial().parse(req.body);
      const article = await storage.updateArticle(id, articleData);
      res.json(article);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid article data", errors: error.errors });
      }
      console.error("Error updating article:", error);
      res.status(500).json({ message: "Failed to update article" });
    }
  });

  app.delete('/api/articles/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      // Check if article exists and user owns it
      const existingArticle = await storage.getArticle(id);
      if (!existingArticle) {
        return res.status(404).json({ message: "Article not found" });
      }
      if (existingArticle.authorId !== userId) {
        return res.status(403).json({ message: "Unauthorized to delete this article" });
      }
      
      await storage.deleteArticle(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting article:", error);
      res.status(500).json({ message: "Failed to delete article" });
    }
  });

  app.post('/api/articles/:id/like', async (req, res) => {
    try {
      const { id } = req.params;
      const article = await storage.getArticle(id);
      if (!article) {
        return res.status(404).json({ message: "Article not found" });
      }
      
      await storage.incrementLikes(id);
      res.json({ message: "Article liked" });
    } catch (error) {
      console.error("Error liking article:", error);
      res.status(500).json({ message: "Failed to like article" });
    }
  });

  app.get('/api/articles/category/:category', async (req, res) => {
    try {
      const { category } = req.params;
      const articles = await storage.getArticlesByCategory(category);
      res.json(articles);
    } catch (error) {
      console.error("Error fetching articles by category:", error);
      res.status(500).json({ message: "Failed to fetch articles" });
    }
  });

  // Extract news from Google News
  app.post("/api/extract-news", async (req, res) => {
    try {
      console.log("Iniciando extracción de noticias automática...");
      
      const extractedArticles = await newsExtractor.extractLatestNews();
      
      if (extractedArticles.length === 0) {
        return res.status(404).json({ message: "No se encontraron noticias nuevas" });
      }

      // Save extracted articles to storage
      const savedArticles = [];
      for (const articleData of extractedArticles) {
        try {
          const article = await storage.createArticle(articleData as any);
          savedArticles.push(article);
        } catch (error) {
          console.error("Error guardando artículo:", error);
        }
      }

      res.json({ 
        message: `Se extrajeron y guardaron ${savedArticles.length} noticias nuevas`,
        articles: savedArticles 
      });
    } catch (error) {
      console.error("Error en extracción de noticias:", error);
      res.status(500).json({ 
        message: "Error al extraer noticias", 
        error: error instanceof Error ? error.message : String(error) 
      });
    }
  });

  // Test image extraction from real news sources
  app.post("/api/test-image-extraction", async (req, res) => {
    try {
      const { url } = req.body;
      if (!url) {
        return res.status(400).json({ message: "URL requerida" });
      }

      console.log(`Probando extracción de imagen desde: ${url}`);
      const extractedImageUrl = await newsExtractor.extractImageFromNewsUrl(url);
      
      if (extractedImageUrl) {
        // Upload the image to object storage
        const objectStorageService = new ObjectStorageService();
        const fileName = `test-${Date.now()}.jpg`;
        const localImageUrl = await objectStorageService.uploadImageFromUrl(extractedImageUrl, fileName);
        
        res.json({
          success: true,
          originalImageUrl: extractedImageUrl,
          localImageUrl: localImageUrl,
          message: "Imagen extraída y guardada exitosamente"
        });
      } else {
        res.json({
          success: false,
          message: "No se pudo extraer imagen de la URL proporcionada"
        });
      }
    } catch (error) {
      console.error("Error en prueba de extracción de imagen:", error);
      res.status(500).json({ 
        message: "Error al extraer imagen", 
        error: error instanceof Error ? error.message : String(error) 
      });
    }
  });

  // Serve public images from object storage
  app.get("/public-objects/:filePath(*)", async (req, res) => {
    const filePath = req.params.filePath;
    const objectStorageService = new ObjectStorageService();
    try {
      const file = await objectStorageService.searchPublicObject(filePath);
      if (!file) {
        return res.status(404).json({ error: "File not found" });
      }
      objectStorageService.downloadObject(file, res);
    } catch (error) {
      console.error("Error searching for public object:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
