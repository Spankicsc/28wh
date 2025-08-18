import { rssConfig, getCategoryForFeed, getSourceMappingForNewFeeds } from "./rssConfig";
import { nanoid } from "nanoid";
import { cacheService } from './cacheService';
import { imageAnalyzer } from './imageAnalyzer';

interface ParsedRSSItem {
  title: string;
  url: string;
  source: string;
  publishedAt: string;
  description?: string;
  imageUrl?: string;
  category: string;
}

interface XMLElement {
  _text?: string;
  _cdata?: string;
  _attributes?: { [key: string]: string };
  [key: string]: any;
}

export class MultiRSSProcessor {
  private sourceMapping = getSourceMappingForNewFeeds();
  
  // Parse XML to JSON-like object
  private parseXML(xmlString: string): any {
    try {
      // Simple XML parser - converts XML to nested objects
      const parser = new DOMParser();
      const doc = parser.parseFromString(xmlString, 'text/xml');
      return this.xmlToObject(doc.documentElement);
    } catch (error) {
      console.error('XML parsing error:', error);
      return null;
    }
  }

  private xmlToObject(element: Element): any {
    const obj: any = {};
    
    // Add attributes
    if (element.attributes.length > 0) {
      obj._attributes = {};
      for (let i = 0; i < element.attributes.length; i++) {
        const attr = element.attributes[i];
        obj._attributes[attr.name] = attr.value;
      }
    }

    // Add child elements
    if (element.childNodes.length > 0) {
      for (let i = 0; i < element.childNodes.length; i++) {
        const child = element.childNodes[i];
        
        if (child.nodeType === Node.TEXT_NODE) {
          const text = child.textContent?.trim();
          if (text) {
            obj._text = text;
          }
        } else if (child.nodeType === Node.CDATA_SECTION_NODE) {
          obj._cdata = child.textContent;
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          const childElement = child as Element;
          const childObj = this.xmlToObject(childElement);
          
          if (obj[childElement.tagName]) {
            // Convert to array if multiple elements with same name
            if (!Array.isArray(obj[childElement.tagName])) {
              obj[childElement.tagName] = [obj[childElement.tagName]];
            }
            obj[childElement.tagName].push(childObj);
          } else {
            obj[childElement.tagName] = childObj;
          }
        }
      }
    }

    return obj;
  }

  // Extract text content from XML element
  private extractText(element: any): string {
    if (!element) return '';
    if (typeof element === 'string') return element;
    if (element._cdata) return element._cdata;
    if (element._text) return element._text;
    return '';
  }

  // Parse RSS XML format
  private parseRSSXML(xmlData: any, feedUrl: string): ParsedRSSItem[] {
    const items: ParsedRSSItem[] = [];
    
    try {
      const channel = xmlData.rss?.channel || xmlData.channel;
      const rssItems = channel?.item;
      
      if (!rssItems) return items;
      
      const itemsArray = Array.isArray(rssItems) ? rssItems : [rssItems];
      
      for (const item of itemsArray) {
        const title = this.extractText(item.title);
        const link = this.extractText(item.link);
        const description = this.extractText(item.description);
        const pubDate = this.extractText(item.pubDate);
        
        if (title && link) {
          items.push({
            title: this.cleanTitle(title),
            url: link,
            source: this.getSourceFromFeedUrl(feedUrl),
            publishedAt: pubDate || new Date().toISOString(),
            description: this.cleanDescription(description),
            imageUrl: this.extractImageFromItem(item),
            category: getCategoryForFeed(feedUrl)
          });
        }
      }
    } catch (error) {
      console.error(`Error parsing RSS XML for ${feedUrl}:`, error);
    }
    
    return items;
  }

  // Parse Atom XML format
  private parseAtomXML(xmlData: any, feedUrl: string): ParsedRSSItem[] {
    const items: ParsedRSSItem[] = [];
    
    try {
      const entries = xmlData.feed?.entry || xmlData.entry;
      
      if (!entries) return items;
      
      const entriesArray = Array.isArray(entries) ? entries : [entries];
      
      for (const entry of entriesArray) {
        const title = this.extractText(entry.title);
        const link = entry.link?._attributes?.href || this.extractText(entry.link);
        const summary = this.extractText(entry.summary) || this.extractText(entry.content);
        const updated = this.extractText(entry.updated) || this.extractText(entry.published);
        
        if (title && link) {
          items.push({
            title: this.cleanTitle(title),
            url: link,
            source: this.getSourceFromFeedUrl(feedUrl),
            publishedAt: updated || new Date().toISOString(),
            description: this.cleanDescription(summary),
            imageUrl: this.extractImageFromItem(entry),
            category: getCategoryForFeed(feedUrl)
          });
        }
      }
    } catch (error) {
      console.error(`Error parsing Atom XML for ${feedUrl}:`, error);
    }
    
    return items;
  }

  // Parse JSON RSS format (like rss.app)
  private parseJSONRSS(jsonData: any, feedUrl: string): ParsedRSSItem[] {
    const items: ParsedRSSItem[] = [];
    
    try {
      const feedItems = jsonData.items || jsonData.entries;
      
      if (!feedItems || !Array.isArray(feedItems)) return items;
      
      for (const item of feedItems) {
        const title = item.title;
        const url = item.url || item.link;
        const description = item.description || item.summary || item.content;
        const published = item.published || item.pubDate || item.updated;
        
        if (title && url) {
          items.push({
            title: this.cleanTitle(title),
            url: url,
            source: this.getSourceFromFeedUrl(feedUrl),
            publishedAt: published || new Date().toISOString(),
            description: this.cleanDescription(description),
            imageUrl: item.image || item.imageUrl,
            category: getCategoryForFeed(feedUrl)
          });
        }
      }
    } catch (error) {
      console.error(`Error parsing JSON RSS for ${feedUrl}:`, error);
    }
    
    return items;
  }

  // Extract image from RSS/Atom item
  private extractImageFromItem(item: any): string | undefined {
    // Try various image fields
    if (item.image) return item.image;
    if (item.enclosure?._attributes?.url) return item.enclosure._attributes.url;
    if (item['media:thumbnail']?._attributes?.url) return item['media:thumbnail']._attributes.url;
    if (item['media:content']?._attributes?.url) return item['media:content']._attributes.url;
    
    // Extract from description HTML
    const description = this.extractText(item.description) || this.extractText(item.summary);
    if (description) {
      const imgMatch = description.match(/<img[^>]+src="([^"]+)"/i);
      if (imgMatch) return imgMatch[1];
    }
    
    return undefined;
  }

  // Get source name from feed URL
  private getSourceFromFeedUrl(feedUrl: string): string {
    try {
      const domain = new URL(feedUrl).hostname.toLowerCase();
      
      // Check mapping
      for (const [key, value] of Object.entries(this.sourceMapping)) {
        if (domain.includes(key)) {
          return value;
        }
      }
      
      // Fallback: clean domain name
      let cleanDomain = domain.replace(/^www\./, '');
      let mainDomain = cleanDomain.split('.')[0];
      
      return mainDomain
        .split(/[-_]/)
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
        
    } catch (error) {
      return 'RSS Feed';
    }
  }

  // Clean title text
  private cleanTitle(title: string): string {
    return title
      .replace(/<[^>]*>/g, '') // Remove HTML tags
      .replace(/&[^;]+;/g, ' ') // Remove HTML entities
      .replace(/\s+/g, ' ') // Normalize whitespace
      .trim()
      .substring(0, 200); // Limit length
  }

  // Clean description text
  private cleanDescription(description: string): string {
    if (!description) return '';
    
    return description
      .replace(/<[^>]*>/g, '') // Remove HTML tags
      .replace(/&[^;]+;/g, ' ') // Remove HTML entities
      .replace(/\s+/g, ' ') // Normalize whitespace
      .trim()
      .substring(0, 500); // Limit length
  }

  // Fetch and parse a single RSS feed
  async fetchSingleFeed(feedUrl: string): Promise<ParsedRSSItem[]> {
    try {
      console.log(`Fetching feed: ${feedUrl}`);
      
      const response = await fetch(feedUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; 28WH News Bot/1.0)',
          'Accept': 'application/rss+xml, application/atom+xml, application/xml, text/xml, application/json'
        }
      });

      if (!response.ok) {
        console.error(`Failed to fetch ${feedUrl}: ${response.status} ${response.statusText}`);
        return [];
      }

      const contentType = response.headers.get('content-type') || '';
      const responseText = await response.text();

      if (!responseText.trim()) {
        console.error(`Empty response from ${feedUrl}`);
        return [];
      }

      // Determine format and parse accordingly
      if (contentType.includes('json') || feedUrl.includes('.json')) {
        // JSON format
        const jsonData = JSON.parse(responseText);
        return this.parseJSONRSS(jsonData, feedUrl);
      } else {
        // XML format (RSS or Atom)
        const xmlData = this.parseXML(responseText);
        if (!xmlData) return [];

        // Check if it's Atom or RSS
        if (xmlData.feed || responseText.includes('<feed')) {
          return this.parseAtomXML(xmlData, feedUrl);
        } else {
          return this.parseRSSXML(xmlData, feedUrl);
        }
      }
    } catch (error) {
      console.error(`Error fetching feed ${feedUrl}:`, error);
      return [];
    }
  }

  // Fetch all feeds and combine results
  async fetchAllFeeds(): Promise<ParsedRSSItem[]> {
    console.log(`Starting to fetch ${rssConfig.feeds.length} RSS feeds...`);
    
    const cacheKey = 'comprehensive_rss_feeds';
    
    // Try to get from cache first (5 minute TTL)
    const cachedResult = cacheService.get<ParsedRSSItem[]>(cacheKey);
    if (cachedResult) {
      console.log('Using cached RSS feed data');
      return cachedResult;
    }
    
    const allItems: ParsedRSSItem[] = [];
    const batchSize = 5; // Process feeds in batches to avoid overwhelming servers
    
    for (let i = 0; i < rssConfig.feeds.length; i += batchSize) {
      const batch = rssConfig.feeds.slice(i, i + batchSize);
      
      const batchPromises = batch.map(feedUrl => 
        this.fetchSingleFeed(feedUrl).catch(error => {
          console.error(`Batch error for ${feedUrl}:`, error);
          return [];
        })
      );
      
      const batchResults = await Promise.all(batchPromises);
      
      for (const items of batchResults) {
        allItems.push(...items);
      }
      
      // Small delay between batches
      if (i + batchSize < rssConfig.feeds.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    // Enhanced image analysis for each item
    console.log('Analyzing images for improved quality...');
    for (const item of allItems) {
      if (item.imageUrl) {
        try {
          // Try to improve image URL using intelligent analysis
          const betterImage = await this.improveImageUrl(item.imageUrl, item.url, item.title);
          if (betterImage) {
            item.imageUrl = betterImage;
          }
        } catch (error) {
          console.log(`Image analysis failed for ${item.title}:`, error);
        }
      }
    }

    // Remove duplicates based on title similarity
    const uniqueItems = this.removeDuplicates(allItems);
    
    // Sort by publication date (newest first)
    uniqueItems.sort((a, b) => 
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );

    console.log(`Fetched ${allItems.length} total articles, ${uniqueItems.length} unique articles from ${rssConfig.feeds.length} feeds`);
    
    const finalItems = uniqueItems.slice(0, 50); // Limit to 50 most recent articles
    
    // Cache the result for 5 minutes
    cacheService.set(cacheKey, finalItems, 5 * 60 * 1000);
    
    return finalItems;
  }

  private async improveImageUrl(currentImageUrl: string, articleUrl: string, articleTitle: string): Promise<string | null> {
    try {
      // Fetch the article page to analyze images
      const response = await fetch(articleUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; NewsAggregator/1.0)'
        }
      });
      
      if (!response.ok) {
        return null;
      }
      
      const htmlContent = await response.text();
      const bestImage = await imageAnalyzer.getBestImage(htmlContent, articleTitle, articleUrl);
      
      return bestImage || currentImageUrl;
    } catch (error) {
      console.log('Failed to improve image URL:', error);
      return null;
    }
  }

  // Remove duplicate articles based on title similarity
  private removeDuplicates(items: ParsedRSSItem[]): ParsedRSSItem[] {
    const unique: ParsedRSSItem[] = [];
    const seenTitles = new Set<string>();
    
    for (const item of items) {
      const normalizedTitle = item.title.toLowerCase()
        .replace(/[^\w\s]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      
      if (!seenTitles.has(normalizedTitle)) {
        seenTitles.add(normalizedTitle);
        unique.push(item);
      }
    }
    
    return unique;
  }
}