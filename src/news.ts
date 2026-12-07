export interface NewsArticle {
  id: string;
  date: string;
  location?: string;
  periodCovered?: string;
  category: string;
  title: string;
  excerpt: string;
  content: string;
  image: string;
  readTime: string;
  tags: string[];
  sortDate: number;
  isPublic: boolean;
}

const NEWS_PACK_URL = '/images/Scout_Robotics_24_Article_Newsroom_Pack.md';
const field = (section: string, label: string): string | undefined => {
  const match = section.match(new RegExp(`\\*\\*${label}:\\*\\*\\s*([^*\\n]+)`));
  return match?.[1]?.trim();
};

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const MONTH_PATTERN = MONTHS.join('|');

export const formatNewsDate = (date: string): string => {
  const year = date.match(/\b20\d{2}\b/)?.[0];
  if (!year) return date;

  const months = [...date.matchAll(new RegExp(`\\b(${MONTH_PATTERN})\\b`, 'gi'))]
    .map((match) => match[1].charAt(0).toUpperCase() + match[1].slice(1).toLowerCase());
  if (!months.length) return year;

  const range = months[0] !== months[months.length - 1]
    ? `${months[0]}–${months[months.length - 1]}`
    : months[0];
  return `${range} ${year}`;
};

export const newsMetadata = (article: Pick<NewsArticle, 'date' | 'location' | 'readTime'>): string =>
  [formatNewsDate(article.date), article.location, article.readTime].filter(Boolean).join(' · ');

const rawDate = (section: string): string => {
  return field(section, 'Archive date')
    || field(section, 'Period covered')
    || field(section, 'Organizing slot')
    || field(section, 'Planned announcement date')
    || 'Date to be announced';
};

const cleanDate = (raw: string): string => {
  return raw
    .split(';')[0]
    .replace(/,?\s*(as currently displayed|as displayed|proposed only|editorial slot|planned announcement|completed event|completed pilot|field-work period|field-work)\b.*/i, '')
    .replace(/\.$/, '')
    .trim();
};

const cleanCategory = (section: string): string => {
  return (field(section, 'Category') || 'News').replace(/\.$/, '').replace('Company news', 'Company');
};

const readTime = (content: string): string => {
  const minutes = Math.max(1, Math.ceil(content.split(/\s+/).length / 180));
  return `${minutes} min read`;
};

const articleImage = (category: string, id: string): string => {
  const images: Record<string, string> = {
    '01': '/images/team/raymond-betler.jpg',
    '02': '/images/team/rahul.jpg',
    '03': '/images/features/team-working.png',
    '04': '/images/products/forge.png',
    '05': '/images/news/pennovation-center.jpg',
    '06': '/images/team/leslie-richards.png',
    '07': '/images/products/spark.png',
    '08': '/images/logo/scout-logo.png',
    '09': '/images/products/dashboard-map.png',
    '10': '/images/products/product-bg.png',
    '11': '/images/products/ScoutOS.png',
    '12': '/images/industries/urban.jpg',
    '13': '/images/features/feature-1.jpg',
    '14': '/images/features/feature-2.png',
    '15': '/images/technology/tech-1.png',
    '16': '/images/news/product-launch.jpg',
    '17': '/images/industries/road.jpg',
    '18': '/images/technology/tech-2.png',
    '19': '/images/news/igoe-itzkoff-advisors.jpg',
    '20': '/images/products/larre.png',
  };

  return images[id] || (category === 'Product news' ? '/images/news/product-launch.jpg' : '/images/news/company.jpg');
};

const sortDate = (date: string): number => {
  const lower = date.toLowerCase();
  const yearMatch = lower.match(/20\d{2}/);
  if (!yearMatch) return 0;
  const year = Number(yearMatch[0]);
  const month = MONTHS.findIndex((name) => lower.includes(name)) + 1 || 1;
  const dayMatch = lower.replace(/20\d{2}/, '').match(/\b(\d{1,2})\b/);
  const day = dayMatch ? Number(dayMatch[1]) : 1;
  return year * 10000 + month * 100 + day;
};

const primaryTag = (category: string): string => {
  const map: Record<string, string> = {
    'Company': 'Company',
    'Company news': 'Company',
    'Product': 'Technology',
    'Product news': 'Technology',
    'Product insights': 'Technology',
    'Technology': 'Technology',
    'Field story': 'Insights',
    'Industry events': 'Events',
    'Industry insights': 'Insights',
    'Insights': 'Insights',
  };
  return map[category] || 'News';
};

export const parseNewsPack = (markdown: string): NewsArticle[] => {
  const sections = markdown.split(/^(?=## \d{2} \| )/m).filter((section) => section.startsWith('## '));

  const articles = sections.map((sectionWithTitle) => {
    const titleMatch = sectionWithTitle.match(/^## (\d{2}) \| ([^\n]+)\n([\s\S]*)$/);
    if (!titleMatch) throw new Error('Invalid newsroom article section.');

    const [, id, title, section] = titleMatch;
    const summary = section.match(/\*\*Card summary:\*\*\s*(.+)/)?.[1]?.trim() || '';
    const draft = section.match(/### Public article draft\s+([\s\S]*?)(?=\n\*\*(?:Editorial notes|Visual|Source)|\n---|$)/)?.[1]
      ?.replace(/\n{3,}/g, '\n\n')
      .trim() || '';

    const date = cleanDate(rawDate(section));
    const category = cleanCategory(section);
    const status = field(section, 'Status') || '';
    const isPlannedOrInternal = /scheduled|proposed only|editorial slot|not yet announced|disclosure check|required before public|confirm scope|delivery confirmation/i.test(status);

    return {
      id,
      date,
      location: field(section, 'Location'),
      periodCovered: field(section, 'Period covered'),
      category,
      title: title.trim(),
      excerpt: summary,
      content: draft,
      image: field(section, 'Image') || articleImage(category, id),
      readTime: readTime(draft),
      tags: [primaryTag(category)],
      sortDate: sortDate(date),
      isPublic: !isPlannedOrInternal,
    };
  }).filter((article) => article.isPublic);

  const imageOwners = new Map<string, string>();
  for (const article of articles) {
    const owner = imageOwners.get(article.image);
    if (owner) {
      throw new Error(`News articles ${owner} and ${article.id} reuse image ${article.image}.`);
    }
    imageOwners.set(article.image, article.id);
  }

  return articles;
};

export const loadNewsArticles = async (): Promise<NewsArticle[]> => {
  const response = await fetch(NEWS_PACK_URL);
  if (!response.ok) throw new Error('Unable to load the newsroom pack.');
  return parseNewsPack(await response.text()).sort((left, right) => right.sortDate - left.sortDate);
};