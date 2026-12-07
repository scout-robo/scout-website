import React, { useEffect } from 'react';
import { ArrowLeft, Calendar } from 'lucide-react';
import { Page } from '../App';
import { loadNewsArticles, NewsArticle, newsMetadata } from '../src/news';

interface NewsPageProps {
    onNavigate: (page: Page) => void;
    article?: NewsArticle;
    onOpenArticle?: (article: NewsArticle) => void;
}
const NewsPage: React.FC<NewsPageProps> = ({ onNavigate, article, onOpenArticle }) => {
    useEffect(() => { window.scrollTo(0, 0); }, []);
    const [allNewsArticles, setAllNewsArticles] = React.useState<NewsArticle[]>([]);
    const [activeTag, setActiveTag] = React.useState('All');

    React.useEffect(() => {
        loadNewsArticles().then(setAllNewsArticles);
    }, []);

    const tagOrder = ['Events', 'Company', 'Technology', 'Insights'];
    const availableTags = new Set(allNewsArticles.flatMap((item) => item.tags));
    const tags = ['All', ...tagOrder.filter((tag) => availableTags.has(tag)), ...Array.from(availableTags).filter((tag) => !tagOrder.includes(tag))];
    const visibleArticles = activeTag === 'All'
        ? allNewsArticles
        : allNewsArticles.filter((item) => item.tags.includes(activeTag));

    if (article) {
        const paragraphs = article.content.split(/\n\n+/).map((block) => block.trim()).filter(Boolean);
        return (
            <article className="pt-24 min-h-screen bg-scout-dark">
                <div className="container mx-auto px-6 pt-16 pb-24 max-w-3xl">
                    <button onClick={() => onNavigate('news')} className="flex items-center gap-2 text-slate-400 hover:text-white mb-10 transition-colors">
                        <ArrowLeft className="w-4 h-4" />
                        <span className="text-sm font-mono">Back to News</span>
                    </button>

                    <span className="inline-block bg-scout-primary/10 text-scout-primary text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-6">
                        {article.tags[0]}
                    </span>
                    <h1 className="text-4xl md:text-5xl font-bold text-white leading-[1.1] tracking-tight mb-6">{article.title}</h1>
                    <p className="text-lg md:text-xl text-slate-400 leading-relaxed mb-8">{article.excerpt}</p>

                    <div className="flex items-center gap-4 text-slate-500 text-xs font-mono mb-10 pb-10 border-b border-white/10">
                        <span className="flex items-center gap-2"><Calendar className="w-3.5 h-3.5" />{newsMetadata(article)}</span>
                    </div>

                    <img src={article.image} alt="" className="w-full aspect-[16/9] object-cover rounded-xl mb-12" />

                    <div className="space-y-6">
                        {paragraphs.map((paragraph, index) => {
                            const note = paragraph.match(/^\*(.+)\*$/);
                            if (note) {
                                return (
                                    <p key={index} className="text-sm text-slate-500 italic border-l-2 border-white/10 pl-4 text-justify">
                                        {note[1]}
                                    </p>
                                );
                            }
                            return (
                                <p key={index} className="text-slate-300 text-[1.0625rem] leading-8 text-justify">
                                    {paragraph}
                                </p>
                            );
                        })}
                    </div>
                </div>
            </article>
        );
    }
    
    return (
        <div className="pt-24 min-h-screen bg-scout-dark">
            {/* Header */}
            <div className="bg-[#0F172A] py-20 border-b border-white/5">
                <div className="container mx-auto px-6">
                    <button 
                        onClick={() => { onNavigate('home'); window.scrollTo(0, 0); }}
                        className="flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span className="text-sm font-mono">Back to Home</span>
                    </button>
                    <h1 className="text-5xl font-bold text-white mb-6">News & Updates</h1>
                    <p className="text-xl text-slate-400 max-w-3xl">
                        The latest updates on our technology, partnerships, and company milestones.
                    </p>
                </div>
            </div>

            {/* News Grid */}
            <div className="container mx-auto px-6 py-20">
                <div className="flex flex-wrap gap-3 mb-12" aria-label="Filter articles by interest">
                    {tags.map((tag) => (
                        <button
                            key={tag}
                            onClick={() => setActiveTag(tag)}
                            className={`px-4 py-2 rounded-full border text-xs font-mono uppercase tracking-wider transition-colors ${activeTag === tag ? 'bg-scout-primary border-scout-primary text-white' : 'border-white/15 text-slate-400 hover:border-scout-primary hover:text-white'}`}
                        >
                            {tag}
                        </button>
                    ))}
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {visibleArticles.map((article) => (
                        <button key={article.id} onClick={() => onOpenArticle?.(article)} className="group text-left hover:-translate-y-2 transition-transform duration-300">
                            <div className="relative h-64 overflow-hidden rounded-lg mb-6">
                                <div className="absolute inset-0 bg-slate-900/20 group-hover:bg-slate-900/5 transition-colors duration-300 z-10"></div>
                                <img 
                                    src={article.image} 
                                    alt={article.title} 
                                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                                />
                                <div className="absolute top-4 left-4 z-20 bg-black/70 backdrop-blur-sm px-3 py-1 rounded text-xs font-bold uppercase tracking-wider text-white">
                                    {article.tags[0]}
                                </div>
                            </div>
                            
                            <div className="flex items-center gap-2 text-slate-500 text-xs font-mono mb-3">
                                <Calendar className="w-3 h-3" />
                                <span>{newsMetadata(article)}</span>
                            </div>
                            
                            <h3 className="text-xl font-bold text-white mb-3 leading-tight group-hover:text-scout-primary transition-colors">
                                {article.title}
                            </h3>
                            <p className="text-slate-400 text-sm leading-relaxed">
                                {article.excerpt}
                            </p>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default NewsPage;
