import { resolveSafeImageUrl } from "../../utils/resolveSafeImageUrl";
import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { NewsRoomArticle, NewsRoomCategory, PushNotification } from '../../types';
import { NEWS_ROOM_IMAGE_PRESETS } from '../../data/initialNewsRoom';
import { formatAdminDate } from './adminTypes';
import {
  Edit3,
  ExternalLink,
  Eye,
  Megaphone,
  Newspaper,
  Radio,
  Search,
  Send,
  Trash2,
  Upload,
  X,
} from 'lucide-react';

const NEWS_ROOM_CATEGORIES: NewsRoomCategory[] = [
  'Official Announcement',
  'Breaking News',
  'AO Awards',
  'AO Mart',
  'Community Spotlight',
  'Events & Exhibitions',
  'Platform Update',
];

interface AdminPublishingSectionProps {
  mode: 'newsroom' | 'ticker';
}

export const AdminPublishingSection: React.FC<AdminPublishingSectionProps> = ({ mode }) => {
  const {
    newsArticles,
    publishNewsArticle,
    updateNewsArticle,
    deleteNewsArticle,
    openNewsRoom,
    pushNotifications,
    addPushNotification,
    removePushNotification,
    clearAllPushNotifications,
    showToast,
  } = useApp();

  // News Room Composer / Editor State
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [headline, setHeadline] = useState('');
  const [category, setCategory] = useState<NewsRoomCategory>('Official Announcement');
  const [author, setAuthor] = useState('Artist Ocean Editorial Desk');
  const [publishDate, setPublishDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [imageUrl, setImageUrl] = useState(NEWS_ROOM_IMAGE_PRESETS[0]?.url || '');
  const [summary, setSummary] = useState('');
  const [body, setBody] = useState('');
  const [showInMarquee, setShowInMarquee] = useState(true);
  const [isBreaking, setIsBreaking] = useState(true);
  const [newsSearch, setNewsSearch] = useState('');
  const [newsCategoryFilter, setNewsCategoryFilter] = useState<string>('all');

  // Ticker Broadcast Composer State
  const [tickerTitle, setTickerTitle] = useState('AO Official Broadcast');
  const [tickerMessage, setTickerMessage] = useState('');
  const [tickerCategory, setTickerCategory] = useState('Announcement');
  const [tickerType, setTickerType] = useState<PushNotification['type']>('breaking');
  const [tickerLinkView, setTickerLinkView] = useState<NonNullable<PushNotification['linkView']>>('newsroom');
  const [tickerPriority, setTickerPriority] = useState(true);

  const resetNewsComposer = () => {
    setEditingArticleId(null);
    setHeadline('');
    setCategory('Official Announcement');
    setAuthor('Artist Ocean Editorial Desk');
    setPublishDate(new Date().toISOString().slice(0, 10));
    setImageUrl(NEWS_ROOM_IMAGE_PRESETS[0]?.url || '');
    setSummary('');
    setBody('');
    setShowInMarquee(true);
    setIsBreaking(true);
  };

  const loadArticleForEdit = (article: NewsRoomArticle) => {
    setEditingArticleId(article.id);
    setHeadline(article.headline);
    setCategory(article.category);
    setAuthor(article.author || 'Artist Ocean Editorial Desk');
    setPublishDate(article.publishedAt ? article.publishedAt.slice(0, 10) : new Date().toISOString().slice(0, 10));
    setImageUrl(article.imageUrl || NEWS_ROOM_IMAGE_PRESETS[0]?.url || '');
    setSummary(article.summary || '');
    setBody(article.body || '');
    setShowInMarquee(article.showInMarquee !== false);
    setIsBreaking(Boolean(article.isBreaking));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNewsImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please choose a valid image file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveNews = (e: React.FormEvent) => {
    e.preventDefault();
    if (!headline.trim() || !body.trim()) {
      showToast('Please provide both a Headline and Full Article Body.');
      return;
    }
    const isoDate = publishDate
      ? new Date(`${publishDate}T10:00:00.000Z`).toISOString()
      : new Date().toISOString();

    if (editingArticleId) {
      updateNewsArticle(editingArticleId, {
        headline: headline.trim(),
        summary: summary.trim() || body.trim().slice(0, 180),
        body: body.trim(),
        imageUrl: imageUrl || NEWS_ROOM_IMAGE_PRESETS[0]?.url || '',
        category,
        author: author.trim() || 'Artist Ocean Editorial Desk',
        publishedAt: isoDate,
        showInMarquee,
        isBreaking,
      });
      showToast('Article updated across AO News Rooms & Marquee.');
      resetNewsComposer();
    } else {
      const created = publishNewsArticle({
        headline: headline.trim(),
        summary: summary.trim(),
        body: body.trim(),
        imageUrl: imageUrl || NEWS_ROOM_IMAGE_PRESETS[0]?.url,
        category,
        author: author.trim() || 'Artist Ocean Editorial Desk',
        publishedAt: isoDate,
        showInMarquee,
        isBreaking,
      });
      if (created) {
        resetNewsComposer();
      }
    }
  };

  const handleBroadcastTicker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tickerMessage.trim()) {
      showToast('Please enter a ticker headline message to broadcast.');
      return;
    }
    addPushNotification({
      title: tickerTitle.trim() || 'AO Official Broadcast',
      message: tickerMessage.trim(),
      category: tickerCategory.trim() || 'Announcement',
      type: tickerType,
      isPriority: tickerPriority,
      linkView: tickerLinkView,
    });
    showToast('Live headline broadcast added to the top-bar Breaking News Marquee.');
    setTickerMessage('');
  };

  const filteredNews = useMemo(() => {
    const q = newsSearch.trim().toLowerCase();
    return [...newsArticles]
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
      .filter((a) => {
        if (newsCategoryFilter !== 'all' && a.category !== newsCategoryFilter) return false;
        if (!q) return true;
        return (
          a.headline.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          a.body.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q) ||
          a.author.toLowerCase().includes(q)
        );
      });
  }, [newsArticles, newsSearch, newsCategoryFilter]);

  if (mode === 'ticker') {
    const liveNewsMarquee = newsArticles.filter((a) => a.showInMarquee !== false);
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Breaking News Ticker &amp; Live Broadcasts</h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {liveNewsMarquee.length} AO News Room headlines + {pushNotifications.length} live ticker broadcasts currently active in the top bar.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openNewsRoom()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            <ExternalLink className="h-3.5 w-3.5 text-[#0A2566]" />
            <span>View AO News Rooms</span>
          </button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Broadcast Composer */}
          <form
            onSubmit={handleBroadcastTicker}
            className="xl:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-4"
          >
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Megaphone className="h-4 w-4 text-rose-600" />
                <span>Send Instant Ticker Broadcast</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Push a short live announcement directly into the running Breaking News ticker bar across every page.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 block">
                Ticker Headline Message *
              </label>
              <textarea
                rows={3}
                required
                value={tickerMessage}
                onChange={(e) => setTickerMessage(e.target.value)}
                placeholder="e.g. Live: Chennai Classical Arts Salon registrations close tonight at 9 PM IST"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0A2566] leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 block">Drawer Title</label>
                <input
                  type="text"
                  value={tickerTitle}
                  onChange={(e) => setTickerTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0A2566]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 block">Category Label</label>
                <input
                  type="text"
                  value={tickerCategory}
                  onChange={(e) => setTickerCategory(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0A2566]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 block">Broadcast Type</label>
                <select
                  value={tickerType}
                  onChange={(e) => setTickerType(e.target.value as PushNotification['type'])}
                  className="w-full text-xs"
                >
                  <option value="breaking">Breaking Announcement</option>
                  <option value="event">Event / Exhibition</option>
                  <option value="system">Platform Notice</option>
                  <option value="creation">Featured Artwork</option>
                  <option value="circle">Creative Circle</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 block">Click Destination</label>
                <select
                  value={tickerLinkView}
                  onChange={(e) =>
                    setTickerLinkView(e.target.value as NonNullable<PushNotification['linkView']>)
                  }
                  className="w-full text-xs"
                >
                  <option value="newsroom">AO News Rooms</option>
                  <option value="awards">AO Awards</option>
                  <option value="mart">AO Mart</option>
                  <option value="opportunities">AO Job Opportunities</option>
                  <option value="discover">Explore Artists</option>
                  <option value="home">AO Wall</option>
                  <option value="why-ao">Why Artist Ocean?</option>
                </select>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={tickerPriority}
                onChange={(e) => setTickerPriority(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 accent-[#0A2566]"
              />
              <span>Pin as High-Priority Breaking Dispatch</span>
            </label>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#0A2566] hover:bg-[#071A48] px-4 py-2.5 text-xs font-bold text-[#ffffff] cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Broadcast to Top-Bar Ticker</span>
            </button>
          </form>

          {/* Active Ticker Queue */}
          <div className="xl:col-span-7 space-y-4">
            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-slate-50">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Active Live Push Broadcasts ({pushNotifications.length})
                  </h3>
                  <p className="text-xs text-slate-500">
                    Runs continuously alongside your {liveNewsMarquee.length} AO News Rooms headlines
                  </p>
                </div>
                {pushNotifications.length > 0 && (
                  <button
                    type="button"
                    onClick={clearAllPushNotifications}
                    className="text-xs font-bold text-rose-600 hover:underline cursor-pointer"
                  >
                    Clear All Pushes
                  </button>
                )}
              </div>

              {pushNotifications.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  No custom ticker pushes active. AO News Rooms articles marked &ldquo;In Marquee&rdquo; will continue running automatically.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {pushNotifications.map((item) => (
                    <div
                      key={item.id}
                      className="px-5 py-3.5 flex items-start justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                          <span className="font-bold text-slate-900">{item.title}</span>
                          {item.category && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-[#0A2566]">{item.category}</span>
                            </>
                          )}
                          {item.isPriority && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-bold text-rose-600">Priority</span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{item.timestamp}</span>
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed">{item.message}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removePushNotification(item.id)}
                        className="p-1.5 rounded-md border border-slate-200 bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
                        title="Remove from ticker"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // NEWS ROOMS STUDIO MODE
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">AO News Rooms Editorial Desk</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Publish, edit, and curate official Artist Ocean dispatches. Headlines with Marquee enabled appear live in the top bar.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openNewsRoom()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <ExternalLink className="h-3.5 w-3.5 text-[#0A2566]" />
          <span>Open Public AO News Rooms</span>
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left 5 Cols: Create / Edit Article Form */}
        <form
          onSubmit={handleSaveNews}
          className="xl:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Newspaper className="h-4 w-4 text-[#0A2566]" />
                <span>
                  {editingArticleId ? 'Edit Published Article' : 'Publish New News / Announcement'}
                </span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {editingArticleId
                  ? 'Changes update immediately on AO News Rooms and the Marquee'
                  : 'Publishes immediately to AO News Rooms & Breaking News Marquee'}
              </p>
            </div>
            {editingArticleId && (
              <button
                type="button"
                onClick={resetNewsComposer}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-3 w-3" />
                <span>Cancel Edit</span>
              </button>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 block">Headline *</label>
            <input
              type="text"
              required
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="e.g. Amar Ramesh Awards 2026 Shortlist Announced Across 6 Disciplines"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0A2566]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 block">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as NewsRoomCategory)}
                className="w-full text-xs"
              >
                {NEWS_ROOM_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 block">Date Published</label>
              <input
                type="date"
                value={publishDate}
                onChange={(e) => setPublishDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0A2566]"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 block">Published By / Desk</label>
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Artist Ocean Editorial Desk"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0A2566]"
            />
          </div>

          {/* Featured Image */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">Featured Image</label>
              <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0A2566] hover:underline cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                <span>Upload File</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleNewsImageUpload}
                  className="hidden"
                />
              </label>
            </div>

            <input
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Paste image URL or pick from editorial presets below"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0A2566]"
            />

            <div className="grid grid-cols-4 gap-2">
              {NEWS_ROOM_IMAGE_PRESETS.map((preset) => {
                const active = imageUrl === preset.url;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setImageUrl(preset.url)}
                    className={`overflow-hidden rounded-lg border transition-all cursor-pointer ${
                      active
                        ? 'border-[#0A2566] ring-2 ring-[#0A2566]/30'
                        : 'border-slate-200 hover:border-slate-400'
                    }`}
                    title={preset.label}
                  >
                    <img
                      src={resolveSafeImageUrl(preset.url)}
                      alt={preset.label}
                      className="h-12 w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>

            {imageUrl && (
              <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                <img
                  src={resolveSafeImageUrl(imageUrl)}
                  alt="Preview"
                  className="h-36 w-full object-cover"
                />
              </div>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 block">
              Short Excerpt / Deck (Optional)
            </label>
            <input
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Shown in the News Rooms listing (auto-generated from body if blank)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0A2566]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 block">
              Full Article Body Text *
            </label>
            <textarea
              required
              rows={6}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write the full announcement here. Separate paragraphs with a blank line."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0A2566] leading-relaxed"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={showInMarquee}
                onChange={(e) => setShowInMarquee(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 accent-[#0A2566]"
              />
              <span>Show in Breaking News Marquee</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isBreaking}
                onChange={(e) => setIsBreaking(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 accent-rose-600"
              />
              <span>Mark as Breaking</span>
            </label>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#0A2566] hover:bg-[#071A48] px-4 py-2.5 text-xs font-bold text-[#ffffff] transition-colors cursor-pointer"
          >
            <Send className="h-3.5 w-3.5" />
            <span>
              {editingArticleId ? 'Save Article Changes' : 'Publish to AO News Rooms & Marquee'}
            </span>
          </button>
        </form>

        {/* Right 7 Cols: Published Articles Directory */}
        <div className="xl:col-span-7 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={newsSearch}
                onChange={(e) => setNewsSearch(e.target.value)}
                placeholder="Search published headlines, body, desk..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50/60 focus:bg-white pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0A2566]"
              />
            </div>

            <select
              value={newsCategoryFilter}
              onChange={(e) => setNewsCategoryFilter(e.target.value)}
              className="text-xs"
            >
              <option value="all">All Categories ({newsArticles.length})</option>
              {NEWS_ROOM_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {filteredNews.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-2">
              <Newspaper className="h-8 w-8 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-800">No published articles match</p>
              <p className="text-xs text-slate-500">
                Use the editorial composer on the left to publish an official Artist Ocean news dispatch.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredNews.map((article) => {
                const isBeingEdited = editingArticleId === article.id;
                return (
                  <article
                    key={article.id}
                    className={`rounded-xl border bg-white p-4 flex flex-col sm:flex-row gap-4 transition-colors ${
                      isBeingEdited ? 'border-[#0A2566] ring-1 ring-[#0A2566]/20' : 'border-slate-200'
                    }`}
                  >
                    <div className="w-full sm:w-36 h-28 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                      <img
                        src={resolveSafeImageUrl(article.imageUrl)}
                        alt={article.headline}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-2.5">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                          <span className="font-bold text-[#0A2566]">{article.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {formatAdminDate(article.publishedAt)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              article.showInMarquee !== false
                                ? 'font-bold text-emerald-700'
                                : 'text-slate-400'
                            }
                          >
                            {article.showInMarquee !== false ? 'In Marquee' : 'Archive Only'}
                          </span>
                          {article.isBreaking && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-bold text-rose-600">Breaking</span>
                            </>
                          )}
                        </div>

                        <h4 className="text-sm font-bold text-slate-900 leading-snug">
                          {article.headline}
                        </h4>
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {article.summary || article.body}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
                        <span className="text-xs text-slate-500">By {article.author}</span>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => loadArticleForEdit(article)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white hover:bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 cursor-pointer"
                          >
                            <Edit3 className="h-3 w-3" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              updateNewsArticle(article.id, {
                                showInMarquee: article.showInMarquee === false,
                              })
                            }
                            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                              article.showInMarquee !== false
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                                : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            <Radio className="h-3 w-3" />
                            <span>
                              {article.showInMarquee !== false ? 'Hide Marquee' : 'Add Marquee'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => openNewsRoom(article.id)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white hover:bg-slate-100 px-2.5 py-1 text-xs font-semibold text-[#0A2566] cursor-pointer"
                          >
                            <Eye className="h-3 w-3" />
                            <span>Read</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              if (editingArticleId === article.id) resetNewsComposer();
                              deleteNewsArticle(article.id);
                            }}
                            className="p-1.5 rounded-md border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 text-slate-400 hover:text-rose-600 cursor-pointer"
                            title="Delete article"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
