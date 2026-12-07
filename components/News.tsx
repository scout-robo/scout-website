import React from 'react';
import { ArrowRight, Calendar } from 'lucide-react';
import { Page } from '../App';
import { loadNewsArticles, NewsArticle, newsMetadata } from '../src/news';

interface NewsProps {
  onNavigate: (page: Page) => void;
  onOpenArticle: (article: NewsArticle) => void;
}
const News: React.FC<NewsProps> = ({ onNavigate, onOpenArticle }) => {
  const [newsItems, setNewsItems] = React.useState<NewsArticle[]>([]);

  React.useEffect(() => {
    loadNewsArticles().then((articles) => setNewsItems(articles.slice(0, 3)));
  }, []);
  return (
    <section id="news" className="py-24 bg-black border-t border-white/10">
      <div className="container mx-auto px-6">
        <div className="flex justify-between items-end mb-12">
           <div>
             <span className="text-scout-primary font-mono text-xs tracking-widest uppercase mb-2 block">Newsroom</span>
             <h2 className="text-3xl md:text-5xl font-bold text-white">Latest Updates</h2>
           </div>
           <button 
             onClick={() => { onNavigate('news'); window.scrollTo(0, 0); }}
             className="hidden md:flex items-center gap-2 text-white font-bold hover:text-scout-primary transition-colors"
           >
              VIEW ALL NEWS <ArrowRight className="w-4 h-4" />
           </button>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {newsItems.map((item) => (
            <button key={item.id} onClick={() => onOpenArticle(item)} className="group text-left">
              <div className="relative h-64 overflow-hidden rounded-lg mb-6">
                <div className="absolute inset-0 bg-slate-900/20 group-hover:bg-slate-900/5 transition-colors duration-300 z-10"></div>
                <img 
                  src={item.image} 
                  alt={item.title} 
                  className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute top-4 left-4 z-20 bg-black/70 backdrop-blur-sm px-3 py-1 rounded text-xs font-bold uppercase tracking-wider text-white">
                  {item.tags[0]}
                </div>
              </div>
              
              <div className="flex items-center gap-2 text-slate-500 text-xs font-mono mb-3">
                <Calendar className="w-3 h-3" />
                <span>{newsMetadata(item)}</span>
              </div>
              
              <h3 className="text-xl font-bold text-white mb-3 leading-tight group-hover:text-scout-primary transition-colors">
                {item.title}
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-4">
                {item.excerpt}
              </p>
            </button>
          ))}
        </div>
        
        <div className="md:hidden mt-12 text-center">
            <button 
              onClick={() => { onNavigate('news'); window.scrollTo(0, 0); }}
              className="inline-flex items-center gap-2 text-white font-bold border border-white/20 px-6 py-3 rounded hover:bg-white/10"
            >
              VIEW ALL NEWS <ArrowRight className="w-4 h-4" />
           </button>
        </div>
        
        <div className="mt-16 text-center">
          <p className="text-slate-400 text-sm mb-4">For press releases, media inquiries, or more information:</p>
          <a href="mailto:contact@scoutrobo.com?subject=Press and Media Inquiry" className="inline-flex items-center gap-2 text-scout-primary font-bold hover:underline">
            Contact us for Press or Media inquiries <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
};

export default News;