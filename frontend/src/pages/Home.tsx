import { Link } from 'react-router-dom';
import { BookOpen, Search, MessageSquare, Wrench, Upload, FileText, ArrowRight, Zap } from 'lucide-react';

const features = [
  { icon: Search,       title: 'Hybrid Search',         desc: '7 academic sources: arXiv, IEEE, PubMed, Semantic Scholar, CrossRef, Springer, ACM — with Selenium fallback.' },
  { icon: MessageSquare,title: 'RAG Chat',               desc: 'Ask questions about your imported papers. AI answers only from your workspace — fully cited.' },
  { icon: Wrench,       title: 'AI Tools',               desc: 'Literature review, research gap analysis, citation generation (IEEE/APA/MLA/Chicago), paper comparison.' },
  { icon: Upload,       title: 'PDF Analysis',           desc: 'Upload any PDF. Automatic text extraction, chunking, and embedding into your workspace.' },
  { icon: FileText,     title: 'Doc Space',              desc: 'Create and edit research notes, summaries, and reports in your workspace.' },
  { icon: Zap,          title: 'Recommendation Engine',  desc: 'AI suggests 5-8 adjacent research topics based on the papers you have imported.' },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-900">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <BookOpen className="text-violet-600" size={24} />
          <span className="font-bold text-slate-800 dark:text-white">ResearchHub AI</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm text-slate-600 dark:text-slate-300 hover:text-violet-600 transition-colors">
            Sign in
          </Link>
          <Link to="/register"
            className="text-sm px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors font-medium">
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="text-center py-20 px-6 max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-50 dark:bg-violet-900/30 border border-violet-200 dark:border-violet-800 text-violet-700 dark:text-violet-300 text-xs font-medium mb-6">
          <Zap size={12} /> Powered by Groq + Llama 3.3 · FAISS Vector Search
        </div>
        <h1 className="text-5xl font-bold text-slate-900 dark:text-white mb-6 leading-tight">
          Academic Research,<br />
          <span className="text-violet-600">Supercharged by AI</span>
        </h1>
        <p className="text-xl text-slate-500 dark:text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
          Discover papers from 7 sources, build workspaces, chat with your documents, and generate literature reviews — all in one platform.
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link to="/register"
            className="flex items-center gap-2 px-6 py-3 bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors font-semibold shadow-lg shadow-violet-600/20">
            Start for free <ArrowRight size={16} />
          </Link>
          <Link to="/login"
            className="flex items-center gap-2 px-6 py-3 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors font-medium">
            Sign in
          </Link>
        </div>
      </section>

      {/* Features grid */}
      <section className="py-16 px-6 bg-slate-50 dark:bg-slate-800/40">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-slate-800 dark:text-white text-center mb-3">
            Everything you need for research
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-center mb-12">
            From discovery to publication-ready citations
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title}
                className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700 hover:shadow-md transition-shadow">
                <div className="w-10 h-10 rounded-lg bg-violet-50 dark:bg-violet-900/30 flex items-center justify-center mb-4">
                  <Icon size={20} className="text-violet-600" />
                </div>
                <h3 className="font-semibold text-slate-800 dark:text-white mb-2">{title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 text-center max-w-2xl mx-auto">
        <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-4">
          Ready to transform your research?
        </h2>
        <p className="text-slate-500 dark:text-slate-400 mb-8">
          Join researchers who use ResearchHub AI to work smarter and publish faster.
        </p>
        <Link to="/register"
          className="inline-flex items-center gap-2 px-8 py-3 bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors font-semibold shadow-lg shadow-violet-600/20">
          Get started free <ArrowRight size={16} />
        </Link>
      </section>
    </div>
  );
}
