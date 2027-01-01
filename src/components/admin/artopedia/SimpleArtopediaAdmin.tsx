import { resolveSafeImageUrl } from "../../../utils/resolveSafeImageUrl";
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  FileJson,
  FileWarning,
  Image as ImageIcon,
  ImagePlus,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import type { CreativeCategory } from '../../../types';
import {
  ARTOPEDIA_IMAGE_USAGE_STATUS_LABELS,
  ARTOPEDIA_UNKNOWN_COPYRIGHT_CONFIRMATION,
  type ArtopediaArtFormGalleryImage,
  type ArtopediaArtFormRecord,
  type ArtopediaArtFormReference,
  type ArtopediaArtFormStatus,
  type ArtopediaBodyContent,
  type ArtopediaContentType,
  type ArtopediaCopyrightComplaint,
  type ArtopediaImageUsageStatus,
  type ArtopediaJsonImportBatch,
  type ArtopediaRecordImageStatus,
} from '../../../types/artopediaCmsTypes';
import { AO_ART_DISCIPLINES, getAoDisciplineRecord } from '../../../data/aoArtDisciplines';
import { ARTOPEDIA_COUNTRIES } from '../../../data/artopediaCountries';
import {
  ARTOPEDIA_CONTENT_TYPE_LABELS,
  COUNTRY_RECORD_MAP,
  resolveArtFormImageStatus,
  resolveArtopediaContentType,
} from '../../../data/artopediaDiscoveryHelpers';
import {
  SEEDED_AO_ARTIST_PROFILES,
  toAssociatedArtistSummary,
  type ArtopediaAssociatedArtistSummary,
  type ArtopediaAssociatedArtistType,
} from '../../../data/artopediaArtistDirectory';
import { useApp } from '../../../context/AppContext';
import { artopediaCmsApi } from '../../../services/artopediaCmsApi';
import { ArtopediaArtFormMedia } from '../../artopedia/ArtopediaArtFormMedia';
import { ArtopediaCopyrightComplaintsPanel } from './ArtopediaCopyrightComplaintsPanel';
import { ArtopediaImageFinderModal } from './ArtopediaImageFinderModal';
import { ArtopediaJsonImportPanel } from './ArtopediaJsonImportPanel';

interface Props {
  initialArtForms?: ArtopediaArtFormRecord[];
  initialImportHistory?: ArtopediaJsonImportBatch[];
  onRefreshState: () => Promise<void>;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
  onOpenPublicEncyclopedia?: () => void;
}

const STARTER_COVER_OPTIONS = [
  { label: 'Archival Library Study (Default)', value: '/src/assets/images/artopedia_hero_library_1796141023096.jpg' },
  { label: 'Madhubani Painting', value: '/src/assets/images/artopedia_madhubani_painting_1796235228454.jpg' },
  { label: 'Warli Painting', value: '/src/assets/images/artopedia_warli_painting_1796235229674.jpg' },
  { label: 'Tanjore Painting', value: '/src/assets/images/artopedia_tanjore_painting_1796235230654.jpg' },
  { label: 'Ukiyo-e Woodblock Print', value: '/src/assets/images/artopedia_ukiyo_e_print_1796235231322.jpg' },
  { label: 'Sumi-e Ink Wash', value: '/src/assets/images/artopedia_sumi_e_ink_1796235231486.jpg' },
  { label: 'Batik Resist Textile', value: '/src/assets/images/artopedia_batik_cloth_1796235232902.jpg' },
  { label: 'Curated Plate — Origami', value: 'plate:origami' },
  { label: 'Curated Plate — Kabuki', value: 'plate:kabuki' },
  { label: 'Curated Plate — Mexican Muralism', value: 'plate:mexican-muralism' },
  { label: 'Curated Plate — Alebrijes', value: 'plate:alebrijes' },
  { label: 'Curated Plate — Chinese Ink Painting', value: 'plate:chinese-ink' },
  { label: 'Curated Plate — Kalamkari', value: 'plate:kalamkari' },
];

const IMAGE_USAGE_STATUS_OPTIONS: ArtopediaImageUsageStatus[] = [
  'licensed_permission_granted',
  'public_domain',
  'creative_commons',
  'attribution_required',
  'copyright_status_unknown',
  'permission_pending',
];

interface FormState {
  id?: string;
  name: string;
  content_type: ArtopediaContentType;
  alternativeNamesText: string;
  originCountryId: string;
  countryIds: string[];
  regionalScopeNote: string;
  disciplineIds: CreativeCategory[];
  shortDescription: string;
  detailedDescription: string;
  coverImage: string;
  coverImageAlt: string;
  imageUsageStatus: ArtopediaImageUsageStatus | '';
  imageSourceUrl: string;
  imageSourceWebsite: string;
  imageCreator: string;
  imageLicence: string;
  imageAttributionText: string;
  acknowledgeUnknownCopyright: boolean;
  galleryImages: ArtopediaArtFormGalleryImage[];
  visualSummary: string;
  coloursAndPatterns: string;
  shapesAndComposition: string;
  materialsAndStyle: string;
  materialsAndTechniques: string;
  culturalAndHistoricalContext: string;
  regionalVariations: string;
  relatedArtFormIds: string[];
  associatedArtistIds: string[];
  sourceReferences: ArtopediaArtFormReference[];
  bodyContent?: ArtopediaBodyContent;
  imageStatus?: ArtopediaRecordImageStatus;
  imageUploadError?: string;
  publicationStatus: ArtopediaArtFormStatus;
}

function emptyFormState(): FormState {
  return {
    name: '',
    content_type: 'ART_FORM',
    alternativeNamesText: '',
    originCountryId: 'AO-CTY-IND',
    countryIds: ['AO-CTY-IND'],
    regionalScopeNote: '',
    disciplineIds: ['Visual Art'],
    shortDescription: '',
    detailedDescription: '',
    coverImage: '',
    coverImageAlt: '',
    imageUsageStatus: '',
    imageSourceUrl: '',
    imageSourceWebsite: '',
    imageCreator: '',
    imageLicence: '',
    imageAttributionText: '',
    acknowledgeUnknownCopyright: false,
    galleryImages: [],
    visualSummary: '',
    coloursAndPatterns: '',
    shapesAndComposition: '',
    materialsAndStyle: '',
    materialsAndTechniques: '',
    culturalAndHistoricalContext: '',
    regionalVariations: '',
    relatedArtFormIds: [],
    associatedArtistIds: [],
    sourceReferences: [],
    imageStatus: 'image_required',
    publicationStatus: 'draft',
  };
}

function recordToFormState(record: ArtopediaArtFormRecord): FormState {
  const attr = record.coverImageAttribution;
  return {
    id: record.id,
    name: record.name,
    content_type: resolveArtopediaContentType(record),
    alternativeNamesText: (record.alternativeNames || []).join(', '),
    originCountryId: record.originCountryId || record.countryIds[0] || '',
    countryIds: record.countryIds.length > 0 ? [...record.countryIds] : [],
    regionalScopeNote: record.regionalScopeNote || '',
    disciplineIds: record.disciplineIds.length > 0 ? [...record.disciplineIds] : ['Visual Art'],
    shortDescription: record.shortDescription || '',
    detailedDescription: record.detailedDescription || '',
    coverImage: record.coverImage || '',
    coverImageAlt: record.coverImageAlt || '',
    imageUsageStatus: attr?.usageStatus || '',
    imageSourceUrl: attr?.sourceUrl || '',
    imageSourceWebsite: attr?.sourceWebsite || '',
    imageCreator: attr?.creator || '',
    imageLicence: attr?.licence || '',
    imageAttributionText: attr?.attributionText || '',
    acknowledgeUnknownCopyright: Boolean(attr?.unknownRightsAcknowledgedAt),
    galleryImages: (record.galleryImages || []).map((g) => ({ ...g })),
    visualSummary: record.visualCharacteristics?.summary || '',
    coloursAndPatterns: record.visualCharacteristics?.coloursAndPatterns || '',
    shapesAndComposition: record.visualCharacteristics?.shapesAndComposition || '',
    materialsAndStyle: record.visualCharacteristics?.materialsAndStyle || '',
    materialsAndTechniques: record.materialsAndTechniques || '',
    culturalAndHistoricalContext: record.culturalAndHistoricalContext || '',
    regionalVariations: record.regionalVariations || '',
    relatedArtFormIds: [...(record.relatedArtFormIds || [])],
    associatedArtistIds: [...(record.associatedArtistIds || [])],
    sourceReferences: (record.sourceReferences || []).map((r) => ({ ...r })),
    bodyContent: record.bodyContent ? { ...record.bodyContent } : undefined,
    imageStatus: resolveArtFormImageStatus(record),
    imageUploadError: record.imageUploadError,
    publicationStatus: record.publicationStatus,
  };
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

export const SimpleArtopediaAdmin: React.FC<Props> = ({
  initialArtForms,
  initialImportHistory,
  onRefreshState,
  onSuccess,
  onError,
  onOpenPublicEncyclopedia,
}) => {
  const { creators } = useApp();
  const [artForms, setArtForms] = useState<ArtopediaArtFormRecord[]>(initialArtForms || []);
  const [importHistory, setImportHistory] = useState<ArtopediaJsonImportBatch[]>(
    initialImportHistory || []
  );
  const [loading, setLoading] = useState<boolean>(!initialArtForms);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rowImageBusy, setRowImageBusy] = useState<{
    recordId: string;
    mode: 'cover' | 'gallery';
  } | null>(null);
  const [runtimeFailedImages, setRuntimeFailedImages] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState<boolean>(false);
  const [uploadingCover, setUploadingCover] = useState<boolean>(false);
  const [uploadingGallery, setUploadingGallery] = useState<boolean>(false);

  // List filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCountryId, setFilterCountryId] = useState('');
  const [filterDisciplineId, setFilterDisciplineId] = useState('');
  const [filterContentType, setFilterContentType] = useState<'all' | ArtopediaContentType>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | ArtopediaArtFormStatus>('all');
  const [filterImageStatus, setFilterImageStatus] = useState<'all' | ArtopediaRecordImageStatus>('all');
  const [filterBatchId, setFilterBatchId] = useState<string>('');

  // View mode: list vs add/edit editor vs country JSON import vs copyright complaints
  const [editorMode, setEditorMode] = useState<'list' | 'edit' | 'import' | 'complaints'>('list');
  const [importInitialTab, setImportInitialTab] = useState<'import' | 'history'>('import');
  const [form, setForm] = useState<FormState>(emptyFormState);
  const [countrySearch, setCountrySearch] = useState('');
  const [artistPickerOpen, setArtistPickerOpen] = useState(false);
  const [artistSearchQuery, setArtistSearchQuery] = useState('');
  const [artistTypeFilter, setArtistTypeFilter] = useState<'all' | ArtopediaAssociatedArtistType>('all');
  const [serverArtistDirectory, setServerArtistDirectory] = useState<
    ArtopediaAssociatedArtistSummary[]
  >([]);
  const [imageFinderRecord, setImageFinderRecord] = useState<ArtopediaArtFormRecord | null>(null);
  const [imageFinderComplaintId, setImageFinderComplaintId] = useState<string | null>(null);
  const [confirmUnverifiedPublishId, setConfirmUnverifiedPublishId] = useState<string | null>(null);
  const [complaints, setComplaints] = useState<ArtopediaCopyrightComplaint[]>([]);
  const [loadingComplaints, setLoadingComplaints] = useState(false);

  // Quick reference draft builder
  const [newRefTitle, setNewRefTitle] = useState('');
  const [newRefInstitution, setNewRefInstitution] = useState('');
  const [newRefYear, setNewRefYear] = useState('');
  const [newRefUrl, setNewRefUrl] = useState('');

  // Eligible ArtistOcean artist directory (merges live AppContext creators + backend directory)
  useEffect(() => {
    if (editorMode !== 'edit') return;
    let cancelled = false;
    artopediaCmsApi
      .searchAdminEligibleArtists()
      .then((res) => {
        if (!cancelled && Array.isArray(res?.artists)) {
          setServerArtistDirectory(res.artists);
        }
      })
      .catch(() => {
        // Non-blocking: client creators + seeded profiles remain available
      });
    return () => {
      cancelled = true;
    };
  }, [editorMode]);

  const eligibleArtistDirectory = useMemo<ArtopediaAssociatedArtistSummary[]>(() => {
    const map = new Map<string, ArtopediaAssociatedArtistSummary>();
    for (const seeded of SEEDED_AO_ARTIST_PROFILES) {
      map.set(seeded.id, seeded);
    }
    for (const srv of serverArtistDirectory) {
      const prev = map.get(srv.id);
      map.set(srv.id, { ...prev, ...srv, avatar: srv.avatar || prev?.avatar });
    }
    for (const c of creators) {
      const projected = toAssociatedArtistSummary(c);
      if (projected) {
        const prev = map.get(projected.id);
        map.set(projected.id, {
          ...prev,
          ...projected,
          avatar: projected.avatar || prev?.avatar,
        });
      } else {
        map.delete(c.id);
      }
    }
    return Array.from(map.values()).sort((a, b) => a.artistName.localeCompare(b.artistName));
  }, [creators, serverArtistDirectory]);

  const eligibleArtistById = useMemo(
    () => new Map(eligibleArtistDirectory.map((a) => [a.id, a] as const)),
    [eligibleArtistDirectory]
  );

  const filteredArtistSearchResults = useMemo(() => {
    const q = artistSearchQuery.trim().toLowerCase();
    return eligibleArtistDirectory.filter((artist) => {
      if (artistTypeFilter !== 'all' && artist.artistTypeLabel !== artistTypeFilter) {
        return false;
      }
      if (!q) return true;
      return (
        artist.artistName.toLowerCase().includes(q) ||
        artist.name.toLowerCase().includes(q) ||
        (artist.username || '').toLowerCase().includes(q) ||
        artist.id.toLowerCase().includes(q) ||
        (artist.primaryCategory || '').toLowerCase().includes(q) ||
        artist.artistTypeLabel.toLowerCase().includes(q)
      );
    });
  }, [eligibleArtistDirectory, artistSearchQuery, artistTypeFilter]);

  const loadArtForms = useCallback(async () => {
    setLoading(true);
    try {
      const res = await artopediaCmsApi.getAdminArtForms();
      setArtForms(res.artForms || []);
    } catch (err: any) {
      onError(err?.message || 'Unable to load Artopedia art forms.');
    } finally {
      setLoading(false);
    }
  }, [onError]);

  const loadImportHistory = useCallback(async () => {
    try {
      const res = await artopediaCmsApi.getCountryJsonImportHistory();
      setImportHistory(res.history || []);
    } catch {
      // Non-blocking fallback to batch IDs present on artForms
    }
  }, []);

  const loadComplaints = useCallback(async () => {
    setLoadingComplaints(true);
    try {
      const res = await artopediaCmsApi.getAdminCopyrightComplaints();
      setComplaints(res.complaints || []);
    } catch {
      // Non-blocking
    } finally {
      setLoadingComplaints(false);
    }
  }, []);

  useEffect(() => {
    if (initialArtForms) {
      setArtForms(initialArtForms);
      setLoading(false);
    } else {
      loadArtForms();
    }
  }, [initialArtForms, loadArtForms]);

  useEffect(() => {
    if (initialImportHistory && initialImportHistory.length > 0) {
      setImportHistory(initialImportHistory);
    } else {
      loadImportHistory();
    }
  }, [initialImportHistory, loadImportHistory]);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  const sortedCountries = useMemo(
    () => [...ARTOPEDIA_COUNTRIES].sort((a, b) => a.commonName.localeCompare(b.commonName)),
    []
  );

  const filteredCountryPickerList = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return sortedCountries;
    return sortedCountries.filter(
      (c) => c.commonName.toLowerCase().includes(q) || c.iso2.toLowerCase().includes(q)
    );
  }, [countrySearch, sortedCountries]);

  const stats = useMemo(() => {
    const published = artForms.filter((a) => a.publicationStatus === 'published');
    const drafts = artForms.filter((a) => a.publicationStatus === 'draft');
    const imageRequired = artForms.filter(
      (a) =>
        resolveArtFormImageStatus(a, Boolean(runtimeFailedImages[a.id])) !== 'image_available'
    );
    const countrySet = new Set<string>();
    published.forEach((a) => a.countryIds.forEach((cid) => countrySet.add(cid)));
    return {
      total: artForms.length,
      published: published.length,
      drafts: drafts.length,
      imageRequired: imageRequired.length,
      countriesCovered: countrySet.size,
    };
  }, [artForms, runtimeFailedImages]);

  const importBatchOptions = useMemo(() => {
    const batchMap = new Map<
      string,
      { id: string; label: string; count: number; importedAt?: string }
    >();

    for (const batch of importHistory) {
      batchMap.set(batch.id, {
        id: batch.id,
        label: `${batch.countryFlag ? `${batch.countryFlag} ` : ''}${batch.batchName} (${batch.id})`,
        count: 0,
        importedAt: batch.importedAt,
      });
    }

    for (const item of artForms) {
      if (!item.importBatchId) continue;
      const existing = batchMap.get(item.importBatchId);
      if (existing) {
        existing.count += 1;
      } else {
        batchMap.set(item.importBatchId, {
          id: item.importBatchId,
          label: `Import Batch ${item.importBatchId}`,
          count: 1,
          importedAt: item.importedAt,
        });
      }
    }

    return Array.from(batchMap.values())
      .filter((b) => b.count > 0 || b.id === filterBatchId)
      .sort((a, b) =>
        (b.importedAt || '').localeCompare(a.importedAt || '') || a.id.localeCompare(b.id)
      );
  }, [artForms, importHistory, filterBatchId]);

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return artForms.filter((item) => {
      if (filterStatus !== 'all' && item.publicationStatus !== filterStatus) return false;
      if (filterContentType !== 'all' && resolveArtopediaContentType(item) !== filterContentType) {
        return false;
      }
      if (filterCountryId && !item.countryIds.includes(filterCountryId)) return false;
      if (filterDisciplineId && !item.disciplineIds.includes(filterDisciplineId as CreativeCategory)) {
        return false;
      }
      if (filterBatchId && item.importBatchId !== filterBatchId) {
        return false;
      }
      if (filterImageStatus !== 'all') {
        const currentImgStatus = resolveArtFormImageStatus(
          item,
          Boolean(runtimeFailedImages[item.id])
        );
        if (currentImgStatus !== filterImageStatus) return false;
      }
      if (q) {
        const hay = [
          item.name,
          ...(item.alternativeNames || []),
          item.shortDescription,
          item.importBatchId || '',
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    artForms,
    searchQuery,
    filterCountryId,
    filterDisciplineId,
    filterContentType,
    filterStatus,
    filterBatchId,
    filterImageStatus,
    runtimeFailedImages,
  ]);

  const handleExportJson = () => {
    const exportRecords = filteredList;
    if (exportRecords.length === 0) {
      onError('No matching records available to export.');
      return;
    }

    const selectedCountry = filterCountryId ? COUNTRY_RECORD_MAP[filterCountryId] : undefined;
    const inferredOriginCountryId =
      selectedCountry?.id || exportRecords[0]?.originCountryId || exportRecords[0]?.countryIds[0];
    const primaryCountry = inferredOriginCountryId
      ? COUNTRY_RECORD_MAP[inferredOriginCountryId]
      : undefined;

    const payload = {
      schema_version: '1.0',
      country: {
        name: (selectedCountry || primaryCountry)?.commonName || 'India',
        iso_code: (selectedCountry || primaryCountry)?.iso2 || 'IN',
      },
      dataset: {
        title: selectedCountry
          ? `Artopedia Catalogue — ${selectedCountry.commonName}`
          : 'Artopedia Catalogue Export',
        description: `Exported ${exportRecords.length} Artopedia record(s) with content_type classification.`,
        language: 'en',
        prepared_date: new Date().toISOString().slice(0, 10),
      },
      art_forms: exportRecords.map((item) => {
        const origin =
          (item.originCountryId ? COUNTRY_RECORD_MAP[item.originCountryId] : undefined) ||
          (item.countryIds[0] ? COUNTRY_RECORD_MAP[item.countryIds[0]] : undefined);
        const otherCountries = item.countryIds
          .filter((cid) => cid !== origin?.id)
          .map((cid) => COUNTRY_RECORD_MAP[cid]?.commonName)
          .filter(Boolean);

        return {
          art_form_name: item.name,
          content_type: resolveArtopediaContentType(item),
          alternative_names: item.alternativeNames || [],
          disciplines: item.disciplineIds,
          primary_country: origin?.commonName || primaryCountry?.commonName || 'India',
          other_countries: otherCountries,
          origin_region: item.regionalScopeNote || '',
          description: item.detailedDescription || item.shortDescription,
          short_description: item.shortDescription,
          ...(item.bodyContent
            ? {
                body_content: {
                  overview: item.bodyContent.overview || '',
                  how_it_looks: item.bodyContent.howItLooks || '',
                  materials_and_techniques: item.bodyContent.materialsAndTechniques || '',
                  themes_and_meaning: item.bodyContent.themesAndMeaning || '',
                  regional_context: item.bodyContent.regionalContext || '',
                  learning_note: item.bodyContent.learningNote || '',
                },
              }
            : {}),
          visual_characteristics: item.visualCharacteristics?.summary || '',
          materials_and_techniques: item.materialsAndTechniques || '',
          cultural_significance: item.culturalAndHistoricalContext || '',
          regional_variations: item.regionalVariations || '',
          cover_image: {
            url: item.coverImage || '',
            alt_text: item.coverImageAlt || item.name,
          },
          gallery_images: (item.galleryImages || []).map((g) => ({
            url: g.url,
            caption: g.caption || '',
            alt_text: g.altText || '',
          })),
          references: (item.sourceReferences || []).map((r) => ({
            title: r.title,
            author_or_institution: r.authorOrInstitution || '',
            year: r.year || '',
            url: r.url || '',
            notes: r.notes || '',
          })),
          associated_artist_ids: item.associatedArtistIds || [],
          status: item.publicationStatus,
        };
      }),
    };

    const jsonString = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const countrySuffix = selectedCountry ? `-${selectedCountry.iso2}` : '';
    link.download = `artopedia-export${countrySuffix}-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    onSuccess(
      `Exported ${exportRecords.length} record(s) to JSON (including content_type and associated_artist_ids).`
    );
  };

  const openCreateForm = () => {
    setForm(emptyFormState());
    setCountrySearch('');
    setArtistSearchQuery('');
    setArtistTypeFilter('all');
    setArtistPickerOpen(false);
    setEditorMode('edit');
  };

  const openEditForm = (record: ArtopediaArtFormRecord) => {
    setForm(recordToFormState(record));
    setCountrySearch('');
    setArtistSearchQuery('');
    setArtistTypeFilter('all');
    setArtistPickerOpen(false);
    setEditorMode('edit');
  };

  const toggleCountrySelection = (countryId: string) => {
    setForm((prev) => {
      const exists = prev.countryIds.includes(countryId);
      const nextIds = exists
        ? prev.countryIds.filter((id) => id !== countryId)
        : [...prev.countryIds, countryId];
      const nextOrigin =
        prev.originCountryId && nextIds.includes(prev.originCountryId)
          ? prev.originCountryId
          : nextIds[0] || '';
      return { ...prev, countryIds: nextIds, originCountryId: nextOrigin };
    });
  };

  const toggleDisciplineSelection = (disciplineId: CreativeCategory) => {
    setForm((prev) => {
      const exists = prev.disciplineIds.includes(disciplineId);
      const next = exists
        ? prev.disciplineIds.filter((id) => id !== disciplineId)
        : [...prev.disciplineIds, disciplineId];
      return { ...prev, disciplineIds: next };
    });
  };

  const handleUploadCoverImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setForm((p) => ({
        ...p,
        imageStatus: 'image_upload_failed',
        imageUploadError: 'Please upload a JPEG, PNG, or WebP image file.',
      }));
      onError('Please upload a JPEG, PNG, or WebP image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setForm((p) => ({
        ...p,
        imageStatus: 'image_upload_failed',
        imageUploadError: 'Image must be under 5 MB.',
      }));
      onError('Image must be under 5 MB.');
      return;
    }
    try {
      setUploadingCover(true);
      const dataUrl = await readFileAsDataUrl(file);
      const res = await artopediaCmsApi.uploadMedia({
        dataUrl,
        fileName: file.name,
        category: 'artwork_image',
        caption: form.name.trim() || file.name,
        creatorOrPhotographer: form.imageCreator.trim() || undefined,
        copyrightOwner: form.imageCreator.trim() || 'Rights Holder (See Record)',
        licenceType: form.imageUsageStatus
          ? ARTOPEDIA_IMAGE_USAGE_STATUS_LABELS[form.imageUsageStatus]
          : ARTOPEDIA_IMAGE_USAGE_STATUS_LABELS.copyright_status_unknown,
        permissionStatus: 'pending_clearance',
        altText: form.coverImageAlt.trim() || `${form.name.trim() || 'Art form'} representative image`,
      });
      setForm((prev) => ({
        ...prev,
        coverImage: res.asset.url,
        coverImageAlt: prev.coverImageAlt || res.asset.altText || prev.name,
        imageStatus: 'image_available',
        imageUploadError: undefined,
      }));
      onSuccess('Cover image uploaded and attached.');
    } catch (err: any) {
      const errMsg = err?.message || 'Failed to upload cover image.';
      setForm((prev) => ({
        ...prev,
        imageStatus: 'image_upload_failed',
        imageUploadError: errMsg,
      }));
      onError(errMsg);
    } finally {
      setUploadingCover(false);
    }
  };

  const handleUploadGalleryImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      onError('Please upload a JPEG, PNG, or WebP image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      onError('Gallery image must be under 5 MB.');
      return;
    }
    try {
      setUploadingGallery(true);
      const dataUrl = await readFileAsDataUrl(file);
      const res = await artopediaCmsApi.uploadMedia({
        dataUrl,
        fileName: file.name,
        category: 'artwork_image',
        caption: `${form.name.trim() || 'Art form'} gallery visual`,
        copyrightOwner: 'Rights Holder (See Record)',
        licenceType: ARTOPEDIA_IMAGE_USAGE_STATUS_LABELS.copyright_status_unknown,
        permissionStatus: 'pending_clearance',
        altText: `${form.name.trim() || 'Art form'} visual example`,
      });
      setForm((prev) => ({
        ...prev,
        galleryImages: [
          ...prev.galleryImages,
          {
            id: res.asset.id || `gal-${Date.now()}`,
            url: res.asset.url,
            caption: file.name.replace(/\.[^.]+$/, ''),
            altText: res.asset.altText || form.name.trim(),
          },
        ],
      }));
      onSuccess('Additional image uploaded to gallery.');
    } catch (err: any) {
      onError(err?.message || 'Failed to upload gallery image.');
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleRowUploadCoverImage = async (
    record: ArtopediaArtFormRecord,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const markUploadFailed = async (reason: string) => {
      try {
        const failedRes = await artopediaCmsApi.updateAdminArtFormImages(record.id, {
          imageStatus: 'image_upload_failed',
          imageUploadError: reason,
        });
        setArtForms((prev) =>
          prev.map((item) => (item.id === record.id ? failedRes.artForm : item))
        );
      } catch {
        setArtForms((prev) =>
          prev.map((item) =>
            item.id === record.id
              ? { ...item, imageStatus: 'image_upload_failed', imageUploadError: reason }
              : item
          )
        );
      }
      onError(reason);
    };

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      await markUploadFailed('Please upload a JPEG, PNG, or WebP image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      await markUploadFailed('Image must be under 5 MB.');
      return;
    }

    try {
      setRowImageBusy({ recordId: record.id, mode: 'cover' });
      const dataUrl = await readFileAsDataUrl(file);
      const uploaded = await artopediaCmsApi.uploadMedia({
        dataUrl,
        fileName: file.name,
        category: 'artwork_image',
        caption: `${record.name} representative visual`,
        copyrightOwner: 'Rights Holder (See Record)',
        licenceType: ARTOPEDIA_IMAGE_USAGE_STATUS_LABELS.copyright_status_unknown,
        permissionStatus: 'pending_clearance',
        altText: record.coverImageAlt || `${record.name} representative artwork`,
      });

      const updated = await artopediaCmsApi.updateAdminArtFormImages(record.id, {
        coverImage: uploaded.asset.url,
        coverImageAlt: record.coverImageAlt || uploaded.asset.altText || `${record.name} artwork`,
        imageStatus: 'image_available',
      });

      setRuntimeFailedImages((prev) => {
        if (!prev[record.id]) return prev;
        const copy = { ...prev };
        delete copy[record.id];
        return copy;
      });
      setArtForms((prev) =>
        prev.map((item) => (item.id === record.id ? updated.artForm : item))
      );
      await onRefreshState();
      onSuccess(
        `Cover image uploaded for "${record.name}" (${
          record.publicationStatus === 'draft' ? 'saved as Draft' : 'existing status preserved'
        }).`
      );
    } catch (err: any) {
      await markUploadFailed(err?.message || `Image upload failed for "${record.name}".`);
    } finally {
      setRowImageBusy(null);
    }
  };

  const handleRowUploadGalleryImages = async (
    record: ArtopediaArtFormRecord,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    for (const file of files) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        onError(`"${file.name}" is not a JPEG, PNG, or WebP image.`);
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        onError(`"${file.name}" exceeds the 5 MB image limit.`);
        return;
      }
    }

    try {
      setRowImageBusy({ recordId: record.id, mode: 'gallery' });
      const additions: Array<{ id?: string; url: string; caption?: string; altText?: string }> = [];
      for (const file of files.slice(0, 6)) {
        const dataUrl = await readFileAsDataUrl(file);
        const res = await artopediaCmsApi.uploadMedia({
          dataUrl,
          fileName: file.name,
          category: 'artwork_image',
          caption: `${record.name} gallery visual`,
          copyrightOwner: 'Rights Holder (See Record)',
          licenceType: ARTOPEDIA_IMAGE_USAGE_STATUS_LABELS.copyright_status_unknown,
          permissionStatus: 'pending_clearance',
          altText: `${record.name} visual example`,
        });
        additions.push({
          id: res.asset.id || `gal-${Date.now()}-${additions.length + 1}`,
          url: res.asset.url,
          caption: file.name.replace(/\.[^.]+$/, ''),
          altText: res.asset.altText || `${record.name} visual example`,
        });
      }

      const updated = await artopediaCmsApi.updateAdminArtFormImages(record.id, {
        appendGalleryImages: additions,
      });
      setArtForms((prev) =>
        prev.map((item) => (item.id === record.id ? updated.artForm : item))
      );
      await onRefreshState();
      onSuccess(
        `Added ${additions.length} gallery image${additions.length === 1 ? '' : 's'} to "${record.name}".`
      );
    } catch (err: any) {
      onError(err?.message || `Failed to upload gallery image(s) for "${record.name}".`);
    } finally {
      setRowImageBusy(null);
    }
  };

  const handleAddReference = () => {
    if (!newRefTitle.trim()) return;
    setForm((prev) => ({
      ...prev,
      sourceReferences: [
        ...prev.sourceReferences,
        {
          id: `ref-${Date.now()}-${prev.sourceReferences.length + 1}`,
          title: newRefTitle.trim(),
          authorOrInstitution: newRefInstitution.trim() || undefined,
          year: newRefYear.trim() || undefined,
          url: newRefUrl.trim() || undefined,
        },
      ],
    }));
    setNewRefTitle('');
    setNewRefInstitution('');
    setNewRefYear('');
    setNewRefUrl('');
  };

  const handleSave = async (targetStatus: ArtopediaArtFormStatus) => {
    if (!form.name.trim()) {
      onError('Art-form name is required.');
      return;
    }
    if (form.countryIds.length === 0) {
      onError('Please select at least one associated country.');
      return;
    }
    if (form.disciplineIds.length === 0) {
      onError('Please select at least one ArtistOcean Art Discipline.');
      return;
    }
    if (!form.shortDescription.trim()) {
      onError('A short description is required.');
      return;
    }

    try {
      setSaving(true);
      const alternativeNames = form.alternativeNamesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const cleanCover = form.coverImage.trim();
      const computedStatus: ArtopediaRecordImageStatus =
        form.imageStatus === 'image_upload_failed'
          ? 'image_upload_failed'
          : !cleanCover || cleanCover === 'plate:custom-archive'
          ? 'image_required'
          : 'image_available';

      const hasAttributionInput = Boolean(
        cleanCover &&
          (form.imageUsageStatus ||
            form.imageSourceUrl.trim() ||
            form.imageSourceWebsite.trim() ||
            form.imageCreator.trim() ||
            form.imageLicence.trim() ||
            form.imageAttributionText.trim())
      );

      if (
        hasAttributionInput &&
        form.imageUsageStatus === 'copyright_status_unknown' &&
        !form.acknowledgeUnknownCopyright
      ) {
        onError(
          'Please acknowledge the Copyright Status Unknown educational reference notice before saving.'
        );
        setSaving(false);
        return;
      }

      const payload: Partial<ArtopediaArtFormRecord> & {
        id?: string;
        acknowledgeUnknownCopyright?: boolean;
      } = {
        id: form.id,
        name: form.name.trim(),
        content_type: form.content_type,
        alternativeNames,
        originCountryId: form.originCountryId || form.countryIds[0],
        countryIds: form.countryIds,
        regionalScopeNote: form.regionalScopeNote.trim() || undefined,
        disciplineIds: form.disciplineIds,
        shortDescription: form.shortDescription.trim(),
        detailedDescription: form.detailedDescription.trim() || form.shortDescription.trim(),
        coverImage: cleanCover,
        coverImageAlt: form.coverImageAlt.trim() || `${form.name.trim()} artwork`,
        imageStatus: computedStatus,
        imageUploadError: computedStatus === 'image_upload_failed' ? form.imageUploadError : undefined,
        ...(hasAttributionInput
          ? {
              coverImageAttribution: {
                usageStatus: form.imageUsageStatus || undefined,
                sourceUrl: form.imageSourceUrl.trim() || undefined,
                sourceWebsite: form.imageSourceWebsite.trim() || undefined,
                creator: form.imageCreator.trim() || undefined,
                licence: form.imageLicence.trim() || undefined,
                attributionText: form.imageAttributionText.trim() || undefined,
                rightsStatus:
                  form.imageUsageStatus === 'copyright_status_unknown' ||
                  form.imageUsageStatus === 'permission_pending' ||
                  !form.imageUsageStatus
                    ? 'unverified'
                    : 'verified',
              },
              acknowledgeUnknownCopyright: form.acknowledgeUnknownCopyright,
            }
          : {}),
        galleryImages: form.galleryImages,
        visualCharacteristics: {
          summary: form.visualSummary.trim(),
          coloursAndPatterns: form.coloursAndPatterns.trim(),
          shapesAndComposition: form.shapesAndComposition.trim(),
          materialsAndStyle: form.materialsAndStyle.trim(),
        },
        materialsAndTechniques: form.materialsAndTechniques.trim(),
        culturalAndHistoricalContext: form.culturalAndHistoricalContext.trim(),
        regionalVariations: form.regionalVariations.trim() || undefined,
        bodyContent: form.bodyContent,
        relatedArtFormIds: form.relatedArtFormIds,
        associatedArtistIds: form.associatedArtistIds,
        sourceReferences: form.sourceReferences,
        publicationStatus: targetStatus,
      };

      const res = await artopediaCmsApi.saveAdminArtForm(payload);
      await loadArtForms();
      await onRefreshState();
      setEditorMode('list');
      onSuccess(
        targetStatus === 'published'
          ? `"${res.artForm.name}" saved and published to Artopedia.`
          : `"${res.artForm.name}" saved as Draft.`
      );
    } catch (err: any) {
      onError(err?.message || 'Unable to save art form.');
    } finally {
      setSaving(false);
    }
  };

  const handleImageFinderUpdated = async (updated: ArtopediaArtFormRecord, message: string) => {
    setRuntimeFailedImages((prev) => {
      if (!prev[updated.id]) return prev;
      const copy = { ...prev };
      delete copy[updated.id];
      return copy;
    });
    setArtForms((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    if (form.id === updated.id) {
      const attr = updated.coverImageAttribution;
      setForm((prev) => ({
        ...prev,
        coverImage: updated.coverImage,
        coverImageAlt: updated.coverImageAlt,
        imageUsageStatus: attr?.usageStatus || '',
        imageSourceUrl: attr?.sourceUrl || '',
        imageSourceWebsite: attr?.sourceWebsite || '',
        imageCreator: attr?.creator || '',
        imageLicence: attr?.licence || '',
        imageAttributionText: attr?.attributionText || '',
        acknowledgeUnknownCopyright: Boolean(attr?.unknownRightsAcknowledgedAt),
        galleryImages: (updated.galleryImages || []).map((g) => ({ ...g })),
        imageStatus: resolveArtFormImageStatus(updated),
        imageUploadError: undefined,
      }));
    }
    if (imageFinderComplaintId) {
      const targetComplaintId = imageFinderComplaintId;
      setImageFinderComplaintId(null);
      try {
        await artopediaCmsApi.updateAdminCopyrightComplaint(targetComplaintId, {
          status: 'image_replaced',
          resolutionNote: `Cover image replaced via Find Images for "${updated.name}".`,
        });
        await loadComplaints();
      } catch {
        // Non-blocking
      }
    }
    await onRefreshState();
    onSuccess(message);
  };

  const handleToggleStatus = async (record: ArtopediaArtFormRecord, confirmedUnverified = false) => {
    const nextStatus: ArtopediaArtFormStatus =
      record.publicationStatus === 'published' ? 'draft' : 'published';
    if (
      nextStatus === 'published' &&
      record.coverImageAttribution?.rightsStatus === 'unverified' &&
      !confirmedUnverified
    ) {
      setConfirmUnverifiedPublishId(record.id);
      return;
    }
    setConfirmUnverifiedPublishId(null);
    try {
      setBusyId(record.id);
      await artopediaCmsApi.setAdminArtFormStatus(record.id, nextStatus);
      await loadArtForms();
      await onRefreshState();
      onSuccess(
        nextStatus === 'published'
          ? `"${record.name}" is now Published on Artopedia.`
          : `"${record.name}" moved to Draft.`
      );
    } catch (err: any) {
      onError(err?.message || 'Failed to update status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (record: ArtopediaArtFormRecord) => {
    try {
      setBusyId(record.id);
      await artopediaCmsApi.deleteAdminArtForm(record.id);
      await loadArtForms();
      await onRefreshState();
      onSuccess(`Deleted "${record.name}".`);
    } catch (err: any) {
      onError(err?.message || 'Failed to delete art form.');
    } finally {
      setBusyId(null);
    }
  };

  // =========================================================================
  // ADD / EDIT ART FORM EDITOR VIEW
  // =========================================================================
  if (editorMode === 'edit') {
    const otherArtForms = artForms.filter((a) => a.id !== form.id);

    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {form.id ? `Edit Art Form — ${form.name}` : 'Add New Art Form'}
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Associate each art form with one or more countries and ArtistOcean&apos;s existing Art
              Disciplines.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEditorMode('list')}
            className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            Back to List
          </button>
        </div>

        {/* 1. Core Identity & Content Type */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {form.content_type === 'CREATIVE_FIELD'
                ? 'Creative Field Name *'
                : 'Art Form Name *'}
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder={
                form.content_type === 'CREATIVE_FIELD'
                  ? 'e.g. Graphic Design, Architectural Illustration, Textile Design'
                  : 'e.g. Kathakali, Gond Painting, Pottery of Khurja'
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#0B1E38]"
            />
          </div>
          <div>
            <label
              htmlFor="artopedia-content-type-select"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Content Type *
            </label>
            <select
              id="artopedia-content-type-select"
              value={form.content_type}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  content_type:
                    e.target.value === 'CREATIVE_FIELD' ? 'CREATIVE_FIELD' : 'ART_FORM',
                }))
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#0B1E38]"
            >
              <option value="ART_FORM">ART_FORM — Art Form</option>
              <option value="CREATIVE_FIELD">CREATIVE_FIELD — Creative Field</option>
            </select>
            <p className="text-[11px] text-slate-500 mt-1">
              Use Creative Field for creative practices and specialisations, not individual artists.
            </p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Alternative / Local Names (comma-separated)
            </label>
            <input
              type="text"
              value={form.alternativeNamesText}
              onChange={(e) => setForm((p) => ({ ...p, alternativeNamesText: e.target.value }))}
              placeholder="e.g. Mithila Art, Maithil Painting"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#0B1E38]"
            />
          </div>
        </div>

        {/* 2. Countries & Origin */}
        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-bold text-slate-800">
              Associated Countries * ({form.countryIds.length} selected)
            </label>
            <input
              type="text"
              value={countrySearch}
              onChange={(e) => setCountrySearch(e.target.value)}
              placeholder="Search country…"
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900 w-48 focus:outline-none focus:border-[#0B1E38]"
            />
          </div>

          {form.countryIds.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-500 font-medium">Selected:</span>
              {form.countryIds.map((cid) => {
                const c = COUNTRY_RECORD_MAP[cid];
                if (!c) return null;
                return (
                  <button
                    key={cid}
                    type="button"
                    onClick={() => toggleCountrySelection(cid)}
                    className="inline-flex items-center gap-1 rounded border border-[#0B1E38]/30 bg-white px-2 py-1 text-xs font-medium text-[#0B1E38] hover:bg-red-50 hover:border-red-300 cursor-pointer"
                  >
                    <span>{c.flag} {c.commonName}</span>
                    <X className="h-3 w-3 text-slate-400" />
                  </button>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1.5 max-h-44 overflow-y-auto border border-slate-200 bg-white rounded-lg p-2">
            {filteredCountryPickerList.map((country) => {
              const checked = form.countryIds.includes(country.id);
              return (
                <label
                  key={country.id}
                  className={`flex items-center gap-2 rounded px-2 py-1.5 text-xs cursor-pointer ${
                    checked ? 'bg-[#0B1E38]/5 font-semibold text-[#0B1E38]' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCountrySelection(country.id)}
                    className="accent-[#0B1E38]"
                  />
                  <span className="truncate">{country.flag} {country.commonName}</span>
                </label>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Primary / Origin Country
              </label>
              <select
                value={form.originCountryId}
                onChange={(e) => setForm((p) => ({ ...p, originCountryId: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
              >
                <option value="">None specified</option>
                {form.countryIds.map((cid) => {
                  const c = COUNTRY_RECORD_MAP[cid];
                  return c ? (
                    <option key={cid} value={cid}>
                      {c.flag} {c.commonName}
                    </option>
                  ) : null;
                })}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Regional Origin vs Cross-Border Practice Note (optional)
              </label>
              <input
                type="text"
                value={form.regionalScopeNote}
                onChange={(e) => setForm((p) => ({ ...p, regionalScopeNote: e.target.value }))}
                placeholder="e.g. Originated in Mithila (Bihar & southern Nepal)"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
              />
            </div>
          </div>
        </div>

        {/* 3. Existing ArtistOcean Art Disciplines */}
        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
          <div className="text-xs font-bold text-slate-800">
            ArtistOcean Art Disciplines * (reused directly from ArtistOcean master list)
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {AO_ART_DISCIPLINES.map((d) => {
              const checked = form.disciplineIds.includes(d.id);
              return (
                <label
                  key={d.id}
                  className={`flex items-start gap-2 rounded-lg border px-2.5 py-2 text-xs cursor-pointer transition-colors ${
                    checked
                      ? 'border-[#0B1E38] bg-white font-semibold text-[#0B1E38]'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleDisciplineSelection(d.id)}
                    className="mt-0.5 accent-[#0B1E38]"
                  />
                  <div>
                    <div>{d.name}</div>
                    <div className="text-[11px] font-normal text-slate-500">{d.subtitle}</div>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        {/* 4. Cover Image & Gallery Upload */}
        <div className="rounded-lg border border-slate-200 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold text-slate-900">Representative Visuals</div>
            {(() => {
              const editImgStatus = resolveArtFormImageStatus({
                coverImage: form.coverImage,
                imageStatus: form.imageStatus,
              });
              return (
                <span
                  className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold border ${
                    editImgStatus === 'image_available'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : editImgStatus === 'image_upload_failed'
                      ? 'border-red-200 bg-red-50 text-red-800'
                      : 'border-amber-200 bg-amber-50 text-amber-800'
                  }`}
                >
                  {editImgStatus === 'image_available'
                    ? 'Image Available'
                    : editImgStatus === 'image_upload_failed'
                    ? 'Image Upload Failed'
                    : 'Image Required'}
                </span>
              );
            })()}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <div className="md:col-span-4 aspect-[4/3] rounded-lg overflow-hidden border border-slate-200 bg-[#ECE8E0]">
              <ArtopediaArtFormMedia
                src={form.coverImage}
                alt={form.coverImageAlt || form.name || 'Preview'}
                title={form.name || 'Cover Preview'}
                onLoadError={() =>
                  setForm((p) => ({
                    ...p,
                    imageStatus: 'image_upload_failed',
                    imageUploadError: 'Preview failed to load the supplied image URL.',
                  }))
                }
                onLoadSuccess={() =>
                  setForm((p) => ({
                    ...p,
                    imageStatus: 'image_available',
                    imageUploadError: undefined,
                  }))
                }
              />
            </div>
            <div className="md:col-span-8 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {form.id && (
                  <button
                    type="button"
                    onClick={() => {
                      const currentRecord = artForms.find((a) => a.id === form.id);
                      if (currentRecord) setImageFinderRecord(currentRecord);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#0E7490] bg-cyan-50 hover:bg-cyan-100 px-3 py-2 text-xs font-semibold text-[#0E7490] cursor-pointer"
                  >
                    <Search className="h-3.5 w-3.5" />
                    <span>Find Images</span>
                  </button>
                )}
                <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-3 py-2 text-xs font-semibold text-white cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploadingCover ? 'Uploading…' : 'Upload Image (JPEG/PNG/WebP)'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleUploadCoverImage}
                    disabled={uploadingCover}
                    className="hidden"
                  />
                </label>
                {form.coverImage && (
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        coverImage: '',
                        imageStatus: 'image_required',
                        imageUploadError: undefined,
                      }))
                    }
                    className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    Clear Cover
                  </button>
                )}
                <span className="text-xs text-slate-500">or pick a built-in specimen / enter URL</span>
              </div>
              {(() => {
                const activeEditRecord = form.id ? artForms.find((a) => a.id === form.id) : undefined;
                const attr =
                  activeEditRecord && activeEditRecord.coverImage === form.coverImage
                    ? activeEditRecord.coverImageAttribution
                    : undefined;
                if (!attr) return null;
                return (
                  <div
                    className={`rounded-lg border px-3 py-2 text-[11px] space-y-1 ${
                      attr.rightsStatus === 'unverified'
                        ? 'border-amber-300 bg-amber-50 text-amber-900'
                        : 'border-slate-200 bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      {attr.rightsStatus === 'unverified' && (
                        <span className="inline-flex items-center gap-1 font-bold text-amber-900">
                          <ShieldAlert className="h-3.5 w-3.5" />
                          <span>Usage Rights Unverified</span>
                        </span>
                      )}
                      {attr.creator && <span>Creator: {attr.creator}</span>}
                      {attr.licence && <span>· Licence: {attr.licence}</span>}
                      {attr.sourceUrl && (
                        <a
                          href={attr.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-0.5 font-semibold text-[#0E7490] hover:underline"
                        >
                          <span>Source</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })()}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Image Path / URL
                  </label>
                  <input
                    type="text"
                    value={form.coverImage}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm((p) => ({
                        ...p,
                        coverImage: val,
                        imageStatus: val.trim() ? 'image_available' : 'image_required',
                        imageUploadError: undefined,
                      }));
                    }}
                    placeholder="Upload an image or paste https://… URL"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Select Starter Illustration / Plate
                  </label>
                  <select
                    value={
                      STARTER_COVER_OPTIONS.some((o) => o.value === form.coverImage)
                        ? form.coverImage
                        : ''
                    }
                    onChange={(e) => {
                      if (e.target.value)
                        setForm((p) => ({
                          ...p,
                          coverImage: e.target.value,
                          imageStatus: 'image_available',
                          imageUploadError: undefined,
                        }));
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900"
                  >
                    <option value="">Custom uploaded / external URL</option>
                    {STARTER_COVER_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Image Alt Text (Accessibility)
                </label>
                <input
                  type="text"
                  value={form.coverImageAlt}
                  onChange={(e) => setForm((p) => ({ ...p, coverImageAlt: e.target.value }))}
                  placeholder="Descriptive alt text showing the artwork style, medium, and colours"
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900"
                />
              </div>

              {/* Image Source & Copyright / Licence Status */}
              <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-3 space-y-2.5">
                <div className="text-xs font-bold text-slate-800">
                  Image Source Information &amp; Copyright / Licence Status
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Copyright or Licence Status
                    </label>
                    <select
                      value={form.imageUsageStatus}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          imageUsageStatus: e.target.value as ArtopediaImageUsageStatus | '',
                          acknowledgeUnknownCopyright:
                            e.target.value === 'copyright_status_unknown'
                              ? false
                              : p.acknowledgeUnknownCopyright,
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                    >
                      <option value="">Not specified</option>
                      {IMAGE_USAGE_STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {ARTOPEDIA_IMAGE_USAGE_STATUS_LABELS[opt]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Image Source URL
                    </label>
                    <input
                      type="url"
                      value={form.imageSourceUrl}
                      onChange={(e) => setForm((p) => ({ ...p, imageSourceUrl: e.target.value }))}
                      placeholder="https://…"
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Original Creator (if known)
                    </label>
                    <input
                      type="text"
                      value={form.imageCreator}
                      onChange={(e) => setForm((p) => ({ ...p, imageCreator: e.target.value }))}
                      placeholder="Leave blank if unknown"
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Source Website
                    </label>
                    <input
                      type="text"
                      value={form.imageSourceWebsite}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, imageSourceWebsite: e.target.value }))
                      }
                      placeholder="e.g. commons.wikimedia.org"
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Attribution Text (if available)
                    </label>
                    <input
                      type="text"
                      value={form.imageAttributionText}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, imageAttributionText: e.target.value }))
                      }
                      placeholder="Optional credit line displayed with the image"
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                    />
                  </div>
                </div>

                {form.imageUsageStatus === 'copyright_status_unknown' && (
                  <div className="rounded-lg border border-amber-300 bg-amber-50 p-2.5 space-y-1.5 text-xs text-amber-950">
                    <p className="leading-relaxed">{ARTOPEDIA_UNKNOWN_COPYRIGHT_CONFIRMATION}</p>
                    <label className="flex items-center gap-2 font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.acknowledgeUnknownCopyright}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            acknowledgeUnknownCopyright: e.target.checked,
                          }))
                        }
                        className="accent-[#0B1E38]"
                      />
                      <span>
                        I acknowledge this notice and confirm this image is appropriate for
                        educational reference use.
                      </span>
                    </label>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Gallery images */}
          <div className="border-t border-slate-200 pt-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                Additional Gallery Images ({form.galleryImages.length})
              </span>
              <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 cursor-pointer">
                <ImagePlus className="h-3.5 w-3.5" />
                <span>{uploadingGallery ? 'Uploading…' : 'Add Gallery Image'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleUploadGalleryImage}
                  disabled={uploadingGallery}
                  className="hidden"
                />
              </label>
            </div>
            {form.galleryImages.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {form.galleryImages.map((img, idx) => (
                  <div key={img.id || idx} className="rounded-lg border border-slate-200 p-2 space-y-1.5 bg-slate-50">
                    <div className="aspect-[4/3] rounded overflow-hidden bg-white">
                      <ArtopediaArtFormMedia
                        src={img.url}
                        alt={img.altText || img.caption || form.name}
                        title={img.caption || form.name}
                      />
                    </div>
                    <input
                      type="text"
                      value={img.caption || ''}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          galleryImages: p.galleryImages.map((item, i) =>
                            i === idx ? { ...item, caption: e.target.value } : item
                          ),
                        }))
                      }
                      placeholder="Caption"
                      className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-[11px]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          galleryImages: p.galleryImages.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-[11px] font-semibold text-red-700 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 5. Descriptions & Educational Content */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Short Informative Description * (shown on discovery cards)
            </label>
            <textarea
              rows={2}
              value={form.shortDescription}
              onChange={(e) => setForm((p) => ({ ...p, shortDescription: e.target.value }))}
              placeholder="Concise 1–2 sentence overview of what makes this art form distinctive."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#0B1E38]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Detailed Overview
            </label>
            <textarea
              rows={4}
              value={form.detailedDescription}
              onChange={(e) => setForm((p) => ({ ...p, detailedDescription: e.target.value }))}
              placeholder="Accessible cultural overview introducing visitors to this art form."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#0B1E38]"
            />
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 space-y-3">
            <div className="text-xs font-bold text-slate-800">What It Looks Like (Visual Guide)</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Visual Summary
                </label>
                <textarea
                  rows={2}
                  value={form.visualSummary}
                  onChange={(e) => setForm((p) => ({ ...p, visualSummary: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Colours & Patterns
                </label>
                <textarea
                  rows={2}
                  value={form.coloursAndPatterns}
                  onChange={(e) => setForm((p) => ({ ...p, coloursAndPatterns: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Shapes & Composition
                </label>
                <textarea
                  rows={2}
                  value={form.shapesAndComposition}
                  onChange={(e) => setForm((p) => ({ ...p, shapesAndComposition: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Visual Materials & Style
                </label>
                <textarea
                  rows={2}
                  value={form.materialsAndStyle}
                  onChange={(e) => setForm((p) => ({ ...p, materialsAndStyle: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Materials & Techniques (How it is made or performed)
              </label>
              <textarea
                rows={3}
                value={form.materialsAndTechniques}
                onChange={(e) => setForm((p) => ({ ...p, materialsAndTechniques: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Cultural & Historical Significance
              </label>
              <textarea
                rows={3}
                value={form.culturalAndHistoricalContext}
                onChange={(e) =>
                  setForm((p) => ({ ...p, culturalAndHistoricalContext: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Regional Variations (optional)
            </label>
            <textarea
              rows={2}
              value={form.regionalVariations}
              onChange={(e) => setForm((p) => ({ ...p, regionalVariations: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
            />
          </div>
        </div>

        {/* 6. Related Art Forms & References */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-lg border border-slate-200 p-4 space-y-2">
            <div className="text-xs font-bold text-slate-800">Related Art Forms (optional)</div>
            <div className="max-h-36 overflow-y-auto space-y-1">
              {otherArtForms.map((item) => {
                const checked = form.relatedArtFormIds.includes(item.id);
                return (
                  <label key={item.id} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setForm((p) => ({
                          ...p,
                          relatedArtFormIds: checked
                            ? p.relatedArtFormIds.filter((id) => id !== item.id)
                            : [...p.relatedArtFormIds, item.id],
                        }))
                      }
                      className="accent-[#0B1E38]"
                    />
                    <span className="truncate">{item.name}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 p-4 space-y-3">
            <div className="text-xs font-bold text-slate-800">
              Sources & References ({form.sourceReferences.length})
            </div>
            {form.sourceReferences.length > 0 && (
              <ul className="space-y-1.5 text-xs">
                {form.sourceReferences.map((ref) => (
                  <li
                    key={ref.id}
                    className="flex items-start justify-between gap-2 rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5"
                  >
                    <div>
                      <span className="font-semibold text-slate-900">{ref.title}</span>
                      {ref.authorOrInstitution && (
                        <span className="text-slate-600"> — {ref.authorOrInstitution}</span>
                      )}
                      {ref.year && <span className="text-slate-500"> ({ref.year})</span>}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          sourceReferences: p.sourceReferences.filter((r) => r.id !== ref.id),
                        }))
                      }
                      className="text-red-700 font-semibold hover:underline shrink-0 cursor-pointer"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <input
                type="text"
                value={newRefTitle}
                onChange={(e) => setNewRefTitle(e.target.value)}
                placeholder="Reference title *"
                className="rounded border border-slate-300 px-2.5 py-1.5 text-xs sm:col-span-2"
              />
              <input
                type="text"
                value={newRefInstitution}
                onChange={(e) => setNewRefInstitution(e.target.value)}
                placeholder="Author or institution"
                className="rounded border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                value={newRefYear}
                onChange={(e) => setNewRefYear(e.target.value)}
                placeholder="Year"
                className="rounded border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              <input
                type="url"
                value={newRefUrl}
                onChange={(e) => setNewRefUrl(e.target.value)}
                placeholder="https://… (optional)"
                className="rounded border border-slate-300 px-2.5 py-1.5 text-xs sm:col-span-2"
              />
              <button
                type="button"
                onClick={handleAddReference}
                className="sm:col-span-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 cursor-pointer"
              >
                + Add Reference
              </button>
            </div>
          </div>
        </div>

        {/* 7. Associated Artists (Existing ArtistOcean Profiles) */}
        <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <Users className="h-4 w-4 text-[#0E7490]" aria-hidden="true" />
                <span>Associated Artists ({form.associatedArtistIds.length})</span>
              </div>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Link existing ArtistOcean profiles (Art Professionals, Celebrities, and Art
                Students) to display on this{' '}
                {form.content_type === 'CREATIVE_FIELD' ? 'Creative Field' : 'Art Form'}&apos;s
                detail page. Removing an association does not affect the original profile.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setArtistPickerOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#0B1E38] bg-white hover:bg-[#0B1E38] hover:text-white px-3 py-1.5 text-xs font-semibold text-[#0B1E38] transition-colors cursor-pointer shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{artistPickerOpen ? 'Hide Artist Search' : 'Add Artists'}</span>
            </button>
          </div>

          {/* Selected Associated Artists */}
          {form.associatedArtistIds.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {form.associatedArtistIds.map((artistId) => {
                const profile = eligibleArtistById.get(artistId);
                const displayName = profile?.artistName || artistId;
                const initials = displayName
                  .split(/\s+/)
                  .map((p) => p[0])
                  .filter(Boolean)
                  .slice(0, 2)
                  .join('')
                  .toUpperCase();

                return (
                  <div
                    key={artistId}
                    className="flex items-center justify-between gap-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-slate-100 flex items-center justify-center">
                        {profile?.avatar ? (
                          <img
                            src={resolveSafeImageUrl(profile.avatar)}
                            alt={displayName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="text-[11px] font-bold text-[#0B1E38]">{initials}</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 truncate">
                          {displayName}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {profile
                            ? `${profile.artistTypeLabel}${
                                profile.primaryCategory ? ` · ${profile.primaryCategory}` : ''
                              }`
                            : 'Existing Profile ID'}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          associatedArtistIds: p.associatedArtistIds.filter((id) => id !== artistId),
                        }))
                      }
                      aria-label={`Remove ${displayName} association`}
                      className="text-[11px] font-semibold text-red-700 hover:underline shrink-0 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-xs text-slate-500">
              No artists associated yet. Click <strong>Add Artists</strong> to search existing
              ArtistOcean profiles.
            </div>
          )}

          {/* ArtistOcean Profile Search Picker */}
          {artistPickerOpen && (
            <div className="rounded-lg border border-slate-200 bg-white p-3.5 space-y-3">
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search
                    className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={artistSearchQuery}
                    onChange={(e) => setArtistSearchQuery(e.target.value)}
                    placeholder="Search ArtistOcean profiles by name, handle, or discipline…"
                    className="w-full rounded-lg border border-slate-300 pl-8 pr-8 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-[#0B1E38]"
                  />
                  {artistSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setArtistSearchQuery('')}
                      aria-label="Clear artist search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div
                  role="group"
                  aria-label="Filter ArtistOcean profiles by user type"
                  className="inline-flex rounded-lg border border-slate-300 bg-slate-50 p-0.5 shrink-0 overflow-x-auto"
                >
                  {(
                    [
                      { value: 'all', label: 'All Types' },
                      { value: 'Art Professional', label: 'Art Professionals' },
                      { value: 'Celebrity', label: 'Celebrities' },
                      { value: 'Art Student', label: 'Art Students' },
                    ] as const
                  ).map((opt) => {
                    const active = artistTypeFilter === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setArtistTypeFilter(opt.value)}
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#0B1E38] text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {filteredArtistSearchResults.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-500">
                    No matching ArtistOcean profiles found.
                  </div>
                ) : (
                  filteredArtistSearchResults.map((artist) => {
                    const isSelected = form.associatedArtistIds.includes(artist.id);
                    const initials = artist.artistName
                      .split(/\s+/)
                      .map((p) => p[0])
                      .filter(Boolean)
                      .slice(0, 2)
                      .join('')
                      .toUpperCase();

                    return (
                      <div
                        key={artist.id}
                        className={`flex items-center justify-between gap-3 px-3 py-2 text-xs ${
                          isSelected ? 'bg-slate-50' : 'hover:bg-slate-50/70'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-slate-100 flex items-center justify-center">
                            {artist.avatar ? (
                              <img
                                src={resolveSafeImageUrl(artist.avatar)}
                                alt={artist.artistName}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <span className="text-[11px] font-bold text-[#0B1E38]">
                                {initials}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-900 truncate">
                              {artist.artistName}
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                              <span
                                className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                  artist.artistTypeLabel === 'Celebrity'
                                    ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                    : artist.artistTypeLabel === 'Art Student'
                                    ? 'bg-cyan-50 text-[#0E7490] border border-cyan-200'
                                    : 'bg-slate-100 text-slate-700 border border-slate-200'
                                }`}
                              >
                                {artist.artistTypeLabel}
                              </span>
                              {artist.primaryCategory && <span>{artist.primaryCategory}</span>}
                              {artist.location && <span>· {artist.location}</span>}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              associatedArtistIds: isSelected
                                ? p.associatedArtistIds.filter((id) => id !== artist.id)
                                : [...p.associatedArtistIds, artist.id],
                            }))
                          }
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                            isSelected
                              ? 'border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-red-50 hover:text-red-700 hover:border-red-300'
                              : 'border border-[#0B1E38] bg-[#0B1E38] text-white hover:bg-[#132F55]'
                          }`}
                        >
                          {isSelected ? 'Added ✓' : '+ Add'}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Save Footer */}
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-4">
          <button
            type="button"
            disabled={saving}
            onClick={() => setEditorMode('list')}
            className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('draft')}
            className="rounded-lg border border-[#0B1E38] bg-white hover:bg-slate-50 px-4 py-2 text-xs font-semibold text-[#0B1E38] cursor-pointer disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save as Draft'}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('published')}
            className="rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-5 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
          >
            {saving ? 'Publishing…' : 'Save & Publish'}
          </button>
        </div>

        {imageFinderRecord && (
          <ArtopediaImageFinderModal
            record={imageFinderRecord}
            onClose={() => setImageFinderRecord(null)}
            onRecordUpdated={handleImageFinderUpdated}
            onError={onError}
          />
        )}
      </div>
    );
  }

  // =========================================================================
  // COUNTRY-WISE JSON IMPORT VIEW
  // =========================================================================
  if (editorMode === 'import') {
    return (
      <ArtopediaJsonImportPanel
        initialHistory={importHistory}
        initialTab={importInitialTab}
        onBackToList={() => setEditorMode('list')}
        onImportComplete={async () => {
          await Promise.all([loadArtForms(), loadImportHistory()]);
          await onRefreshState();
        }}
        onFilterDrafts={(batchId) => {
          setFilterStatus('draft');
          if (batchId) setFilterBatchId(batchId);
          setEditorMode('list');
        }}
        onSuccess={onSuccess}
        onError={onError}
      />
    );
  }

  // =========================================================================
  // COPYRIGHT REPORTS REVIEW VIEW
  // =========================================================================
  if (editorMode === 'complaints') {
    return (
      <>
        <ArtopediaCopyrightComplaintsPanel
          complaints={complaints}
          artForms={artForms}
          loading={loadingComplaints}
          onBackToList={() => setEditorMode('list')}
          onRefreshComplaints={loadComplaints}
          onRecordUpdated={handleImageFinderUpdated}
          onOpenFindImagesForComplaint={(record, complaintId) => {
            setImageFinderComplaintId(complaintId);
            setImageFinderRecord(record);
          }}
          onSuccess={onSuccess}
          onError={onError}
        />
        {imageFinderRecord && (
          <ArtopediaImageFinderModal
            record={imageFinderRecord}
            onClose={() => {
              setImageFinderRecord(null);
              setImageFinderComplaintId(null);
            }}
            onRecordUpdated={handleImageFinderUpdated}
            onError={onError}
          />
        )}
      </>
    );
  }

  const openComplaintsCount = complaints.filter(
    (c) => c.status === 'open' || c.status === 'under_review'
  ).length;

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
      filterCountryId ||
      filterDisciplineId ||
      filterContentType !== 'all' ||
      filterStatus !== 'all' ||
      filterImageStatus !== 'all' ||
      filterBatchId
  );

  // =========================================================================
  // ART FORMS MANAGEMENT LIST VIEW
  // =========================================================================
  return (
    <div className="space-y-5">
      {/* KPI Header Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Artopedia Art Forms Manager</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Add, edit, upload or find cover and gallery visuals, manage image source attribution
            and copyright reports, and publish entries tagged with ArtistOcean Art Disciplines.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {onOpenPublicEncyclopedia && (
            <button
              type="button"
              onClick={onOpenPublicEncyclopedia}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 cursor-pointer whitespace-nowrap"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Preview Public Discovery</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              loadComplaints();
              setEditorMode('complaints');
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap ${
              openComplaintsCount > 0
                ? 'border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900'
                : 'border-slate-300 bg-white hover:bg-slate-50 text-slate-800'
            }`}
          >
            <FileWarning className="h-3.5 w-3.5" />
            <span>
              Copyright Reports{openComplaintsCount > 0 ? ` (${openComplaintsCount})` : ''}
            </span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 cursor-pointer whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setImportInitialTab('import');
              setEditorMode('import');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#0E7490] bg-cyan-50 hover:bg-cyan-100 px-3.5 py-2 text-xs font-semibold text-[#0E7490] cursor-pointer whitespace-nowrap"
          >
            <FileJson className="h-3.5 w-3.5" />
            <span>Import Country Data (JSON)</span>
          </button>
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Art Form</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <button
          type="button"
          onClick={() => {
            setFilterStatus('all');
            setFilterImageStatus('all');
          }}
          className="text-left rounded-xl border border-slate-200 bg-white hover:border-slate-300 p-4 cursor-pointer"
        >
          <div className="text-xs text-slate-500">Total Art Forms</div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">{stats.total}</div>
        </button>
        <button
          type="button"
          onClick={() => setFilterStatus('published')}
          className="text-left rounded-xl border border-slate-200 bg-white hover:border-emerald-300 p-4 cursor-pointer"
        >
          <div className="text-xs text-slate-500">Published (Public)</div>
          <div className="text-2xl font-bold text-emerald-700 tabular-nums mt-1">
            {stats.published}
          </div>
        </button>
        <button
          type="button"
          onClick={() => setFilterStatus((prev) => (prev === 'draft' ? 'all' : 'draft'))}
          className={`text-left rounded-xl border p-4 cursor-pointer ${
            filterStatus === 'draft'
              ? 'border-amber-400 bg-amber-50/70'
              : 'border-slate-200 bg-white hover:border-amber-300'
          }`}
        >
          <div className="text-xs text-slate-500">Drafts (Hidden)</div>
          <div className="text-2xl font-bold text-amber-700 tabular-nums mt-1">{stats.drafts}</div>
        </button>
        <button
          type="button"
          onClick={() =>
            setFilterImageStatus((prev) => (prev === 'image_required' ? 'all' : 'image_required'))
          }
          className={`text-left rounded-xl border p-4 cursor-pointer ${
            filterImageStatus === 'image_required'
              ? 'border-amber-400 bg-amber-50/70'
              : 'border-slate-200 bg-white hover:border-amber-300'
          }`}
        >
          <div className="text-xs text-slate-500">Image Required</div>
          <div className="text-2xl font-bold text-amber-700 tabular-nums mt-1">
            {stats.imageRequired}
          </div>
        </button>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Countries Covered</div>
          <div className="text-2xl font-bold text-[#0E7490] tabular-nums mt-1">
            {stats.countriesCovered}
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search entries or batch…"
              className="w-full rounded-lg border border-slate-300 pl-8 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0B1E38]"
            />
          </div>
          <select
            value={filterContentType}
            onChange={(e) =>
              setFilterContentType(e.target.value as 'all' | ArtopediaContentType)
            }
            aria-label="Filter by Content Type"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
          >
            <option value="all">All Content Types</option>
            <option value="ART_FORM">Art Forms (ART_FORM)</option>
            <option value="CREATIVE_FIELD">Creative Fields (CREATIVE_FIELD)</option>
          </select>
          <select
            value={filterCountryId}
            onChange={(e) => setFilterCountryId(e.target.value)}
            aria-label="Filter by Country"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
          >
            <option value="">All Countries</option>
            {sortedCountries.map((c) => (
              <option key={c.id} value={c.id}>
                {c.flag} {c.commonName}
              </option>
            ))}
          </select>
          <select
            value={filterDisciplineId}
            onChange={(e) => setFilterDisciplineId(e.target.value)}
            aria-label="Filter by Art Discipline"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
          >
            <option value="">All AO Art Disciplines</option>
            {AO_ART_DISCIPLINES.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as 'all' | ArtopediaArtFormStatus)}
            aria-label="Filter by Publication Status"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
          >
            <option value="all">All Statuses</option>
            <option value="published">Published Only</option>
            <option value="draft">Drafts Only</option>
          </select>
          <select
            value={filterImageStatus}
            onChange={(e) =>
              setFilterImageStatus(e.target.value as 'all' | ArtopediaRecordImageStatus)
            }
            aria-label="Filter by Image Status"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
          >
            <option value="all">All Image States</option>
            <option value="image_required">Image Required</option>
            <option value="image_available">Image Available</option>
            <option value="image_upload_failed">Image Upload Failed</option>
          </select>
          <select
            value={filterBatchId}
            onChange={(e) => setFilterBatchId(e.target.value)}
            aria-label="Filter by Import Batch"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
          >
            <option value="">All Import Batches</option>
            {importBatchOptions.map((batch) => (
              <option key={batch.id} value={batch.id}>
                {batch.label} ({batch.count})
              </option>
            ))}
          </select>
        </div>

        {hasActiveFilters && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-600">
            <span>
              Showing <strong className="text-slate-900">{filteredList.length}</strong> of{' '}
              {artForms.length} entries
            </span>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setFilterCountryId('');
                setFilterDisciplineId('');
                setFilterContentType('all');
                setFilterStatus('all');
                setFilterImageStatus('all');
                setFilterBatchId('');
              }}
              className="rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>

      {/* Catalogue Table */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-500">Loading Artopedia catalogue…</div>
        ) : filteredList.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <div className="text-sm font-semibold text-slate-800">No matching art forms</div>
            <p className="text-xs text-slate-500">
              Clear your filters or click &ldquo;Add Art Form&rdquo; to create a new entry.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredList.map((item) => {
              const countryNames = item.countryIds
                .map((cid) => COUNTRY_RECORD_MAP[cid])
                .filter(Boolean)
                .map((c) => `${c.flag} ${c.commonName}`)
                .join(', ');
              const disciplineNames = item.disciplineIds
                .map((did) => getAoDisciplineRecord(did)?.name || did)
                .join(' · ');
              const isPublished = item.publicationStatus === 'published';
              const isBusy = busyId === item.id;
              const isUploadingRowCover =
                rowImageBusy?.recordId === item.id && rowImageBusy.mode === 'cover';
              const isUploadingRowGallery =
                rowImageBusy?.recordId === item.id && rowImageBusy.mode === 'gallery';
              const currentImageStatus = resolveArtFormImageStatus(
                item,
                Boolean(runtimeFailedImages[item.id])
              );
              const galleryCount = (item.galleryImages || []).length;

              return (
                <div
                  key={item.id}
                  className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="h-20 w-28 rounded-lg overflow-hidden border border-slate-200 bg-[#ECE8E0] shrink-0">
                      <ArtopediaArtFormMedia
                        src={item.coverImage}
                        alt={item.coverImageAlt}
                        title={item.name}
                        compact
                        onLoadError={() =>
                          setRuntimeFailedImages((prev) =>
                            prev[item.id] ? prev : { ...prev, [item.id]: true }
                          )
                        }
                        onLoadSuccess={() =>
                          setRuntimeFailedImages((prev) => {
                            if (!prev[item.id]) return prev;
                            const copy = { ...prev };
                            delete copy[item.id];
                            return copy;
                          })
                        }
                      />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-900">{item.name}</h3>
                        <span
                          className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${
                            resolveArtopediaContentType(item) === 'CREATIVE_FIELD'
                              ? 'border-[#0E7490]/30 bg-cyan-50 text-[#0E7490]'
                              : 'border-slate-200 bg-slate-50 text-slate-700'
                          }`}
                        >
                          {ARTOPEDIA_CONTENT_TYPE_LABELS[resolveArtopediaContentType(item)]}
                        </span>
                        <span
                          className={`text-[11px] font-semibold ${
                            isPublished ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {isPublished ? '· Published' : '· Draft'}
                        </span>
                        {currentImageStatus === 'image_available' && (
                          <span className="inline-flex items-center gap-1 rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                            <CheckCircle2 className="h-3 w-3" />
                            <span>Image Available</span>
                          </span>
                        )}
                        {currentImageStatus === 'image_required' && (
                          <span className="inline-flex items-center gap-1 rounded border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                            <ImageIcon className="h-3 w-3" />
                            <span>Image Required</span>
                          </span>
                        )}
                        {currentImageStatus === 'image_upload_failed' && (
                          <span className="inline-flex items-center gap-1 rounded border border-red-300 bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-800">
                            <AlertTriangle className="h-3 w-3" />
                            <span>Image Upload Failed</span>
                          </span>
                        )}
                        {currentImageStatus === 'image_available' &&
                          item.coverImageAttribution &&
                          (item.coverImageAttribution.usageStatus ||
                            item.coverImageAttribution.rightsStatus === 'unverified') && (
                            <span
                              className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-semibold ${
                                item.coverImageAttribution.rightsStatus === 'unverified'
                                  ? 'border-amber-300 bg-amber-50 text-amber-900'
                                  : 'border-slate-200 bg-slate-50 text-slate-700'
                              }`}
                              title={
                                item.coverImageAttribution.rightsNote ||
                                'Image copyright / usage status'
                              }
                            >
                              {item.coverImageAttribution.rightsStatus === 'unverified' && (
                                <ShieldAlert className="h-3 w-3" />
                              )}
                              <span>
                                {item.coverImageAttribution.usageStatus
                                  ? ARTOPEDIA_IMAGE_USAGE_STATUS_LABELS[
                                      item.coverImageAttribution.usageStatus
                                    ]
                                  : 'Copyright Status Unknown'}
                              </span>
                            </span>
                          )}
                        {galleryCount > 0 && (
                          <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                            Gallery ({galleryCount})
                          </span>
                        )}
                        {item.isSampleRecord && (
                          <span className="text-[11px] text-slate-400">· Starter Sample</span>
                        )}
                        {item.importBatchId && (
                          <button
                            type="button"
                            onClick={() => setFilterBatchId(item.importBatchId || '')}
                            className="text-[11px] font-mono text-[#0E7490] hover:underline cursor-pointer"
                            title="Filter list by this import batch"
                          >
                            · Batch {item.importBatchId}
                          </button>
                        )}
                      </div>
                      <div className="text-xs text-slate-700">{countryNames}</div>
                      <div className="text-xs text-[#0E7490] font-medium">{disciplineNames}</div>
                      <p className="text-xs text-slate-500 line-clamp-1">{item.shortDescription}</p>
                      {currentImageStatus !== 'image_available' &&
                        (item.coverImageSearchQuery || item.coverImageVisualBrief) && (
                          <p className="text-[11px] text-slate-600">
                            <span className="font-semibold">Image search query:</span>{' '}
                            {item.coverImageSearchQuery || item.coverImageVisualBrief}
                          </p>
                        )}
                      {currentImageStatus === 'image_available' && item.coverImageAttribution && (
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500">
                          {item.coverImageAttribution.attributionText ? (
                            <span>{item.coverImageAttribution.attributionText}</span>
                          ) : (
                            <>
                              {item.coverImageAttribution.creator && (
                                <span>
                                  <strong className="font-medium text-slate-600">Creator:</strong>{' '}
                                  {item.coverImageAttribution.creator}
                                </span>
                              )}
                              {item.coverImageAttribution.sourceWebsite && (
                                <span>
                                  {item.coverImageAttribution.creator ? '· ' : ''}
                                  {item.coverImageAttribution.sourceWebsite}
                                </span>
                              )}
                            </>
                          )}
                          {item.coverImageAttribution.licence && (
                            <span>· {item.coverImageAttribution.licence}</span>
                          )}
                          {item.coverImageAttribution.sourceUrl && (
                            <a
                              href={item.coverImageAttribution.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-0.5 font-medium text-[#0E7490] hover:underline"
                            >
                              <span>Source</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      )}
                      {currentImageStatus === 'image_upload_failed' && item.imageUploadError && (
                        <p className="text-[11px] text-red-700">{item.imageUploadError}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {currentImageStatus !== 'image_available' ? (
                      <>
                        <button
                          type="button"
                          disabled={isBusy || isUploadingRowCover}
                          onClick={() => setImageFinderRecord(item)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#0E7490] bg-cyan-50 hover:bg-cyan-100 px-3 py-1.5 text-xs font-semibold text-[#0E7490] cursor-pointer disabled:opacity-50"
                          title={
                            item.coverImageSearchQuery
                              ? `Search representative images using: ${item.coverImageSearchQuery}`
                              : `Find representative images for ${item.name}`
                          }
                        >
                          <Search className="h-3.5 w-3.5" />
                          <span>Find Images</span>
                        </button>
                        <label
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white cursor-pointer ${
                            currentImageStatus === 'image_upload_failed'
                              ? 'bg-red-700 hover:bg-red-800'
                              : 'bg-[#0B1E38] hover:bg-[#132F55]'
                          } ${isUploadingRowCover ? 'opacity-60 pointer-events-none' : ''}`}
                        >
                          {currentImageStatus === 'image_upload_failed' ? (
                            <RotateCcw className="h-3.5 w-3.5" />
                          ) : (
                            <Upload className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {isUploadingRowCover
                              ? 'Uploading…'
                              : currentImageStatus === 'image_upload_failed'
                              ? 'Retry Upload'
                              : 'Upload Image'}
                          </span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(e) => handleRowUploadCoverImage(item, e)}
                            disabled={isBusy || isUploadingRowCover}
                            className="hidden"
                          />
                        </label>
                      </>
                    ) : (
                      <label
                        className={`inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer ${
                          isUploadingRowCover ? 'opacity-60 pointer-events-none' : ''
                        }`}
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>{isUploadingRowCover ? 'Uploading…' : 'Replace Image'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => handleRowUploadCoverImage(item, e)}
                          disabled={isBusy || isUploadingRowCover}
                          className="hidden"
                        />
                      </label>
                    )}

                    <label
                      className={`inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer ${
                        isUploadingRowGallery ? 'opacity-60 pointer-events-none' : ''
                      }`}
                      title="Upload one or more additional gallery images"
                    >
                      <ImagePlus className="h-3.5 w-3.5" />
                      <span>{isUploadingRowGallery ? 'Adding…' : '+ Gallery'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        onChange={(e) => handleRowUploadGalleryImages(item, e)}
                        disabled={isBusy || isUploadingRowGallery}
                        className="hidden"
                      />
                    </label>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => openEditForm(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                    {confirmUnverifiedPublishId === item.id ? (
                      <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs">
                        <span className="font-semibold text-amber-900">Unverified rights:</span>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggleStatus(item, true)}
                          className="font-bold text-amber-900 underline cursor-pointer"
                        >
                          Publish Anyway
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmUnverifiedPublishId(null)}
                          className="text-slate-600 hover:text-slate-900 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleStatus(item)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                          isPublished
                            ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                            : 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{isPublished ? 'Unpublish' : 'Publish'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(item)}
                      aria-label={`Delete ${item.name}`}
                      className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white hover:border-red-300 hover:bg-red-50 p-1.5 text-slate-500 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {imageFinderRecord && (
        <ArtopediaImageFinderModal
          record={imageFinderRecord}
          onClose={() => setImageFinderRecord(null)}
          onRecordUpdated={handleImageFinderUpdated}
          onError={onError}
        />
      )}
    </div>
  );
};
