import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bold,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  MapPin,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  X,
} from 'lucide-react';
import { CreatorProfile } from '../types';
import { AboutSchoolRichContent } from './AboutSchoolRichContent';
import {
  ABOUT_SCHOOL_SECTION_PROMPTS,
  buildDefaultAboutSchoolTemplate,
  extractAboutSchoolPreview,
  sanitizeAboutSchoolUrl,
} from '../utils/aboutSchoolRichText';

interface AboutSchoolManagerTabProps {
  school: CreatorProfile;
  canEdit: boolean;
  onSaveAboutSchool: (nextContent: string) => void;
  showToast: (msg: string) => void;
}

export const AboutSchoolManagerTab: React.FC<AboutSchoolManagerTabProps> = ({
  school,
  canEdit,
  onSaveAboutSchool,
  showToast,
}) => {
  const savedContent = (school.bio || '').trim();
  const [isEditing, setIsEditing] = useState(false);
  const [draftContent, setDraftContent] = useState(savedContent);
  const [editorMode, setEditorMode] = useState<'write' | 'preview'>('write');

  // Inline safe link inserter popover state (never uses window.prompt)
  const [isLinkBoxOpen, setIsLinkBoxOpen] = useState(false);
  const [linkLabel, setLinkLabel] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkError, setLinkError] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    setDraftContent((school.bio || '').trim());
  }, [school.id, school.bio]);

  const schoolName = school.artistName || school.name || 'Art School';
  const locationText = [school.locality || school.cityVillage, school.district, school.state, 'India']
    .filter(Boolean)
    .join(', ');

  const activeText = isEditing ? draftContent : savedContent;
  const previewStats = useMemo(
    () => extractAboutSchoolPreview(activeText, 300),
    [activeText]
  );

  // Rich-text toolbar insertion helper preserving selection
  const applyFormatting = (
    prefix: string,
    suffix = '',
    placeholder = 'text',
    blockLevel = false
  ) => {
    const el = textareaRef.current;
    if (!el) {
      setDraftContent((prev) =>
        `${prev}${prev ? (blockLevel ? '\n\n' : ' ') : ''}${prefix}${placeholder}${suffix}`
      );
      return;
    }

    const start = el.selectionStart ?? draftContent.length;
    const end = el.selectionEnd ?? draftContent.length;
    const selected = draftContent.slice(start, end) || placeholder;

    const before = draftContent.slice(0, start);
    const after = draftContent.slice(end);
    const leadingBreak =
      blockLevel && before.length > 0 && !before.endsWith('\n') ? '\n\n' : '';
    const insertion = `${leadingBreak}${prefix}${selected}${suffix}`;
    const updated = `${before}${insertion}${after}`;

    setDraftContent(updated);
    setEditorMode('write');

    window.requestAnimationFrame(() => {
      el.focus();
      const cursorStart = before.length + leadingBreak.length + prefix.length;
      el.setSelectionRange(cursorStart, cursorStart + selected.length);
    });
  };

  const handleInsertSectionPrompt = (snippet: string) => {
    setDraftContent((prev) => {
      const cleaned = prev.trimEnd();
      return cleaned ? `${cleaned}\n\n${snippet}` : snippet;
    });
    setEditorMode('write');
    window.requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.scrollTop = textareaRef.current.scrollHeight;
      }
    });
  };

  const handleInsertLink = (e: React.FormEvent) => {
    e.preventDefault();
    const safeUrl = sanitizeAboutSchoolUrl(linkUrl);
    if (!safeUrl) {
      setLinkError('Please enter a valid https://, http://, or mailto: link.');
      return;
    }
    const label = linkLabel.trim() || safeUrl.replace(/^https?:\/\//i, '');
    applyFormatting('[', `](${safeUrl})`, label, false);
    setLinkLabel('');
    setLinkUrl('');
    setLinkError(null);
    setIsLinkBoxOpen(false);
  };

  const handleLoadStructuredTemplate = () => {
    const template = buildDefaultAboutSchoolTemplate(school);
    setDraftContent(template);
    setIsEditing(true);
    setEditorMode('write');
    showToast('Loaded structured About School template. Customize and click Save About School.');
  };

  const handleSave = () => {
    if (!canEdit) return;
    const cleaned = draftContent.trim();
    onSaveAboutSchool(cleaned);
    setIsEditing(false);
    setIsLinkBoxOpen(false);
    showToast('About School updated and synced to your public Art School profile.');
  };

  const handleCancel = () => {
    setDraftContent(savedContent);
    setIsEditing(false);
    setIsLinkBoxOpen(false);
    setEditorMode('write');
  };

  return (
    <div id="biography-section" className="space-y-6 animate-in fade-in duration-300">
      {/* Main Institutional Editorial Card */}
      <div className="rounded-2xl border border-stone-200/90 bg-white shadow-[0_10px_32px_-20px_rgba(11,30,56,0.2)] overflow-hidden">
        <div
          className="h-[3px] w-full bg-gradient-to-r from-[#192868] via-[#C78C20] to-[#0E7490]"
          aria-hidden="true"
        />

        <div className="p-5 sm:p-7 lg:p-8 space-y-6">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-stone-200/80">
            <div className="space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#9E7422]">
                Art School Identity &amp; Vision
              </div>
              <h2 className="fredericka-the-great-regular font-fredericka font-normal text-2xl sm:text-3xl text-[#192868] tracking-wide">
                About School
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
                Share your school&apos;s background, vision, disciplines, teaching methodology, faculty, and achievements. A clean preview appears on your public Art School profile with a Read More popup for the complete story.
              </p>
            </div>

            {canEdit && (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {!isEditing ? (
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(true);
                      setEditorMode('write');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#192868] hover:bg-[#101C4D] text-white px-4 py-2.5 text-xs font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Edit3 className="h-3.5 w-3.5 text-[#F5CE67]" />
                    <span>{savedContent ? 'Edit About School' : 'Write About School'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleLoadStructuredTemplate}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD4BC] bg-[#FAF6EA] hover:bg-[#F3E9CE] text-[#192868] px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    title="Load a structured school introduction template"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-[#9E7422]" />
                    <span>Load School Template</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* School Identity Summary Strip */}
          <div className="rounded-2xl border border-[#EFE8D8] bg-[#FCFBF8] p-4 sm:p-5 flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-5">
            <img
              src={resolveSafeImageUrl(school.avatar)}
              alt={schoolName}
              className="h-20 w-20 sm:h-24 sm:w-24 rounded-2xl object-cover border border-stone-200 shadow-xs shrink-0"
            />
            <div className="flex-1 min-w-0 text-center sm:text-left space-y-1.5">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#192868]">
                  {schoolName}
                </h3>
                {school.verificationStatus === 'verified' && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Verified Art School</span>
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1 text-xs text-slate-600">
                {locationText && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#9E7422] shrink-0" />
                    <span>{locationText}</span>
                  </span>
                )}
                <span className="text-slate-300">·</span>
                <span className="inline-flex items-center gap-1">
                  <Palette className="h-3.5 w-3.5 text-[#0E7490] shrink-0" />
                  <span>
                    {school.primaryCategory}
                    {school.schoolDetails?.yearEstablished
                      ? ` · Est. ${school.schoolDetails.yearEstablished}`
                      : ''}
                  </span>
                </span>
                {previewStats.wordCount > 0 && (
                  <>
                    <span className="text-slate-300">·</span>
                    <span className="inline-flex items-center gap-1 text-slate-500 tabular-nums">
                      <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span>
                        {previewStats.wordCount} words · {previewStats.readTimeMinutes} min read
                      </span>
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* EDITING STATE: RICH-TEXT EDITOR */}
          {isEditing && canEdit ? (
            <div className="space-y-4">
              {/* Suggested Content Sections Quick-Insert Bar */}
              <div className="rounded-xl border border-[#EFE8D8] bg-[#FAF6EA]/60 p-3.5 space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#9E7422]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Suggested Sections — Click to Insert</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ABOUT_SCHOOL_SECTION_PROMPTS.map((section) => (
                    <button
                      key={section.id}
                      type="button"
                      onClick={() => handleInsertSectionPrompt(section.snippet)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#DFD4BC] bg-white hover:border-[#192868] hover:text-[#192868] px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors cursor-pointer"
                    >
                      <Plus className="h-3 w-3 text-[#9E7422]" />
                      <span>{section.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Editor Shell */}
              <div className="rounded-2xl border border-stone-300 bg-white overflow-hidden focus-within:border-[#192868] transition-colors">
                {/* Rich-Text Formatting Toolbar + Write/Preview Switch */}
                <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-stone-200 bg-[#FAF8F4]">
                  <div className="flex flex-wrap items-center gap-1">
                    <button
                      type="button"
                      onClick={() => applyFormatting('## ', '', 'Section Heading', true)}
                      title="Insert Heading"
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-700 hover:bg-white hover:text-[#192868] transition-colors cursor-pointer"
                    >
                      <Heading2 className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Heading</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => applyFormatting('### ', '', 'Subheading', true)}
                      title="Insert Subheading"
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-700 hover:bg-white hover:text-[#192868] transition-colors cursor-pointer"
                    >
                      <Heading3 className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Subheading</span>
                    </button>
                    <span className="h-4 w-px bg-stone-300 mx-0.5" aria-hidden="true" />
                    <button
                      type="button"
                      onClick={() => applyFormatting('**', '**', 'bold text', false)}
                      title="Bold"
                      className="p-1.5 rounded-lg text-slate-700 hover:bg-white hover:text-[#192868] transition-colors cursor-pointer"
                      aria-label="Bold"
                    >
                      <Bold className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => applyFormatting('*', '*', 'italic text', false)}
                      title="Italic"
                      className="p-1.5 rounded-lg text-slate-700 hover:bg-white hover:text-[#192868] transition-colors cursor-pointer"
                      aria-label="Italic"
                    >
                      <Italic className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => applyFormatting('- ', '', 'Bullet point item', true)}
                      title="Bullet List"
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-700 hover:bg-white hover:text-[#192868] transition-colors cursor-pointer"
                    >
                      <List className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Bullets</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLinkError(null);
                        setIsLinkBoxOpen((prev) => !prev);
                      }}
                      title="Insert Link"
                      className={`inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        isLinkBoxOpen
                          ? 'bg-[#192868] text-white'
                          : 'text-slate-700 hover:bg-white hover:text-[#192868]'
                      }`}
                    >
                      <Link2 className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Link</span>
                    </button>
                  </div>

                  {/* Write / Live Preview Toggle */}
                  <div className="inline-flex items-center rounded-lg border border-stone-200 bg-white p-0.5">
                    <button
                      type="button"
                      onClick={() => setEditorMode('write')}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
                        editorMode === 'write'
                          ? 'bg-[#192868] text-white'
                          : 'text-slate-600 hover:text-[#192868]'
                      }`}
                    >
                      Write
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorMode('preview')}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
                        editorMode === 'preview'
                          ? 'bg-[#192868] text-white'
                          : 'text-slate-600 hover:text-[#192868]'
                      }`}
                    >
                      <Eye className="h-3 w-3" />
                      <span>Preview</span>
                    </button>
                  </div>
                </div>

                {/* Inline Link Insertion Bar */}
                {isLinkBoxOpen && (
                  <form
                    onSubmit={handleInsertLink}
                    className="px-4 py-3 border-b border-stone-200 bg-[#F8FAFC] flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
                  >
                    <input
                      type="text"
                      value={linkLabel}
                      onChange={(e) => setLinkLabel(e.target.value)}
                      placeholder="Link text (e.g., Admissions Prospectus)"
                      className="flex-1 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-[#192868]"
                    />
                    <input
                      type="text"
                      value={linkUrl}
                      onChange={(e) => {
                        setLinkUrl(e.target.value);
                        setLinkError(null);
                      }}
                      placeholder="https://yourschool.org/prospectus"
                      className="flex-1 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-[#192868]"
                    />
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1 rounded-lg bg-[#192868] text-white px-3 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Insert</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsLinkBoxOpen(false);
                          setLinkError(null);
                        }}
                        className="p-1.5 rounded-lg border border-stone-200 bg-white text-slate-500 hover:text-slate-800 cursor-pointer"
                        aria-label="Cancel link insertion"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    {linkError && (
                      <div className="w-full text-[11px] font-semibold text-rose-700 sm:col-span-full">
                        {linkError}
                      </div>
                    )}
                  </form>
                )}

                {editorMode === 'write' ? (
                  <textarea
                    ref={textareaRef}
                    rows={12}
                    value={draftContent}
                    onChange={(e) => setDraftContent(e.target.value)}
                    placeholder="Introduce your Art School: share your founding story, vision and mission, art disciplines, teaching approach, faculty, studio environment, and notable student achievements..."
                    className="w-full px-4 sm:px-5 py-4 text-sm text-slate-800 leading-relaxed focus:outline-none resize-y min-h-[260px]"
                  />
                ) : (
                  <div className="p-5 sm:p-6 min-h-[260px] bg-white">
                    {draftContent.trim() ? (
                      <AboutSchoolRichContent content={draftContent} />
                    ) : (
                      <p className="text-sm text-slate-400 italic">
                        Nothing written yet. Switch to Write to begin drafting your school introduction.
                      </p>
                    )}
                  </div>
                )}

                {/* Live Public Preview Indicator */}
                <div className="px-4 py-2.5 border-t border-stone-200 bg-[#FCFBF8] flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span>
                    Supports paragraphs, <code className="font-mono text-slate-700">## Headings</code>,{' '}
                    <code className="font-mono text-slate-700">- Bullet lists</code>,{' '}
                    <code className="font-mono text-slate-700">**bold**</code>, and{' '}
                    <code className="font-mono text-slate-700">[links](https://...)</code>.
                  </span>
                  <span className="tabular-nums font-medium text-slate-600">
                    {previewStats.hasMoreContent
                      ? 'Public profile will show preview + Read More popup'
                      : previewStats.isEmpty
                      ? 'Empty content'
                      : 'Short intro — displayed directly on public profile'}
                  </span>
                </div>
              </div>

              {/* Save / Cancel Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="rounded-xl border border-stone-300 bg-white hover:bg-stone-50 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#192868] hover:bg-[#101C4D] text-white px-5 py-2 text-xs font-semibold shadow-sm transition-colors cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5 text-[#F5CE67]" />
                  <span>Save About School</span>
                </button>
              </div>
            </div>
          ) : savedContent ? (
            /* READ-ONLY FORMATTED DISPLAY */
            <div className="rounded-2xl border border-[#EFE8D8] bg-white p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#F3ECDC]">
                <span className="text-xs font-bold uppercase tracking-[0.12em] text-[#9E7422]">
                  Published School Introduction
                </span>
                <span className="text-xs text-slate-500">
                  {previewStats.hasMoreContent
                    ? 'Synced to Public Profile (Preview + Read More popup)'
                    : 'Synced to Public Profile'}
                </span>
              </div>

              <AboutSchoolRichContent content={savedContent} />

              <div className="pt-4 border-t border-[#F3ECDC] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Live on your public Art School profile</span>
                </span>
                <span className="tabular-nums text-slate-400">
                  {previewStats.wordCount} words
                </span>
              </div>
            </div>
          ) : (
            /* GRACEFUL EMPTY STATE */
            <div className="rounded-2xl border border-dashed border-[#DFD4BC] bg-[#FCFBF8] p-8 sm:p-10 text-center space-y-3">
              <BookOpen className="h-9 w-9 text-[#C78C20] mx-auto opacity-85" />
              <div className="space-y-1">
                <h4 className="text-base font-bold text-[#192868]">
                  Introduce Your Art School
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                  Add your school&apos;s background, vision, teaching approach, disciplines, and achievements so visitors and prospective students can learn your full story.
                </p>
              </div>
              {canEdit && (
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#192868] hover:bg-[#101C4D] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5 text-[#F5CE67]" />
                    <span>Write About School</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleLoadStructuredTemplate}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD4BC] bg-white hover:bg-[#FAF6EA] text-[#192868] px-4 py-2 text-xs font-semibold cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#9E7422]" />
                    <span>Start with School Template</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
