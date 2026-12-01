import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { apiRequest } from '../../services/api';
import type { JournalPost } from '../../types';
import { formatDate, renderSafeMarkdown } from '../../utilities/format';

export function JournalPage() {
  const { slug } = useParams<{ slug: string }>();
  const [posts, setPosts] = useState<JournalPost[]>([]);
  const [activePost, setActivePost] = useState<JournalPost | null>(null);
  const [categoryFilter, setCategoryFilter] = useState('All');

  useEffect(() => {
    if (slug) {
      apiRequest<{ post: JournalPost }>(`/journal/${slug}`)
        .then((res) => setActivePost(res.post))
        .catch(() => setActivePost(null));
    } else {
      apiRequest<{ posts: JournalPost[] }>('/journal')
        .then((res) => setPosts(res.posts))
        .catch(() => {});
    }
  }, [slug]);

  if (slug) {
    if (!activePost) {
      return (
        <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
          <h1 className="font-serif-editorial text-3xl font-semibold">Article Not Found</h1>
          <Link to="/journal" className="text-sm font-semibold text-[#B99A56] underline">
            ← Back to Journal
          </Link>
        </div>
      );
    }

    return (
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <Link to="/journal" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B99A56] hover:underline">
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Back to Journal
        </Link>
        <div className="space-y-3 border-b border-[var(--vf-border)] pb-6">
          <span className="text-xs font-bold uppercase tracking-widest text-[#82977B]">
            {activePost.category} • {formatDate(activePost.publishedAt || activePost.createdAt)}
          </span>
          <h1 className="font-serif-editorial text-4xl sm:text-5xl font-semibold">{activePost.title}</h1>
          <p className="text-base text-[var(--vf-muted)]">{activePost.excerpt}</p>
        </div>

        <div
          className="prose prose-sm sm:prose-base max-w-none space-y-4 leading-relaxed [&_h2]:font-serif-editorial [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:mt-6 [&_ul]:list-disc [&_ul]:pl-5 [&_blockquote]:border-l-2 [&_blockquote]:border-[#B99A56] [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-[var(--vf-muted)]"
          dangerouslySetInnerHTML={{ __html: renderSafeMarkdown(activePost.contentMarkdown) }}
        />
      </article>
    );
  }

  const categories = ['All', ...Array.from(new Set(posts.map((p) => p.category)))];
  const visible = categoryFilter === 'All' ? posts : posts.filter((p) => p.category === categoryFilter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="max-w-3xl space-y-2">
        <span className="text-xs font-bold uppercase tracking-[0.24em] text-[#82977B]">EDUCATIONAL JOURNAL</span>
        <h1 className="font-serif-editorial text-4xl sm:text-5xl font-semibold">Notes on Tradition & Process</h1>
        <p className="text-sm text-[var(--vf-muted)]">
          CMS-managed articles stored locally in SQLite. Create or edit posts in the Admin Dashboard.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition ${
              categoryFilter === cat ? 'bg-[#12382A] text-[#F7F4EB]' : 'border border-[var(--vf-border)]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {visible.map((post) => (
          <article key={post.id} className="vf-card p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#B99A56]">
                <span>{post.category}</span>
                <BookOpen className="w-4 h-4" aria-hidden="true" />
              </div>
              <h2 className="font-serif-editorial text-2xl font-semibold">{post.title}</h2>
              <p className="text-xs text-[var(--vf-muted)] leading-relaxed">{post.excerpt}</p>
            </div>
            <div className="pt-3 border-t border-[var(--vf-border)] flex items-center justify-between text-xs">
              <span className="text-[var(--vf-muted)]">{formatDate(post.publishedAt || post.createdAt)}</span>
              <Link to={`/journal/${post.slug}`} className="font-semibold text-[#12382A] dark:text-[#B99A56] underline">
                Read Article
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
