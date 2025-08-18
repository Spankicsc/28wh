export interface RSSFeedConfig {
  feeds: string[];
  categories_map: { [category: string]: string[] };
}

export const rssConfig: RSSFeedConfig = {
  "feeds": [
    "https://www.who.int/feeds/entity/mediacentre/news/es/rss.xml",
    "https://www.paho.org/es/rss.xml",
    "https://www.gob.mx/salud/archivo/articulos?format=atom",
    "https://www.gob.mx/cofepris/archivo/boletines?format=atom",
    "https://www.unwomen.org/es/rss-feeds",
    "https://news.google.com/rss/search?q=site:gob.mx+\"mujeres\"+OR+\"equidad de género\"+when:30d&hl=es-419&gl=MX&ceid=MX:es-419",
    "https://news.google.com/rss/search?q=COFEPRIS+\"mujeres\"+OR+\"salud femenina\"+when:30d&hl=es-419&gl=MX&ceid=MX:es-419",
    "https://www.fiercepharma.com/rss.xml",
    "https://news.google.com/rss/search?q=industria farmacéutica+(mujeres OR liderazgo femenino OR equidad)+when:30d&hl=es-419&gl=MX&ceid=MX:es-419",
    "https://news.google.com/rss/search?q=laboratorio farmacéutico México+(mujeres OR equidad OR iniciativa)+when:30d&hl=es-419&gl=MX&ceid=MX:es-419",
    "https://www.roche.com/media/releases/rss?locale=es",
    "https://www.sanofi.com/es/rss",
    "https://www.nature.com/subjects/womens-health.rss",
    "https://www.sciencedaily.com/rss/health_medicine/women_s_health.xml",
    "https://news.google.com/rss/search?q=ensayo clínico+(mujeres OR salud femenina)+when:30d&hl=es-419&gl=MX&ceid=MX:es-419",
    "https://news.google.com/rss/search?q=ginecología+(investigación OR estudio OR hallazgo)+when:30d&hl=es-419&gl=MX&ceid=MX:es-419",
    "https://news.google.com/rss/search?q=política pública+(mujeres OR igualdad)+salud+when:30d&hl=es-419&gl=MX&ceid=MX:es-419",
    "https://news.google.com/rss/search?q=programa gubernamental+(mujeres salud)+when:30d&hl=es-419&gl=MX&ceid=MX:es-419",
    "https://news.google.com/rss/search?q=INMUJERES+(salud OR industria)+when:30d&hl=es-419&gl=MX&ceid=MX:es-419",
    "https://news.google.com/rss/search?q=\"28 Women's Health\"+OR+\"28WH\"+when:365d&hl=es-419&gl=MX&ceid=MX:es-419",
    "https://news.google.com/rss/search?q=premios+(mujeres salud industria)+when:365d&hl=es-419&gl=MX&ceid=MX:es-419",
    "https://news.google.com/rss/search?q=\"Premios Aspid México\"+OR+\"Aspid Latam\"+when:365d&hl=es-419&gl=MX&ceid=MX:es-419",
    "https://news.google.com/rss/search?q=campaña marketing farmacéutica+(México OR Latinoamérica)+when:90d&hl=es-419&gl=MX&ceid=MX:es-419",
    "https://news.google.com/rss/search?q=publicidad farmacéutica+(mujeres OR salud femenina)+when:90d&hl=es-419&gl=MX&ceid=MX:es-419",
    "https://news.google.com/rss/search?q=marketing industria farmacéutica+when:90d&hl=es-419&gl=MX&ceid=MX:es-419",
    "https://www.pmfarma.com/rss/noticias.xml",
    "https://www.informabtl.com/feed/"
  ],
  "categories_map": {
    "Instituciones y Regulación": [
      "https://www.who.int/feeds/entity/mediacentre/news/es/rss.xml",
      "https://www.paho.org/es/rss.xml",
      "https://www.gob.mx/salud/archivo/articulos?format=atom",
      "https://www.gob.mx/cofepris/archivo/boletines?format=atom",
      "https://www.unwomen.org/es/rss-feeds",
      "https://news.google.com/rss/search?q=site:gob.mx+\"mujeres\"+OR+\"equidad de género\"+when:30d&hl=es-419&gl=MX&ceid=MX:es-419",
      "https://news.google.com/rss/search?q=COFEPRIS+\"mujeres\"+OR+\"salud femenina\"+when:30d&hl=es-419&gl=MX&ceid=MX:es-419"
    ],
    "Industria y Empresas": [
      "https://www.fiercepharma.com/rss.xml",
      "https://news.google.com/rss/search?q=industria farmacéutica+(mujeres OR liderazgo femenino OR equidad)+when:30d&hl=es-419&gl=MX&ceid=MX:es-419",
      "https://news.google.com/rss/search?q=laboratorio farmacéutico México+(mujeres OR equidad OR iniciativa)+when:30d&hl=es-419&gl=MX&ceid=MX:es-419",
      "https://www.roche.com/media/releases/rss?locale=es",
      "https://www.sanofi.com/es/rss"
    ],
    "Ciencia y Salud Femenina": [
      "https://www.nature.com/subjects/womens-health.rss",
      "https://www.sciencedaily.com/rss/health_medicine/women_s_health.xml",
      "https://news.google.com/rss/search?q=ensayo clínico+(mujeres OR salud femenina)+when:30d&hl=es-419&gl=MX&ceid=MX:es-419",
      "https://news.google.com/rss/search?q=ginecología+(investigación OR estudio OR hallazgo)+when:30d&hl=es-419&gl=MX&ceid=MX:es-419"
    ],
    "Políticas Públicas y Programas": [
      "https://news.google.com/rss/search?q=política pública+(mujeres OR igualdad)+salud+when:30d&hl=es-419&gl=MX&ceid=MX:es-419",
      "https://news.google.com/rss/search?q=programa gubernamental+(mujeres salud)+when:30d&hl=es-419&gl=MX&ceid=MX:es-419",
      "https://news.google.com/rss/search?q=INMUJERES+(salud OR industria)+when:30d&hl=es-419&gl=MX&ceid=MX:es-419"
    ],
    "Comunidad, Premiaciones y 28WH": [
      "https://news.google.com/rss/search?q=\"28 Women's Health\"+OR+\"28WH\"+when:365d&hl=es-419&gl=MX&ceid=MX:es-419",
      "https://news.google.com/rss/search?q=premios+(mujeres salud industria)+when:365d&hl=es-419&gl=MX&ceid=MX:es-419",
      "https://news.google.com/rss/search?q=\"Premios Aspid México\"+OR+\"Aspid Latam\"+when:365d&hl=es-419&gl=MX&ceid=MX:es-419"
    ],
    "Campañas de Marketing Farma": [
      "https://news.google.com/rss/search?q=campaña marketing farmacéutica+(México OR Latinoamérica)+when:90d&hl=es-419&gl=MX&ceid=MX:es-419",
      "https://news.google.com/rss/search?q=publicidad farmacéutica+(mujeres OR salud femenina)+when:90d&hl=es-419&gl=MX&ceid=MX:es-419",
      "https://news.google.com/rss/search?q=marketing industria farmacéutica+when:90d&hl=es-419&gl=MX&ceid=MX:es-419",
      "https://www.pmfarma.com/rss/noticias.xml",
      "https://www.informabtl.com/feed/"
    ]
  }
};

// Helper function to get category for a feed URL
export function getCategoryForFeed(feedUrl: string): string {
  for (const [category, feedUrls] of Object.entries(rssConfig.categories_map)) {
    if (feedUrls.includes(feedUrl)) {
      return category;
    }
  }
  return 'General';
}

// Helper function to get source mapping for new feeds
export function getSourceMappingForNewFeeds(): { [key: string]: string } {
  return {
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
}