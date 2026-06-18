import { Bot, User } from 'lucide-react';
import type { Citation } from '../utils/api';

interface Props {
  role: 'user' | 'ai';
  content: string;
  citations?: Citation[];
  timestamp?: string;
}

export default function ChatMessage({ role, content, citations, timestamp }: Props) {
  const isUser = role === 'user';
  const time = timestamp
    ? new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

  if (isUser) {
    return (
      <div className="flex justify-end mb-4">
        <div className="max-w-[75%]">
          <div className="bg-violet-600 text-white rounded-2xl rounded-tr-sm px-4 py-3 text-sm leading-relaxed shadow">
            {content}
          </div>
          {time && <p className="text-xs text-slate-400 text-right mt-1">{time}</p>}
        </div>
        <div className="ml-2 mt-1 shrink-0 w-8 h-8 rounded-full bg-violet-100 dark:bg-violet-900/40 flex items-center justify-center">
          <User size={14} className="text-violet-600" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex mb-4">
      <div className="mr-2 mt-1 shrink-0 w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
        <Bot size={14} className="text-slate-500 dark:text-slate-300" />
      </div>
      <div className="max-w-[80%]">
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">{content}</p>
          {citations && citations.length > 0 && (
            <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Sources:</p>
              {citations.map((c, i) => (
                <div key={i} className="text-xs text-slate-500 dark:text-slate-400 mb-0.5">
                  [{i + 1}] <span className="font-medium text-slate-600 dark:text-slate-300">{c.paper_title}</span>
                  {c.authors.length > 0 && ` — ${c.authors.slice(0, 2).join(', ')}`}
                  {` · ${c.source_website} · ${c.retrieval_method}`}
                </div>
              ))}
            </div>
          )}
        </div>
        {time && <p className="text-xs text-slate-400 mt-1">{time}</p>}
      </div>
    </div>
  );
}
