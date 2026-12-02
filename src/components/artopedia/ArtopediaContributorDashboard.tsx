import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  Bell,
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  ExternalLink,
  FileText,
  History,
  Lock,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { artopediaCmsApi } from '../../services/artopediaCmsApi';
import {
  CMS_16_SECTION_TEMPLATES,
  CMS_ASSIGNMENT_STATUS_LABELS,
  CMS_COMMUNITY_ACCESS_LABELS,
  CMS_CONTRIBUTION_TYPE_LABELS,
  CMS_CONTRIBUTOR_CATEGORY_LABELS,
  CMS_PEER_REVIEW_CRITERIA,
  CMS_PEER_REVIEW_OUTCOME_LABELS,
  CMS_RECOGNITION_LABELS,
  CMS_ROLE_META,
  CMS_VERIFICATION_CATEGORY_LABELS,
  type CmsArticleCollaborator,
  type CmsArticleRecord,
  type CmsCommunityAccessLevel,
  type CmsContributionType,
  type CmsContributorCategory,
  type CmsContributorVerificationCategory,
  type CmsInstitutionType,
  type CmsPeerReviewCriterionKey,
  type CmsPeerReviewOutcome,
  type ContributorDashboardPayload,
} from '../../types/artopediaCmsTypes';
import {
  ALL_DISCIPLINE_RECORDS,
  ARTOPEDIA_COUNTRIES,
  ARTOPEDIA_VOLUMES_CONFIG,
} from '../../data/artopediaData';

interface Props {
  onNavigate: (path: string) => void;
}

type DashboardSection =
  | 'overview'
  | 'research'
  | 'articles'
  | 'reviews'
  | 'profile';

const SECTION_TABS: Array<{ id: DashboardSection; label: string }> = [
  { id: 'overview', label: 'A. Overview' },
  { id: 'research', label: 'B. Research & Submissions' },
  { id: 'articles', label: 'C. My Articles & Collaboration' },
  { id: 'reviews', label: 'D. Invitations & Peer Review' },
  { id: 'profile', label: 'E. Profile, Credentials & Partners' },
];

async function readFilesAsDataUrls(
  fileList: FileList | null
): Promise<Array<{ fileName: string; dataUrl: string }>> {
  if (!fileList || fileList.length === 0) return [];
  const results: Array<{ fileName: string; dataUrl: string }> = [];
  for (const file of Array.from(fileList).slice(0, 3)) {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error(`Unable to read file ${file.name}`));
      reader.readAsDataURL(file);
    });
    results.push({ fileName: file.name, dataUrl });
  }
  return results;
}

export const ArtopediaContributorDashboard: React.FC<Props> = ({ onNavigate }) => {
  const {
    currentUser,
    activeProfile,
    setActiveModal,
    setCurrentView,
    publishUserAlert,
  } = useApp();

  const [section, setSection] = useState<DashboardSection>('overview');
  const [dashboard, setDashboard] = useState<ContributorDashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const syncedAlertIdsRef = useRef<Set<string>>(new Set());

  // Profile Form State (activation + Section E editing)
  const [fullName, setFullName] = useState('');
  const [designation, setDesignation] = useState('');
  const [biography, setBiography] = useState('');
  const [country, setCountry] = useState('');
  const [region, setRegion] = useState('');
  const [categories, setCategories] = useState<CmsContributorCategory[]>(['art_researcher']);
  const [expertiseText, setExpertiseText] = useState('');
  const [selectedDiscIds, setSelectedDiscIds] = useState<string[]>([]);
  const [academicQuals, setAcademicQuals] = useState('');
  const [profExperience, setProfExperience] = useState('');
  const [institutionOrg, setInstitutionOrg] = useState('');
  const [researchInterests, setResearchInterests] = useState('');
  const [publicationsText, setPublicationsText] = useState('');
  const [portfolioWebsite, setPortfolioWebsite] = useState('');
  const [orcidId, setOrcidId] = useState('');
  const [languagesText, setLanguagesText] = useState('English');
  const [publicVisibility, setPublicVisibility] = useState<'public' | 'private'>('public');
  const [showHistoryPublic, setShowHistoryPublic] = useState(true);

  // Submission Form State (Section B)
  const [subTitle, setSubTitle] = useState('');
  const [subType, setSubType] = useState<CmsContributionType>('academic_article');
  const [subVolumeId, setSubVolumeId] = useState(ARTOPEDIA_VOLUMES_CONFIG[0]?.id || 'artopedia-vol-01');
  const [subDisciplineId, setSubDisciplineId] = useState('');
  const [subLinkedCanonicalId, setSubLinkedCanonicalId] = useState('');
  const [subCountries, setSubCountries] = useState<string[]>([]);
  const [subRegionScope, setSubRegionScope] = useState('');
  const [subDescription, setSubDescription] = useState('');
  const [subResearchScope, setSubResearchScope] = useState('');
  const [subReferencesText, setSubReferencesText] = useState('');
  const [subSourceLinksText, setSubSourceLinksText] = useState('');
  const [subFiles, setSubFiles] = useState<Array<{ fileName: string; dataUrl: string }>>([]);
  const [isCommunityKnowledge, setIsCommunityKnowledge] = useState(false);
  const [commAttribution, setCommAttribution] = useState('');
  const [commOwnership, setCommOwnership] = useState('');
  const [commOralNotes, setCommOralNotes] = useState('');
  const [commTerms, setCommTerms] = useState('');
  const [commLangNames, setCommLangNames] = useState('');
  const [commProvenance, setCommProvenance] = useState('');
  const [commConsent, setCommConsent] = useState('');
  const [commAccess, setCommAccess] = useState<CmsCommunityAccessLevel>('public_with_attribution');

  // Collaborative Article Editor State (Section C)
  const [newArtTitle, setNewArtTitle] = useState('');
  const [newArtVolumeId, setNewArtVolumeId] = useState(ARTOPEDIA_VOLUMES_CONFIG[0]?.id || 'artopedia-vol-01');
  const [selectedArticleId, setSelectedArticleId] = useState<string>('');
  const [editTitle, setEditTitle] = useState('');
  const [editSubtitle, setEditSubtitle] = useState('');
  const [editSections, setEditSections] = useState<CmsArticleRecord['sections']>([]);
  const [editExpectedVersion, setEditExpectedVersion] = useState('');
  const [editChangeSummary, setEditChangeSummary] = useState('');
  const [versionConflictMsg, setVersionConflictMsg] = useState<string | null>(null);
  const [inviteCollabId, setInviteCollabId] = useState('');
  const [inviteCollabRole, setInviteCollabRole] = useState<CmsArticleCollaborator['role']>('co_author');
  const [disputeSummary, setDisputeSummary] = useState('');
  const [publicContributorsList, setPublicContributorsList] = useState<Array<{ id: string; fullName: string }>>([]);

  // Peer Review Form State (Section D)
  const [reviewTargetType, setReviewTargetType] = useState<'article' | 'submission'>('article');
  const [reviewTargetId, setReviewTargetId] = useState('');
  const [reviewScores, setReviewScores] = useState<Record<CmsPeerReviewCriterionKey, number>>(() => {
    const init = {} as Record<CmsPeerReviewCriterionKey, number>;
    for (const c of CMS_PEER_REVIEW_CRITERIA) init[c.key] = 4;
    return init;
  });
  const [reviewOutcome, setReviewOutcome] = useState<CmsPeerReviewOutcome>('accept_minor_revisions');
  const [reviewAnonymous, setReviewAnonymous] = useState(true);
  const [reviewPublicNotes, setReviewPublicNotes] = useState('');
  const [reviewConfidentialNotes, setReviewConfidentialNotes] = useState('');

  // Verification Request Form State (Section E)
  const [verCategory, setVerCategory] = useState<CmsContributorVerificationCategory>('academic_verified');
  const [verSummary, setVerSummary] = useState('');
  const [verRef, setVerRef] = useState('');
  const [verUrl, setVerUrl] = useState('');
  const [verEndorsement, setVerEndorsement] = useState('');
  const [verFiles, setVerFiles] = useState<Array<{ fileName: string; dataUrl: string }>>([]);

  // Institutional Partnership Form State (Section E)
  const [instName, setInstName] = useState('');
  const [instType, setInstType] = useState<CmsInstitutionType>('university');
  const [instCountry, setInstCountry] = useState('');
  const [instCity, setInstCity] = useState('');
  const [instWebsite, setInstWebsite] = useState('');
  const [instDesc, setInstDesc] = useState('');
  const [instAreas, setInstAreas] = useState('');
  const [instProjectTitle, setInstProjectTitle] = useState('');
  const [instProjectScope, setInstProjectScope] = useState('');

  const hydrateProfileForm = useCallback(
    (data: ContributorDashboardPayload) => {
      const p = data.profile;
      if (p) {
        setFullName(p.fullName);
        setDesignation(p.professionalDesignation);
        setBiography(p.biography);
        setCountry(p.country);
        setRegion(p.region);
        setCategories(p.categories.length > 0 ? p.categories : ['art_researcher']);
        setExpertiseText(p.expertiseAreas.join(', '));
        setSelectedDiscIds(p.disciplineIds);
        setAcademicQuals(p.academicQualifications);
        setProfExperience(p.professionalExperience);
        setInstitutionOrg(p.institutionOrOrganisation);
        setResearchInterests(p.researchInterests);
        setPublicationsText(p.publicationsAndResearch.join('\n'));
        setPortfolioWebsite(p.portfolioOrWebsite);
        setOrcidId(p.orcidId);
        setLanguagesText(p.preferredLanguages.join(', '));
        setPublicVisibility(p.publicVisibility);
        setShowHistoryPublic(p.showContributionHistoryPublicly);
      } else {
        setFullName(activeProfile?.name || currentUser?.name || '');
        setDesignation(activeProfile?.artStyle || activeProfile?.primaryCategory || '');
        setBiography(activeProfile?.bio || '');
        setCountry(activeProfile?.country || '');
        setRegion(activeProfile?.region || '');
        setPortfolioWebsite(
          activeProfile?.schoolDetails?.website ||
            activeProfile?.organizationDetails?.website ||
            ''
        );
      }
    },
    [activeProfile, currentUser]
  );

  const loadWorkspace = useCallback(async () => {
    if (!currentUser) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      await artopediaCmsApi.exchangeContributorSession({
        aoUserId: currentUser.id,
        email: currentUser.email,
        name: currentUser.name,
      });
      const [dash, dir] = await Promise.all([
        artopediaCmsApi.getContributorDashboard(),
        artopediaCmsApi.getPublicContributorsDirectory().catch(() => ({
          contributors: [],
          verifiedInstitutions: [],
        })),
      ]);
      setDashboard(dash);
      setPublicContributorsList(
        (dir.contributors || []).map((c) => ({ id: c.id, fullName: c.fullName }))
      );
      hydrateProfileForm(dash);

      // Bridge unread contributor notifications into ArtistOcean account Alerts
      if (activeProfile?.id && dash.notifications.length > 0) {
        for (const n of dash.notifications) {
          if (!n.isRead && !syncedAlertIdsRef.current.has(n.id)) {
            syncedAlertIdsRef.current.add(n.id);
            publishUserAlert({
              recipientProfileId: activeProfile.id,
              title: `[Artopedia] ${n.title}`,
              message: n.message,
              category: n.eventType === 'revision_requested' ? 'action_required' : 'account',
              priority: n.eventType === 'revision_requested' ? 'high' : 'normal',
            });
          }
        }
      }
      setNotice(null);
    } catch (err: any) {
      setNotice({
        kind: 'error',
        text: err?.message || 'Unable to load Artopedia Contributor Workspace.',
      });
    } finally {
      setLoading(false);
    }
  }, [currentUser, activeProfile?.id, hydrateProfileForm, publishUserAlert]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const activeArticle = useMemo(() => {
    if (!dashboard) return null;
    return (
      dashboard.myArticles.find((a) => a.id === selectedArticleId) ||
      dashboard.myArticles[0] ||
      null
    );
  }, [dashboard, selectedArticleId]);

  useEffect(() => {
    if (activeArticle) {
      setSelectedArticleId(activeArticle.id);
      setEditTitle(activeArticle.title);
      setEditSubtitle(activeArticle.subtitle);
      setEditSections(activeArticle.sections);
      setEditExpectedVersion(activeArticle.versionNumber);
      setVersionConflictMsg(null);
    }
  }, [activeArticle?.id, activeArticle?.versionNumber]);

  const toggleCategory = (cat: CmsContributorCategory) => {
    setCategories((prev) => {
      if (prev.includes(cat)) {
        return prev.length > 1 ? prev.filter((c) => c !== cat) : prev;
      }
      return [...prev, cat];
    });
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setBusy(true);
      setNotice(null);
      const res = await artopediaCmsApi.saveContributorProfile({
        fullName: fullName.trim(),
        aoProfileId: activeProfile?.id,
        profilePhoto: activeProfile?.avatar || currentUser?.avatar || '',
        professionalDesignation: designation.trim(),
        biography: biography.trim(),
        country: country.trim(),
        region: region.trim(),
        categories,
        expertiseAreas: expertiseText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        disciplineIds: selectedDiscIds,
        academicQualifications: academicQuals.trim(),
        professionalExperience: profExperience.trim(),
        institutionOrOrganisation: institutionOrg.trim(),
        researchInterests: researchInterests.trim(),
        publicationsAndResearch: publicationsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        portfolioOrWebsite: portfolioWebsite.trim(),
        orcidId: orcidId.trim(),
        preferredLanguages: languagesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        privateEmail: currentUser?.email,
        publicVisibility,
        showContributionHistoryPublicly: showHistoryPublic,
      });
      setDashboard(res.dashboard);
      hydrateProfileForm(res.dashboard);
      setNotice({
        kind: 'success',
        text: 'Contributor profile saved and linked directly with your ArtistOcean account.',
      });
    } catch (err: any) {
      setNotice({ kind: 'error', text: err?.message || 'Unable to save contributor profile.' });
    } finally {
      setBusy(false);
    }
  };

  const handleAssignmentAction = async (
    assignmentId: string,
    action: 'claim_open' | 'accept' | 'decline' | 'start' | 'submit',
    progressNotes?: string
  ) => {
    try {
      setBusy(true);
      await artopediaCmsApi.respondToAssignment(assignmentId, { action, progressNotes });
      await loadWorkspace();
      setNotice({ kind: 'success', text: `Assignment updated (${action.replace(/_/g, ' ')}).` });
    } catch (err: any) {
      setNotice({ kind: 'error', text: err?.message || 'Failed to update assignment.' });
    } finally {
      setBusy(false);
    }
  };

  const handleCreateSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setBusy(true);
      const linkedDisc = ALL_DISCIPLINE_RECORDS.find((d) => d.id === subLinkedCanonicalId);
      await artopediaCmsApi.createContributionSubmission({
        title: subTitle.trim(),
        contributionType: subType,
        volumeId: subVolumeId,
        disciplineId: subDisciplineId || undefined,
        linkedCanonicalId: subLinkedCanonicalId || undefined,
        linkedCanonicalLabel: linkedDisc?.title,
        countryIds: subCountries,
        regionScope: subRegionScope.trim(),
        description: subDescription.trim(),
        researchScope: subResearchScope.trim(),
        supportingReferencesText: subReferencesText.trim(),
        sourceLinks: subSourceLinksText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        communityKnowledge: isCommunityKnowledge
          ? {
              isCommunityKnowledge: true,
              communityAttribution: commAttribution.trim(),
              traditionalKnowledgeOwnership: commOwnership.trim(),
              oralHistoryOrInterviewNotes: commOralNotes.trim(),
              communityApprovedTerminology: commTerms
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
              regionalLanguageNames: commLangNames
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
              culturalContextAndProvenance: commProvenance.trim(),
              permissionAndConsentRecord: commConsent.trim(),
              accessRestriction: commAccess,
            }
          : undefined,
        files: subFiles,
      });
      setSubTitle('');
      setSubDescription('');
      setSubResearchScope('');
      setSubReferencesText('');
      setSubSourceLinksText('');
      setSubFiles([]);
      await loadWorkspace();
      setNotice({
        kind: 'success',
        text: 'Contribution submitted into the editorial review queue (audit trail recorded).',
      });
    } catch (err: any) {
      setNotice({ kind: 'error', text: err?.message || 'Unable to submit contribution.' });
    } finally {
      setBusy(false);
    }
  };

  const handleCreateCollaborativeDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newArtTitle.trim()) return;
    try {
      setBusy(true);
      const res = await artopediaCmsApi.createCollaborativeArticle({
        title: newArtTitle.trim(),
        volumeId: newArtVolumeId,
        articleType: 'individual-art-form',
      });
      setNewArtTitle('');
      await loadWorkspace();
      setSelectedArticleId(res.article.id);
      setNotice({
        kind: 'success',
        text: `Created collaborative manuscript "${res.article.title}" (v${res.article.versionNumber}).`,
      });
    } catch (err: any) {
      setNotice({ kind: 'error', text: err?.message || 'Unable to create draft article.' });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveCollaborativeDraft = async (submitForReview: boolean) => {
    if (!activeArticle) return;
    try {
      setBusy(true);
      setVersionConflictMsg(null);
      const res = await artopediaCmsApi.saveCollaborativeArticle(activeArticle.id, {
        title: editTitle,
        subtitle: editSubtitle,
        sections: editSections,
        expectedVersionNumber: editExpectedVersion,
        changeSummary: editChangeSummary.trim() || undefined,
        submitForReview,
      });
      setEditExpectedVersion(res.article.versionNumber);
      setEditChangeSummary('');
      await loadWorkspace();
      setNotice({
        kind: 'success',
        text: submitForReview
          ? `Manuscript submitted for peer review (v${res.article.versionNumber}).`
          : `Saved revision v${res.article.versionNumber} with section-level attribution.`,
      });
    } catch (err: any) {
      const msg = err?.message || 'Unable to save manuscript.';
      if (msg.toLowerCase().includes('conflict')) {
        setVersionConflictMsg(msg);
      }
      setNotice({ kind: 'error', text: msg });
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitPeerReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTargetId) return;
    try {
      setBusy(true);
      await artopediaCmsApi.submitPeerReview({
        targetType: reviewTargetType,
        targetId: reviewTargetId,
        scores: reviewScores,
        outcome: reviewOutcome,
        isAnonymousPeerReview: reviewAnonymous,
        publicEditorialNotes: reviewPublicNotes.trim(),
        confidentialReviewerComments: reviewConfidentialNotes.trim(),
      });
      setReviewPublicNotes('');
      setReviewConfidentialNotes('');
      setReviewTargetId('');
      await loadWorkspace();
      setNotice({
        kind: 'success',
        text: '10-criteria academic peer review submitted securely.',
      });
    } catch (err: any) {
      setNotice({ kind: 'error', text: err?.message || 'Unable to submit peer review.' });
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setBusy(true);
      await artopediaCmsApi.submitVerificationRequest({
        category: verCategory,
        credentialSummary: verSummary.trim(),
        institutionOrCommunityRef: verRef.trim(),
        supportingUrl: verUrl.trim() || undefined,
        communityEndorsementNote: verEndorsement.trim() || undefined,
        files: verFiles,
      });
      setVerSummary('');
      setVerRef('');
      setVerUrl('');
      setVerEndorsement('');
      setVerFiles([]);
      await loadWorkspace();
      setNotice({
        kind: 'success',
        text: 'Verification credentials submitted privately for editorial review.',
      });
    } catch (err: any) {
      setNotice({ kind: 'error', text: err?.message || 'Unable to submit verification request.' });
    } finally {
      setBusy(false);
    }
  };

  const handleProposeInstitution = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setBusy(true);
      await artopediaCmsApi.proposeInstitutionPartnership({
        name: instName.trim(),
        institutionType: instType,
        country: instCountry.trim(),
        cityRegion: instCity.trim(),
        website: instWebsite.trim(),
        description: instDesc.trim(),
        researchAreas: instAreas
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        relevantVolumeIds: [],
        initialProjectTitle: instProjectTitle.trim() || undefined,
        initialProjectScope: instProjectScope.trim() || undefined,
      });
      setInstName('');
      setInstDesc('');
      setInstProjectTitle('');
      setInstProjectScope('');
      await loadWorkspace();
      setNotice({
        kind: 'success',
        text: 'Institutional partnership application submitted for Artopedia verification.',
      });
    } catch (err: any) {
      setNotice({ kind: 'error', text: err?.message || 'Unable to submit institution proposal.' });
    } finally {
      setBusy(false);
    }
  };

  // -------------------------------------------------------------------------
  // UNAUTHENTICATED ARTISTOCEAN VISITOR -> USE EXISTING ARTISTOCEAN AUTH
  // -------------------------------------------------------------------------
  if (!currentUser) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-stone-200 rounded-2xl p-8 sm:p-10 space-y-6 shadow-sm">
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-amber-800">
              ArtistOcean Integrated Authentication
            </p>
            <h1 className="font-serif text-3xl font-bold text-stone-950">
              Artopedia Contributor & Researcher Dashboard
            </h1>
            <p className="text-sm text-stone-700 leading-relaxed max-w-2xl">
              To preserve unified attribution and verified academic records without duplicate logins, contributors sign in using their existing ArtistOcean account.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveModal('login')}
              className="px-5 py-2.5 rounded-lg bg-stone-900 text-amber-50 text-xs font-semibold hover:bg-stone-800 whitespace-nowrap"
            >
              Sign In to ArtistOcean Account
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('landing')}
              className="px-4 py-2.5 rounded-lg border border-stone-300 text-stone-800 text-xs font-semibold hover:bg-stone-50 whitespace-nowrap"
            >
              Create Account on ArtistOcean
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/artopedia/contributors')}
              className="px-4 py-2.5 rounded-lg text-amber-900 text-xs font-semibold hover:underline whitespace-nowrap"
            >
              Browse Public Contributors Directory
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center text-sm text-stone-600">
        Loading your Artopedia Contributor Workspace…
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // PROFILE ACTIVATION GATE (ONE-TIME LINKED TO ARTISTOCEAN ACCOUNT)
  // -------------------------------------------------------------------------
  if (!dashboard || dashboard.needsActivation || !dashboard.profile) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-amber-800">
              Activate Artopedia Contributor Profile
            </p>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-950 mt-1">
              Welcome, {currentUser.name}
            </h1>
            <p className="text-sm text-stone-600 mt-1">
              Activate your scholarly contributor profile anchored to your ArtistOcean account ({currentUser.email}). Choosing contributor categories lets you declare areas of interest; elevated editorial roles and verification badges are granted separately by the Editorial Board.
            </p>
          </div>

          {notice && (
            <div
              className={`p-3.5 rounded-lg text-xs font-medium border ${
                notice.kind === 'error'
                  ? 'bg-red-50 border-red-200 text-red-900'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-900'
              }`}
            >
              {notice.text}
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Full Attribution Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Professional Title / Practice Role
                </label>
                <input
                  type="text"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  placeholder="e.g. Art Historian, Ethnomusicologist, Master Weaver"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Country
                </label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Institution / Community / Practice Affiliation
                </label>
                <input
                  type="text"
                  value={institutionOrg}
                  onChange={(e) => setInstitutionOrg(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-2">
                Contributor Categories (Select all relevant — no formal degree required for practising & community knowledge contributors) *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(Object.keys(CMS_CONTRIBUTOR_CATEGORY_LABELS) as CmsContributorCategory[]).map(
                  (cat) => {
                    const checked = categories.includes(cat);
                    return (
                      <label
                        key={cat}
                        className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-xs cursor-pointer ${
                          checked
                            ? 'border-amber-600 bg-amber-50 text-stone-950 font-semibold'
                            : 'border-stone-200 bg-white text-stone-700'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCategory(cat)}
                        />
                        <span>{CMS_CONTRIBUTOR_CATEGORY_LABELS[cat]}</span>
                      </label>
                    );
                  }
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Areas of Expertise (comma-separated)
              </label>
              <input
                type="text"
                value={expertiseText}
                onChange={(e) => setExpertiseText(e.target.value)}
                placeholder="e.g. Chola Bronze Sculpture, Hindustani Vocal Tradition, Batik Dyeing"
                className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Biography & Background
              </label>
              <textarea
                rows={4}
                value={biography}
                onChange={(e) => setBiography(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-stone-200">
              <label className="flex items-center gap-2 text-xs text-stone-700">
                <input
                  type="checkbox"
                  checked={publicVisibility === 'public'}
                  onChange={(e) => setPublicVisibility(e.target.checked ? 'public' : 'private')}
                />
                List my profile publicly in the Artopedia Contributors Directory
              </label>
              <button
                type="submit"
                disabled={busy}
                className="px-5 py-2.5 rounded-lg bg-stone-900 text-amber-50 text-xs font-semibold hover:bg-stone-800 disabled:opacity-50 whitespace-nowrap"
              >
                {busy ? 'Activating…' : 'Activate Contributor Profile'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const profile = dashboard.profile;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Workspace Header */}
      <div className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-800">
              Artopedia Contributor Workspace
            </span>
            <span className="text-xs text-stone-400">·</span>
            <span className="text-xs font-medium text-stone-600">
              Account: {currentUser.email}
            </span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-950 mt-1">
            {profile.fullName}
          </h1>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            {profile.roles.map((r) => (
              <span
                key={r}
                className="px-2 py-0.5 rounded bg-stone-900 text-amber-100 text-[11px] font-semibold"
              >
                {CMS_ROLE_META[r]?.label || r}
              </span>
            ))}
            {profile.approvedVerifications.map((ver) => (
              <span
                key={ver}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-emerald-200 bg-emerald-50 text-emerald-900 text-[11px] font-semibold"
              >
                <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                {CMS_VERIFICATION_CATEGORY_LABELS[ver].label}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {profile.publicVisibility === 'public' && (
            <button
              type="button"
              onClick={() => onNavigate(`/artopedia/contributors/${profile.slug}`)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-stone-800 text-xs font-semibold hover:bg-stone-50 whitespace-nowrap"
            >
              Public Profile
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('/artopedia/contributors')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-stone-800 text-xs font-semibold hover:bg-stone-50 whitespace-nowrap"
          >
            <Users className="w-3.5 h-3.5" />
            Directory
          </button>
          <button
            type="button"
            onClick={loadWorkspace}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-stone-800 text-xs font-semibold hover:bg-stone-50 whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {/* Section Navigation */}
      <nav className="flex flex-wrap gap-2 border-b border-stone-200 pb-3">
        {SECTION_TABS.map((tab) => {
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-stone-900 text-amber-50'
                  : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {notice && (
        <div
          className={`p-3.5 rounded-xl text-xs font-medium border flex items-center justify-between gap-2 ${
            notice.kind === 'error'
              ? 'bg-red-50 border-red-200 text-red-900'
              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}
        >
          <span>{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} className="underline text-[11px]">
            Dismiss
          </button>
        </div>
      )}

      {/* ================================================================= */}
      {/* SECTION A: OVERVIEW                                               */}
      {/* ================================================================= */}
      {section === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: 'Total Contributions', val: dashboard.counts.totalContributions },
              { label: 'Published Articles', val: dashboard.counts.publishedArticles },
              { label: 'Under Review', val: dashboard.counts.articlesUnderReview },
              { label: 'Research Tasks', val: dashboard.counts.researchAssignments },
              { label: 'Pending Revisions', val: dashboard.counts.pendingRevisions },
              { label: 'Review Requests', val: dashboard.counts.reviewRequests },
            ].map((m) => (
              <div
                key={m.label}
                className="bg-white border border-stone-200 rounded-xl p-4"
              >
                <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                  {m.label}
                </p>
                <p className="font-serif text-2xl font-bold text-stone-950 mt-1 tabular-nums">
                  {m.val}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Notifications */}
            <section className="bg-white border border-stone-200 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-lg font-bold text-stone-900 flex items-center gap-2">
                  <Bell className="w-4 h-4 text-amber-700" />
                  Notifications & Editorial Alerts
                </h2>
                {dashboard.notifications.some((n) => !n.isRead) && (
                  <button
                    type="button"
                    onClick={async () => {
                      await artopediaCmsApi.markContributorNotificationsRead();
                      await loadWorkspace();
                    }}
                    className="text-xs font-semibold text-amber-900 hover:underline whitespace-nowrap"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              {dashboard.notifications.length === 0 ? (
                <p className="text-xs text-stone-500 py-4">
                  No contributor notifications yet. Assignments, collaboration invitations, peer reviews, and publication updates appear here and in your ArtistOcean Alerts feed.
                </p>
              ) : (
                <div className="divide-y divide-stone-100 max-h-80 overflow-y-auto">
                  {dashboard.notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`py-2.5 text-xs space-y-0.5 ${n.isRead ? 'opacity-70' : ''}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-stone-900">{n.title}</span>
                        <span className="text-[10px] text-stone-500 tabular-nums">
                          {n.createdAt.slice(0, 10)}
                        </span>
                      </div>
                      <p className="text-stone-600">{n.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Quick Start Actions */}
            <section className="bg-white border border-stone-200 rounded-xl p-5 space-y-4">
              <h2 className="font-serif text-lg font-bold text-stone-900">
                Scholarly Workflow Actions
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSection('research')}
                  className="p-3.5 rounded-lg border border-stone-200 hover:border-stone-400 text-left space-y-1"
                >
                  <p className="text-xs font-bold text-stone-900">Submit New Research</p>
                  <p className="text-[11px] text-stone-600">
                    Propose art forms, biographies, traditions, or corrections
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setSection('articles')}
                  className="p-3.5 rounded-lg border border-stone-200 hover:border-stone-400 text-left space-y-1"
                >
                  <p className="text-xs font-bold text-stone-900">Collaborative Manuscript</p>
                  <p className="text-[11px] text-stone-600">
                    Co-author 16-section articles with attribution tracking
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setSection('profile')}
                  className="p-3.5 rounded-lg border border-stone-200 hover:border-stone-400 text-left space-y-1"
                >
                  <p className="text-xs font-bold text-stone-900">Verify Credentials</p>
                  <p className="text-[11px] text-stone-600">
                    Upload academic, institutional, or community credentials privately
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setSection('reviews')}
                  className="p-3.5 rounded-lg border border-stone-200 hover:border-stone-400 text-left space-y-1"
                >
                  <p className="text-xs font-bold text-stone-900">Peer Reviews & Invites</p>
                  <p className="text-[11px] text-stone-600">
                    Respond to co-author invitations and inspect review feedback
                  </p>
                </button>
              </div>
              <p className="text-[11px] text-stone-500">
                All contributor submissions enter structured editorial, academic, and cultural review prior to publication.
              </p>
            </section>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SECTION B: RESEARCH ASSIGNMENTS, OPPORTUNITIES & 14-TYPE SUBMIT   */}
      {/* ================================================================= */}
      {section === 'research' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* My Assignments */}
            <section className="bg-white border border-stone-200 rounded-xl p-5 space-y-4">
              <h2 className="font-serif text-lg font-bold text-stone-900">
                My Assigned Research Tasks ({dashboard.assignments.length})
              </h2>
              {dashboard.assignments.length === 0 ? (
                <p className="text-xs text-stone-500">
                  No direct assignments yet. Browse Open Research Opportunities below to claim an available topic.
                </p>
              ) : (
                <div className="space-y-3">
                  {dashboard.assignments.map((asg) => (
                    <div key={asg.id} className="p-3.5 rounded-lg border border-stone-200 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-bold text-stone-900">{asg.title}</h3>
                          <p className="text-[11px] text-stone-600">
                            Target: {asg.targetDate} · Status:{' '}
                            <span className="font-semibold">
                              {CMS_ASSIGNMENT_STATUS_LABELS[asg.status] || asg.status}
                            </span>
                          </p>
                        </div>
                      </div>
                      {asg.scopeDescription && (
                        <p className="text-xs text-stone-700">{asg.scopeDescription}</p>
                      )}
                      {asg.deliverables.length > 0 && (
                        <p className="text-[11px] text-stone-600">
                          Deliverables: {asg.deliverables.join(' · ')}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-2 pt-1">
                        {asg.status === 'invited' && (
                          <>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleAssignmentAction(asg.id, 'accept')}
                              className="px-3 py-1 rounded bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap"
                            >
                              Accept Assignment
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleAssignmentAction(asg.id, 'decline')}
                              className="px-3 py-1 rounded border border-stone-300 text-stone-700 text-xs font-semibold whitespace-nowrap"
                            >
                              Decline
                            </button>
                          </>
                        )}
                        {(asg.status === 'accepted' || asg.status === 'planned') && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleAssignmentAction(asg.id, 'start')}
                            className="px-3 py-1 rounded bg-stone-900 text-amber-50 text-xs font-semibold whitespace-nowrap"
                          >
                            Mark In Progress
                          </button>
                        )}
                        {(asg.status === 'in_progress' || asg.status === 'revision_required') && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleAssignmentAction(asg.id, 'submit')}
                            className="px-3 py-1 rounded bg-amber-700 text-white text-xs font-semibold whitespace-nowrap"
                          >
                            Submit for Editorial Review
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Open Research Opportunities */}
            <section className="bg-white border border-stone-200 rounded-xl p-5 space-y-4">
              <h2 className="font-serif text-lg font-bold text-stone-900 flex items-center gap-2">
                <Compass className="w-4 h-4 text-amber-700" />
                Open Research Opportunities ({dashboard.openOpportunities.length})
              </h2>
              {dashboard.openOpportunities.length === 0 ? (
                <p className="text-xs text-stone-500">
                  No open editorial commissions listed right now. Editors can publish open research calls from the CMS Research Assignments module, or you may submit any topic below.
                </p>
              ) : (
                <div className="space-y-3">
                  {dashboard.openOpportunities.map((opp) => (
                    <div key={opp.id} className="p-3.5 rounded-lg border border-stone-200 space-y-2">
                      <h3 className="text-sm font-bold text-stone-900">{opp.title}</h3>
                      <p className="text-xs text-stone-700">{opp.scopeDescription}</p>
                      <p className="text-[11px] text-stone-500">
                        Due {opp.targetDate} · Priority: {opp.priority || 'medium'}
                      </p>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleAssignmentAction(opp.id, 'claim_open')}
                        className="px-3 py-1.5 rounded bg-stone-900 text-amber-50 text-xs font-semibold whitespace-nowrap"
                      >
                        Claim Research Commission
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* 14-Type Contribution Submission Form */}
          <section className="bg-white border border-stone-200 rounded-2xl p-6 space-y-5">
            <div>
              <h2 className="font-serif text-xl font-bold text-stone-900">
                Submit Research, Article Draft, Glossary Entry, or Correction
              </h2>
              <p className="text-xs text-stone-600 mt-0.5">
                Link your submission to existing Artopedia disciplines or records whenever extending or correcting existing entries to prevent duplicates.
              </p>
            </div>

            <form onSubmit={handleCreateSubmission} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Contribution Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={subTitle}
                    onChange={(e) => setSubTitle(e.target.value)}
                    placeholder="e.g. Kutiyattam Sanskrit Theatre — Vocal Notation & Mudra Lineage"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Contribution Type (14 Supported) *
                  </label>
                  <select
                    value={subType}
                    onChange={(e) => setSubType(e.target.value as CmsContributionType)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300 bg-white"
                  >
                    {(Object.keys(CMS_CONTRIBUTION_TYPE_LABELS) as CmsContributionType[]).map(
                      (k) => (
                        <option key={k} value={k}>
                          {CMS_CONTRIBUTION_TYPE_LABELS[k]}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Encyclopedia Volume *
                  </label>
                  <select
                    value={subVolumeId}
                    onChange={(e) => setSubVolumeId(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300 bg-white"
                  >
                    {ARTOPEDIA_VOLUMES_CONFIG.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.volumeNumber}: {v.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Parent Discipline (Optional)
                  </label>
                  <select
                    value={subDisciplineId}
                    onChange={(e) => setSubDisciplineId(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300 bg-white"
                  >
                    <option value="">None / Top-level proposal</option>
                    {ALL_DISCIPLINE_RECORDS.filter((d) => d.primaryVolumeId === subVolumeId).map(
                      (d) => (
                        <option key={d.id} value={d.id}>
                          {d.title}
                        </option>
                      )
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Link Existing Canonical Record (Deduplication)
                  </label>
                  <select
                    value={subLinkedCanonicalId}
                    onChange={(e) => setSubLinkedCanonicalId(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300 bg-white"
                  >
                    <option value="">New standalone topic</option>
                    {ALL_DISCIPLINE_RECORDS.slice(0, 80).map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.title} ({d.level})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Primary Countries (hold Ctrl/Cmd for multiple)
                  </label>
                  <select
                    multiple
                    value={subCountries}
                    onChange={(e) =>
                      setSubCountries(
                        Array.from(e.target.selectedOptions).map((o) => o.value)
                      )
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white h-24"
                  >
                    {ARTOPEDIA_COUNTRIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.commonName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Region / Cultural Context Scope
                  </label>
                  <input
                    type="text"
                    value={subRegionScope}
                    onChange={(e) => setSubRegionScope(e.target.value)}
                    placeholder="e.g. Kerala & Southern India, West African Mandé diaspora"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                  />
                  <label className="block text-xs font-semibold text-stone-700 mt-3 mb-1">
                    Scholarly Scope & Key Definitions
                  </label>
                  <input
                    type="text"
                    value={subResearchScope}
                    onChange={(e) => setSubResearchScope(e.target.value)}
                    placeholder="Concise summary of periods, forms, and terminology covered"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Detailed Research Content / Manuscript / Correction Notes *
                </label>
                <textarea
                  required
                  rows={5}
                  value={subDescription}
                  onChange={(e) => setSubDescription(e.target.value)}
                  placeholder="Provide comprehensive historical context, technical analysis, practitioner lineages, or exact factual corrections with page/edition citations…"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Supporting Bibliography & Citations
                  </label>
                  <textarea
                    rows={3}
                    value={subReferencesText}
                    onChange={(e) => setSubReferencesText(e.target.value)}
                    placeholder="Author (Year). Title. Publisher / Journal / Archival Identifier."
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Reference URLs (one https:// URL per line)
                  </label>
                  <textarea
                    rows={3}
                    value={subSourceLinksText}
                    onChange={(e) => setSubSourceLinksText(e.target.value)}
                    placeholder="https://ich.unesco.org/..."
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300"
                  />
                </div>
              </div>

              {/* Community & Indigenous Knowledge Permissions */}
              <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/40 space-y-3">
                <label className="flex items-center gap-2 text-xs font-bold text-stone-900">
                  <input
                    type="checkbox"
                    checked={isCommunityKnowledge}
                    onChange={(e) => setIsCommunityKnowledge(e.target.checked)}
                  />
                  This contribution documents Indigenous, Traditional, Folk, or Oral Community Knowledge
                </label>

                {isCommunityKnowledge && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                        Community Attribution
                      </label>
                      <input
                        type="text"
                        value={commAttribution}
                        onChange={(e) => setCommAttribution(e.target.value)}
                        placeholder="Named elders, guilds, or cultural custodians"
                        className="w-full px-3 py-1.5 text-xs rounded border border-stone-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                        Traditional Knowledge Ownership
                      </label>
                      <input
                        type="text"
                        value={commOwnership}
                        onChange={(e) => setCommOwnership(e.target.value)}
                        placeholder="Community custodianship / collective heritage rights"
                        className="w-full px-3 py-1.5 text-xs rounded border border-stone-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                        Community-Approved Terminology (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={commTerms}
                        onChange={(e) => setCommTerms(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs rounded border border-stone-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                        Regional Language Names (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={commLangNames}
                        onChange={(e) => setCommLangNames(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs rounded border border-stone-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                        Permission & Consent Record
                      </label>
                      <input
                        type="text"
                        value={commConsent}
                        onChange={(e) => setCommConsent(e.target.value)}
                        placeholder="Documented community consent details / date"
                        className="w-full px-3 py-1.5 text-xs rounded border border-stone-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                        Access & Publication Restriction
                      </label>
                      <select
                        value={commAccess}
                        onChange={(e) => setCommAccess(e.target.value as CmsCommunityAccessLevel)}
                        className="w-full px-3 py-1.5 text-xs rounded border border-stone-300 bg-white"
                      >
                        {(
                          Object.keys(
                            CMS_COMMUNITY_ACCESS_LABELS
                          ) as CmsCommunityAccessLevel[]
                        ).map((lvl) => (
                          <option key={lvl} value={lvl}>
                            {CMS_COMMUNITY_ACCESS_LABELS[lvl]}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                        Oral History / Interview Context & Cultural Provenance
                      </label>
                      <textarea
                        rows={2}
                        value={commOralNotes || commProvenance}
                        onChange={(e) => {
                          setCommOralNotes(e.target.value);
                          setCommProvenance(e.target.value);
                        }}
                        className="w-full px-3 py-1.5 text-xs rounded border border-stone-300 bg-white"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs text-stone-700">
                  <label className="inline-flex items-center gap-2 cursor-pointer font-medium">
                    <Upload className="w-4 h-4 text-stone-600" />
                    Attach Supporting Docs / Consent Forms (PDF/Image, max 3):
                    <input
                      type="file"
                      multiple
                      accept=".pdf,image/png,image/jpeg,image/webp"
                      onChange={async (e) => setSubFiles(await readFilesAsDataUrls(e.target.files))}
                      className="text-xs"
                    />
                  </label>
                  {subFiles.length > 0 && (
                    <span className="ml-2 text-emerald-700 font-semibold">
                      {subFiles.length} file(s) staged
                    </span>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-stone-900 text-amber-50 text-xs font-semibold hover:bg-stone-800 disabled:opacity-50 whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5" />
                  Submit for Editorial Review
                </button>
              </div>
            </form>
          </section>

          {/* My Submitted Contributions Table */}
          <section className="bg-white border border-stone-200 rounded-xl p-5 space-y-3">
            <h2 className="font-serif text-lg font-bold text-stone-900">
              My Submitted Contributions ({dashboard.submissions.length})
            </h2>
            {dashboard.submissions.length === 0 ? (
              <p className="text-xs text-stone-500">No submissions yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-stone-200 text-stone-500 uppercase text-[11px]">
                      <th className="py-2 pr-3">Title</th>
                      <th className="py-2 pr-3">Type</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2 pr-3">Editorial Note</th>
                      <th className="py-2">Submitted</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {dashboard.submissions.map((s) => (
                      <tr key={s.id}>
                        <td className="py-2.5 pr-3 font-semibold text-stone-900">{s.title}</td>
                        <td className="py-2.5 pr-3 text-stone-700">
                          {CMS_CONTRIBUTION_TYPE_LABELS[s.contributionType]}
                        </td>
                        <td className="py-2.5 pr-3 font-semibold text-amber-900">
                          {s.editorialStatus.replace(/_/g, ' ')}
                        </td>
                        <td className="py-2.5 pr-3 text-stone-600">{s.editorialNote || '—'}</td>
                        <td className="py-2.5 text-stone-500 tabular-nums">
                          {s.submittedAt.slice(0, 10)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* ================================================================= */}
      {/* SECTION C: COLLABORATIVE MULTI-AUTHOR ARTICLE STUDIO              */}
      {/* ================================================================= */}
      {section === 'articles' && (
        <div className="space-y-6">
          {/* Create New Collaborative Draft */}
          <form
            onSubmit={handleCreateCollaborativeDraft}
            className="bg-white border border-stone-200 rounded-xl p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end"
          >
            <div className="flex-1">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1">
                Start New Collaborative Encyclopedia Manuscript
              </label>
              <input
                type="text"
                required
                value={newArtTitle}
                onChange={(e) => setNewArtTitle(e.target.value)}
                placeholder="Article title (16-section academic standard)..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
              />
            </div>
            <select
              value={newArtVolumeId}
              onChange={(e) => setNewArtVolumeId(e.target.value)}
              className="px-3 py-2 text-sm rounded-lg border border-stone-300 bg-white"
            >
              {ARTOPEDIA_VOLUMES_CONFIG.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.volumeNumber}: {v.title}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-stone-900 text-amber-50 text-xs font-semibold hover:bg-stone-800 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              New Collaborative Draft
            </button>
          </form>

          {dashboard.myArticles.length === 0 ? (
            <div className="bg-white border border-stone-200 rounded-xl p-8 text-center text-sm text-stone-600">
              You have no authored or collaborating article drafts yet. Create one above or accept a collaboration invitation in Section D.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Article List Sidebar */}
              <div className="bg-white border border-stone-200 rounded-xl p-4 space-y-2 h-fit">
                <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-2">
                  My Articles ({dashboard.myArticles.length})
                </p>
                {dashboard.myArticles.map((art) => (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => setSelectedArticleId(art.id)}
                    className={`w-full text-left p-2.5 rounded-lg border text-xs transition-colors ${
                      activeArticle?.id === art.id
                        ? 'border-amber-600 bg-amber-50'
                        : 'border-stone-200 hover:bg-stone-50'
                    }`}
                  >
                    <p className="font-bold text-stone-900 line-clamp-1">{art.title}</p>
                    <p className="text-[11px] text-stone-600 mt-0.5 tabular-nums">
                      v{art.versionNumber} · {art.workflowStage.replace(/_/g, ' ')}
                    </p>
                  </button>
                ))}
              </div>

              {/* Active Collaborative Editor */}
              {activeArticle && (
                <div className="lg:col-span-3 space-y-5">
                  {versionConflictMsg && (
                    <div className="p-4 rounded-xl border border-red-300 bg-red-50 flex flex-wrap items-center justify-between gap-3 text-xs text-red-900">
                      <div className="flex items-center gap-2 font-semibold">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>{versionConflictMsg}</span>
                      </div>
                      <button
                        type="button"
                        onClick={loadWorkspace}
                        className="px-3 py-1 rounded bg-red-700 text-white font-semibold whitespace-nowrap"
                      >
                        Reload Latest Version
                      </button>
                    </div>
                  )}

                  <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                          Collaborative Manuscript · v{activeArticle.versionNumber} ·{' '}
                          {activeArticle.workflowStage.replace(/_/g, ' ')}
                        </p>
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="font-serif text-xl font-bold text-stone-950 w-full mt-1 border-b border-stone-200 pb-1 focus:outline-none focus:border-amber-600"
                        />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={busy || activeArticle.workflowStage === 'published'}
                          onClick={() => handleSaveCollaborativeDraft(false)}
                          className="px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-stone-800 text-xs font-semibold hover:bg-stone-50 disabled:opacity-50 whitespace-nowrap"
                        >
                          Save Revision
                        </button>
                        <button
                          type="button"
                          disabled={busy || activeArticle.workflowStage === 'published'}
                          onClick={() => handleSaveCollaborativeDraft(true)}
                          className="px-3.5 py-2 rounded-lg bg-stone-900 text-amber-50 text-xs font-semibold hover:bg-stone-800 disabled:opacity-50 whitespace-nowrap"
                        >
                          Submit for Peer Review
                        </button>
                      </div>
                    </div>

                    <input
                      type="text"
                      value={editSubtitle}
                      onChange={(e) => setEditSubtitle(e.target.value)}
                      placeholder="Academic subtitle / classification tagline..."
                      className="w-full px-3 py-1.5 text-sm rounded border border-stone-200"
                    />

                    {/* Section Editors with Contributor Credits */}
                    <div className="space-y-4 pt-2">
                      {editSections
                        .filter((s) => s.enabled)
                        .sort((a, b) => a.order - b.order)
                        .map((sec) => (
                          <div
                            key={sec.key}
                            className="p-3.5 rounded-lg border border-stone-200 bg-stone-50/40 space-y-2"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-bold text-stone-900">
                                {sec.sectionNumber}. {sec.title}
                              </span>
                              <span className="text-[11px] text-stone-500">
                                {sec.contributorCredits && sec.contributorCredits.length > 0
                                  ? `Contributors: ${sec.contributorCredits.join(', ')}`
                                  : sec.lastEditedByName
                                  ? `Last edited by ${sec.lastEditedByName}`
                                  : 'Unedited template section'}
                              </span>
                            </div>
                            <textarea
                              rows={4}
                              value={sec.body}
                              onChange={(e) => {
                                const val = e.target.value;
                                setEditSections((prev) =>
                                  prev.map((item) =>
                                    item.key === sec.key ? { ...item, body: val } : item
                                  )
                                );
                              }}
                              className="w-full px-3 py-2 text-xs rounded border border-stone-300 bg-white leading-relaxed"
                            />
                          </div>
                        ))}
                    </div>

                    <input
                      type="text"
                      value={editChangeSummary}
                      onChange={(e) => setEditChangeSummary(e.target.value)}
                      placeholder="Revision summary note for audit log (optional)..."
                      className="w-full px-3 py-2 text-xs rounded border border-stone-300"
                    />
                  </div>

                  {/* Co-Author Management, Attribution Acknowledgement & Dispute */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-3">
                      <h3 className="font-serif text-base font-bold text-stone-900 flex items-center gap-1.5">
                        <UserPlus className="w-4 h-4 text-amber-700" />
                        Co-Authors & Attributions
                      </h3>
                      <div className="space-y-2">
                        {(activeArticle.collaborators || []).map((col) => (
                          <div
                            key={col.contributorId}
                            className="p-2.5 rounded border border-stone-200 text-xs flex items-center justify-between gap-2"
                          >
                            <div>
                              <p className="font-semibold text-stone-900">{col.name}</p>
                              <p className="text-[11px] text-stone-600">
                                {col.role.replace(/_/g, ' ')} · {col.status} ·{' '}
                                {col.acknowledged ? 'Attribution Acknowledged' : 'Pending Acknowledgement'}
                              </p>
                            </div>
                            {col.contributorId === profile.id && !col.acknowledged && (
                              <button
                                type="button"
                                onClick={async () => {
                                  await artopediaCmsApi.acknowledgeAttribution(activeArticle.id);
                                  await loadWorkspace();
                                }}
                                className="px-2.5 py-1 rounded bg-emerald-700 text-white text-[11px] font-semibold whitespace-nowrap"
                              >
                                Acknowledge Attribution
                              </button>
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 border-t border-stone-100 space-y-2">
                        <p className="text-[11px] font-semibold text-stone-700">
                          Invite Co-Author from Directory
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <select
                            value={inviteCollabId}
                            onChange={(e) => setInviteCollabId(e.target.value)}
                            className="flex-1 min-w-[140px] px-2.5 py-1.5 text-xs rounded border border-stone-300 bg-white"
                          >
                            <option value="">Select contributor…</option>
                            {publicContributorsList
                              .filter((c) => c.id !== profile.id)
                              .map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.fullName}
                                </option>
                              ))}
                          </select>
                          <select
                            value={inviteCollabRole}
                            onChange={(e) => setInviteCollabRole(e.target.value as any)}
                            className="px-2.5 py-1.5 text-xs rounded border border-stone-300 bg-white"
                          >
                            <option value="co_author">Co-Author</option>
                            <option value="research_collaborator">Research Collaborator</option>
                            <option value="section_contributor">Section Contributor</option>
                          </select>
                          <button
                            type="button"
                            disabled={!inviteCollabId || busy}
                            onClick={async () => {
                              await artopediaCmsApi.inviteArticleCollaborator(activeArticle.id, {
                                contributorId: inviteCollabId,
                                role: inviteCollabRole,
                                assignedSectionKeys: CMS_16_SECTION_TEMPLATES.map((s) => s.key),
                              });
                              setInviteCollabId('');
                              await loadWorkspace();
                            }}
                            className="px-3 py-1.5 rounded bg-stone-900 text-amber-50 text-xs font-semibold disabled:opacity-50 whitespace-nowrap"
                          >
                            Send Invite
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-3">
                      <h3 className="font-serif text-base font-bold text-stone-900">
                        Raise Authorship or Attribution Dispute
                      </h3>
                      <p className="text-xs text-stone-600">
                        All attribution disputes are logged for editorial board mediation without altering immutable version history.
                      </p>
                      <textarea
                        rows={3}
                        value={disputeSummary}
                        onChange={(e) => setDisputeSummary(e.target.value)}
                        placeholder="Describe disputed section authorship, credit omission, or provenance concern..."
                        className="w-full px-3 py-2 text-xs rounded border border-stone-300"
                      />
                      <button
                        type="button"
                        disabled={disputeSummary.trim().length < 15 || busy}
                        onClick={async () => {
                          await artopediaCmsApi.raiseAuthorshipDispute(
                            activeArticle.id,
                            disputeSummary.trim()
                          );
                          setDisputeSummary('');
                          setNotice({
                            kind: 'success',
                            text: 'Authorship dispute escalated to Artopedia Editorial Board.',
                          });
                        }}
                        className="px-3.5 py-1.5 rounded border border-stone-300 text-stone-900 text-xs font-semibold hover:bg-stone-50 disabled:opacity-50 whitespace-nowrap"
                      >
                        Escalate Dispute to Editors
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* SECTION D: COLLABORATION INVITATIONS & 10-CRITERIA PEER REVIEW    */}
      {/* ================================================================= */}
      {section === 'reviews' && (
        <div className="space-y-6">
          {/* Collaboration Invitations */}
          <section className="bg-white border border-stone-200 rounded-xl p-5 space-y-3">
            <h2 className="font-serif text-lg font-bold text-stone-900">
              Pending Collaboration Invitations ({dashboard.collaborationInvitations.length})
            </h2>
            {dashboard.collaborationInvitations.length === 0 ? (
              <p className="text-xs text-stone-500">No pending co-author invitations.</p>
            ) : (
              <div className="space-y-3">
                {dashboard.collaborationInvitations.map((inv) => (
                  <div
                    key={inv.articleId}
                    className="p-3.5 rounded-lg border border-stone-200 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-stone-900">{inv.articleTitle}</p>
                      <p className="text-xs text-stone-600">
                        Invited by {inv.collaboration.invitedByName} as{' '}
                        <span className="font-semibold">
                          {inv.collaboration.role.replace(/_/g, ' ')}
                        </span>
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await artopediaCmsApi.respondCollaborationInvite(inv.articleId, 'accept');
                          await loadWorkspace();
                        }}
                        className="px-3 py-1.5 rounded bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap"
                      >
                        Accept Role
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await artopediaCmsApi.respondCollaborationInvite(inv.articleId, 'decline');
                          await loadWorkspace();
                        }}
                        className="px-3 py-1.5 rounded border border-stone-300 text-stone-700 text-xs font-semibold whitespace-nowrap"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Reviewer Console (Shown for assigned reviewers / consultants / editors) */}
          {dashboard.reviewQueue.length > 0 && (
            <section className="bg-white border border-stone-200 rounded-2xl p-6 space-y-5">
              <div>
                <h2 className="font-serif text-xl font-bold text-stone-900 flex items-center gap-2">
                  <ClipboardCheck className="w-5 h-5 text-amber-700" />
                  Academic & Cultural Peer Review Queue ({dashboard.reviewQueue.length})
                </h2>
                <p className="text-xs text-stone-600 mt-0.5">
                  Evaluate submissions across all 10 academic criteria. Your own authored works are strictly excluded to prevent self-review.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {dashboard.reviewQueue.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setReviewTargetType(item.targetType);
                      setReviewTargetId(item.id);
                    }}
                    className={`px-3 py-2 rounded-lg border text-xs text-left ${
                      reviewTargetId === item.id
                        ? 'border-amber-600 bg-amber-50 font-semibold'
                        : 'border-stone-200 hover:bg-stone-50'
                    }`}
                  >
                    <p className="text-stone-900">{item.title}</p>
                    <p className="text-[11px] text-stone-500">
                      {item.targetType} · {item.status.replace(/_/g, ' ')}
                    </p>
                  </button>
                ))}
              </div>

              {reviewTargetId && (
                <form onSubmit={handleSubmitPeerReview} className="space-y-4 pt-3 border-t border-stone-200">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                    {CMS_PEER_REVIEW_CRITERIA.map((c) => (
                      <div key={c.key} className="p-2.5 rounded-lg border border-stone-200">
                        <label className="block text-[11px] font-semibold text-stone-800 mb-1">
                          {c.label}
                        </label>
                        <select
                          value={reviewScores[c.key]}
                          onChange={(e) =>
                            setReviewScores((prev) => ({
                              ...prev,
                              [c.key]: Number(e.target.value),
                            }))
                          }
                          className="w-full px-2 py-1 text-xs rounded border border-stone-300 bg-white tabular-nums"
                        >
                          <option value={5}>5 — Exemplary</option>
                          <option value={4}>4 — Strong</option>
                          <option value={3}>3 — Adequate</option>
                          <option value={2}>2 — Needs Revision</option>
                          <option value={1}>1 — Deficient</option>
                        </select>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        Peer Review Decision Outcome *
                      </label>
                      <select
                        value={reviewOutcome}
                        onChange={(e) => setReviewOutcome(e.target.value as CmsPeerReviewOutcome)}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300 bg-white"
                      >
                        {(Object.keys(CMS_PEER_REVIEW_OUTCOME_LABELS) as CmsPeerReviewOutcome[]).map(
                          (o) => (
                            <option key={o} value={o}>
                              {CMS_PEER_REVIEW_OUTCOME_LABELS[o]}
                            </option>
                          )
                        )}
                      </select>
                    </div>
                    <div className="flex items-end pb-2">
                      <label className="flex items-center gap-2 text-xs font-medium text-stone-800">
                        <input
                          type="checkbox"
                          checked={reviewAnonymous}
                          onChange={(e) => setReviewAnonymous(e.target.checked)}
                        />
                        Submit as Anonymous Peer Review (masks my identity from authors)
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        Constructive Feedback Shared with Authors *
                      </label>
                      <textarea
                        required
                        rows={4}
                        value={reviewPublicNotes}
                        onChange={(e) => setReviewPublicNotes(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        Confidential Reviewer Comments (Editorial Board Only)
                      </label>
                      <textarea
                        rows={4}
                        value={reviewConfidentialNotes}
                        onChange={(e) => setReviewConfidentialNotes(e.target.value)}
                        placeholder="Strict privacy: confidential remarks are never exposed to authors or public endpoints."
                        className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    className="px-5 py-2.5 rounded-lg bg-stone-900 text-amber-50 text-xs font-semibold hover:bg-stone-800 whitespace-nowrap"
                  >
                    Submit 10-Criteria Peer Review
                  </button>
                </form>
              )}
            </section>
          )}

          {/* Feedback Received */}
          <section className="bg-white border border-stone-200 rounded-xl p-5 space-y-3">
            <h2 className="font-serif text-lg font-bold text-stone-900">
              Peer Review Feedback Received ({dashboard.peerReviewsReceived.length})
            </h2>
            {dashboard.peerReviewsReceived.length === 0 ? (
              <p className="text-xs text-stone-500">
                No completed peer review reports on your submissions yet.
              </p>
            ) : (
              <div className="space-y-3">
                {dashboard.peerReviewsReceived.map((pr) => (
                  <div key={pr.id} className="p-4 rounded-lg border border-stone-200 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-stone-900">{pr.targetTitle}</span>
                      <span className="text-xs font-semibold text-amber-900">
                        {CMS_PEER_REVIEW_OUTCOME_LABELS[pr.outcome]}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-500">
                      Reviewer: {pr.reviewerName} · {pr.createdAt.slice(0, 10)}
                    </p>
                    <p className="text-xs text-stone-800 whitespace-pre-line">
                      {pr.publicEditorialNotes}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ================================================================= */}
      {/* SECTION E: PROFILE, VERIFICATION CREDENTIALS, INSTITUTIONS, AUDIT */}
      {/* ================================================================= */}
      {section === 'profile' && (
        <div className="space-y-8">
          {/* Edit Full Profile */}
          <section className="bg-white border border-stone-200 rounded-2xl p-6 space-y-4">
            <h2 className="font-serif text-xl font-bold text-stone-900">
              Contributor Profile & Categories (All 16 Categories)
            </h2>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Professional Designation
                  </label>
                  <input
                    type="text"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    ORCID Identifier (Optional)
                  </label>
                  <input
                    type="text"
                    value={orcidId}
                    onChange={(e) => setOrcidId(e.target.value)}
                    placeholder="0000-0002-..."
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Country</label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Region / City</label>
                  <input
                    type="text"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Portfolio / Academic Website
                  </label>
                  <input
                    type="url"
                    value={portfolioWebsite}
                    onChange={(e) => setPortfolioWebsite(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {(Object.keys(CMS_CONTRIBUTOR_CATEGORY_LABELS) as CmsContributorCategory[]).map(
                  (cat) => (
                    <label
                      key={cat}
                      className={`flex items-center gap-2 p-2 rounded border text-xs cursor-pointer ${
                        categories.includes(cat)
                          ? 'border-amber-600 bg-amber-50 font-semibold'
                          : 'border-stone-200'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={categories.includes(cat)}
                        onChange={() => toggleCategory(cat)}
                      />
                      <span>{CMS_CONTRIBUTOR_CATEGORY_LABELS[cat]}</span>
                    </label>
                  )
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Academic Qualifications (marked contributor-declared until verified)
                  </label>
                  <input
                    type="text"
                    value={academicQuals}
                    onChange={(e) => setAcademicQuals(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Preferred Languages (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={languagesText}
                    onChange={(e) => setLanguagesText(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Expertise Areas (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={expertiseText}
                    onChange={(e) => setExpertiseText(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Institution / Organisation
                  </label>
                  <input
                    type="text"
                    value={institutionOrg}
                    onChange={(e) => setInstitutionOrg(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Biography
                  </label>
                  <textarea
                    rows={3}
                    value={biography}
                    onChange={(e) => setBiography(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Publications & Exhibitions (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={publicationsText}
                    onChange={(e) => setPublicationsText(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-4 text-xs text-stone-700">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={publicVisibility === 'public'}
                      onChange={(e) => setPublicVisibility(e.target.checked ? 'public' : 'private')}
                    />
                    Public Directory Listing
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={showHistoryPublic}
                      onChange={(e) => setShowHistoryPublic(e.target.checked)}
                    />
                    Show Published Contribution History Publicly
                  </label>
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 rounded-lg bg-stone-900 text-amber-50 text-xs font-semibold hover:bg-stone-800 whitespace-nowrap"
                >
                  Update Contributor Profile
                </button>
              </div>
            </form>
          </section>

          {/* Verification Credentials Request + Private Document Protection */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-white border border-stone-200 rounded-xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-serif text-lg font-bold text-stone-900 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-700" />
                    Request Credential Verification (6 Categories)
                  </h2>
                  <p className="text-xs text-stone-600 mt-0.5">
                    Uploaded credential files are stored privately outside public media paths and visible only to you and authorised CMS administrators.
                  </p>
                </div>
                <Lock className="w-4 h-4 text-stone-400 shrink-0" />
              </div>

              <form onSubmit={handleSubmitVerification} className="space-y-3">
                <select
                  value={verCategory}
                  onChange={(e) =>
                    setVerCategory(e.target.value as CmsContributorVerificationCategory)
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300 bg-white"
                >
                  {(
                    Object.keys(
                      CMS_VERIFICATION_CATEGORY_LABELS
                    ) as CmsContributorVerificationCategory[]
                  ).map((cat) => (
                    <option key={cat} value={cat}>
                      {CMS_VERIFICATION_CATEGORY_LABELS[cat].label}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={verRef}
                  onChange={(e) => setVerRef(e.target.value)}
                  placeholder="Institution, community reference, or guild name *"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300"
                />
                <textarea
                  required
                  rows={3}
                  value={verSummary}
                  onChange={(e) => setVerSummary(e.target.value)}
                  placeholder="Describe qualifications, portfolio track record, or community recognition *"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300"
                />
                <input
                  type="url"
                  value={verUrl}
                  onChange={(e) => setVerUrl(e.target.value)}
                  placeholder="Supporting institutional profile or publication URL (optional)"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300"
                />
                {verCategory === 'community_contributor' && (
                  <input
                    type="text"
                    value={verEndorsement}
                    onChange={(e) => setVerEndorsement(e.target.value)}
                    placeholder="Community elder / cultural council endorsement reference"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300"
                  />
                )}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <input
                    type="file"
                    multiple
                    accept=".pdf,image/png,image/jpeg,image/webp"
                    onChange={async (e) => setVerFiles(await readFilesAsDataUrls(e.target.files))}
                    className="text-xs"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-4 py-2 rounded-lg bg-stone-900 text-amber-50 text-xs font-semibold hover:bg-stone-800 whitespace-nowrap"
                  >
                    Submit Private Request
                  </button>
                </div>
              </form>

              {dashboard.verifications.length > 0 && (
                <div className="pt-3 border-t border-stone-200 space-y-2">
                  <p className="text-[11px] font-bold uppercase text-stone-500">
                    My Verification Requests
                  </p>
                  {dashboard.verifications.map((v) => (
                    <div key={v.id} className="p-2.5 rounded border border-stone-200 text-xs space-y-1">
                      <div className="flex justify-between gap-2 font-semibold">
                        <span>{CMS_VERIFICATION_CATEGORY_LABELS[v.category].label}</span>
                        <span className="uppercase text-[11px]">{v.status}</span>
                      </div>
                      <p className="text-stone-600">{v.institutionOrCommunityRef}</p>
                      {v.reviewerNote && (
                        <p className="text-stone-700 italic">Reviewer Note: {v.reviewerNote}</p>
                      )}
                      {v.documentIds.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {v.documentIds.map((docId) => (
                            <button
                              key={docId}
                              type="button"
                              onClick={async () => {
                                const url =
                                  await artopediaCmsApi.fetchPrivateVerificationDocBlobUrl(
                                    docId,
                                    'contributor'
                                  );
                                window.open(url, '_blank', 'noopener,noreferrer');
                              }}
                              className="inline-flex items-center gap-1 text-[11px] text-amber-900 hover:underline"
                            >
                              <FileText className="w-3 h-3" />
                              View Private Doc ({docId})
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Institutional Partnerships */}
            <section className="bg-white border border-stone-200 rounded-xl p-5 space-y-4">
              <h2 className="font-serif text-lg font-bold text-stone-900 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-amber-700" />
                Institutional Research Partnership Application
              </h2>
              <form onSubmit={handleProposeInstitution} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={instName}
                    onChange={(e) => setInstName(e.target.value)}
                    placeholder="University, Museum, Art School, or Archive *"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300"
                  />
                  <select
                    value={instType}
                    onChange={(e) => setInstType(e.target.value as CmsInstitutionType)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white"
                  >
                    <option value="university">University</option>
                    <option value="art_school">Art School</option>
                    <option value="museum">Museum</option>
                    <option value="gallery">Gallery</option>
                    <option value="research_centre">Research Centre</option>
                    <option value="cultural_organisation">Cultural Organisation</option>
                    <option value="archive">Archive</option>
                  </select>
                  <input
                    type="text"
                    required
                    value={instCountry}
                    onChange={(e) => setInstCountry(e.target.value)}
                    placeholder="Country *"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300"
                  />
                  <input
                    type="text"
                    value={instCity}
                    onChange={(e) => setInstCity(e.target.value)}
                    placeholder="City / Region"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300"
                  />
                </div>
                <input
                  type="url"
                  value={instWebsite}
                  onChange={(e) => setInstWebsite(e.target.value)}
                  placeholder="Official Institutional Website (https://...)"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300"
                />
                <input
                  type="text"
                  value={instAreas}
                  onChange={(e) => setInstAreas(e.target.value)}
                  placeholder="Research areas (comma-separated)"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300"
                />
                <textarea
                  rows={2}
                  value={instDesc}
                  onChange={(e) => setInstDesc(e.target.value)}
                  placeholder="Institutional mission and archival/research capabilities..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300"
                />
                <input
                  type="text"
                  value={instProjectTitle}
                  onChange={(e) => setInstProjectTitle(e.target.value)}
                  placeholder="Initial Joint Research Project Title (optional)"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-2 rounded-lg bg-stone-900 text-amber-50 text-xs font-semibold hover:bg-stone-800 whitespace-nowrap"
                >
                  Apply for Institutional Partnership
                </button>
              </form>

              {dashboard.institutions.length > 0 && (
                <div className="pt-3 border-t border-stone-200 space-y-2">
                  <p className="text-[11px] font-bold uppercase text-stone-500">
                    Institutions Linked or Verified ({dashboard.institutions.length})
                  </p>
                  {dashboard.institutions.map((i) => (
                    <div key={i.id} className="p-2.5 rounded border border-stone-200 text-xs flex justify-between">
                      <div>
                        <p className="font-semibold text-stone-900">{i.name}</p>
                        <p className="text-stone-600">{i.country}</p>
                      </div>
                      <span className="uppercase text-[11px] font-semibold">{i.verificationStatus}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Recognition & Contribution Audit Trail */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-white border border-stone-200 rounded-xl p-5 space-y-3">
              <h2 className="font-serif text-lg font-bold text-stone-900 flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-700" />
                Verified Recognitions ({dashboard.recognitions.length})
              </h2>
              {dashboard.recognitions.length === 0 ? (
                <p className="text-xs text-stone-500">
                  Editorial recognitions (Research Contributor, Published Author, Academic Reviewer, Volume Contributor, Cultural Knowledge Contributor, Institutional Partner, Editorial Contributor) appear here once awarded.
                </p>
              ) : (
                <div className="space-y-2">
                  {dashboard.recognitions.map((r) => (
                    <div key={r.id} className="p-3 rounded-lg border border-amber-200 bg-amber-50/40 text-xs">
                      <p className="font-bold text-amber-900">{CMS_RECOGNITION_LABELS[r.category]}</p>
                      <p className="text-stone-900 font-semibold mt-0.5">{r.citationTitle}</p>
                      <p className="text-stone-500 text-[11px] mt-0.5">
                        Awarded by {r.verifiedByEditorName} · {r.awardedAt.slice(0, 10)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="bg-white border border-stone-200 rounded-xl p-5 space-y-3">
              <h2 className="font-serif text-lg font-bold text-stone-900 flex items-center gap-2">
                <History className="w-5 h-5 text-stone-600" />
                Contribution & Revision Audit History ({dashboard.auditActivity.length})
              </h2>
              {dashboard.auditActivity.length === 0 ? (
                <p className="text-xs text-stone-500">No audit history logged yet.</p>
              ) : (
                <div className="divide-y divide-stone-100 max-h-64 overflow-y-auto text-xs">
                  {dashboard.auditActivity.map((log) => (
                    <div key={log.id} className="py-2 flex justify-between gap-3">
                      <span className="text-stone-800">{log.summary}</span>
                      <span className="text-stone-500 text-[11px] shrink-0 tabular-nums">
                        {log.timestamp.slice(0, 10)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
};
