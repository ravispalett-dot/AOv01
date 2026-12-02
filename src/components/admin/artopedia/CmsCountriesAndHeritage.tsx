import React, { useMemo, useState } from 'react';
import {
  ARTOPEDIA_COUNTRIES,
  UN_GEO_REGIONS,
  type ArtopediaCountryRecord,
} from '../../../data/artopediaCountries';
import {
  COUNTRY_ASSOCIATION_TYPE_LABELS,
  roleHasPermission,
  type CmsBootstrapPayload,
  type CmsCountryMetadataOverride,
  type CountryArtAssociationType,
} from '../../../types/artopediaCmsTypes';
import { artopediaCmsApi } from '../../../services/artopediaCmsApi';
import type { UnifiedDisciplineRecord } from './cmsMergeHelpers';
import { Plus, Search, Trash2 } from 'lucide-react';

interface Props {
  cmsState: CmsBootstrapPayload;
  disciplines: UnifiedDisciplineRecord[];
  onMutated: (message: string) => Promise<void>;
  onError: (message: string) => void;
}

const PAGE_SIZE = 25;

export const CmsCountriesAndHeritage: React.FC<Props> = ({
  cmsState,
  disciplines,
  onMutated,
  onError,
}) => {
  const canManageCountries = roleHasPermission(cmsState.currentUser.role, 'manage_countries');

  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [selectedCountry, setSelectedCountry] = useState<ArtopediaCountryRecord | null>(null);
  const [busy, setBusy] = useState(false);

  // Country metadata edit form state
  const [metaForm, setMetaForm] = useState({
    geographicDescription: '',
    culturalRegions: '',
    culturalCommunities: '',
    heritageRecognitions: '',
    researchStatus: 'pending' as CmsCountryMetadataOverride['researchStatus'],
    editorialNote: '',
  });

  // New Art Association form state
  const [assocForm, setAssocForm] = useState({
    disciplineOrArtFormId: '',
    associationType: 'country_of_origin' as CountryArtAssociationType,
    culturalCommunity: '',
    regionalVariation: '',
    historicalBoundaryNote: '',
    heritageRecognition: '',
    officialReferenceUrl: '',
    verificationStatus: 'pending' as 'pending' | 'verified' | 'disputed',
  });

  const activeDisciplines = useMemo(
    () => disciplines.filter((d) => d.status === 'active'),
    [disciplines]
  );

  const filteredCountries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ARTOPEDIA_COUNTRIES.filter((c) => {
      const ov = cmsState.countryOverrides[c.id];
      const status = ov?.researchStatus || 'pending';
      if (regionFilter !== 'all' && c.unRegion !== regionFilter) return false;
      if (statusFilter !== 'all' && status !== statusFilter) return false;
      if (q) {
        const hay = `${c.commonName} ${c.officialName} ${c.iso2} ${c.iso3} ${c.subregion} ${c.capital}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, regionFilter, statusFilter, cmsState.countryOverrides]);

  const totalPages = Math.max(1, Math.ceil(filteredCountries.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filteredCountries.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openCountryEditor = (c: ArtopediaCountryRecord) => {
    const ov = cmsState.countryOverrides[c.id];
    setSelectedCountry(c);
    setMetaForm({
      geographicDescription: ov?.geographicDescription || c.geographicDescription,
      culturalRegions: (ov?.culturalRegions || []).join(', '),
      culturalCommunities: (ov?.culturalCommunities || []).join(', '),
      heritageRecognitions: (ov?.heritageRecognitions || []).join(', '),
      researchStatus: ov?.researchStatus || 'pending',
      editorialNote: ov?.editorialNote || '',
    });
  };

  const handleSaveMetadata = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCountry) return;
    try {
      setBusy(true);
      await artopediaCmsApi.saveCountryMetadata(selectedCountry.id, {
        geographicDescription: metaForm.geographicDescription,
        culturalRegions: metaForm.culturalRegions.split(',').map((s) => s.trim()).filter(Boolean),
        culturalCommunities: metaForm.culturalCommunities.split(',').map((s) => s.trim()).filter(Boolean),
        heritageRecognitions: metaForm.heritageRecognitions.split(',').map((s) => s.trim()).filter(Boolean),
        researchStatus: metaForm.researchStatus,
        editorialNote: metaForm.editorialNote,
      });
      await onMutated(`Saved Country & Heritage metadata for ${selectedCountry.commonName}.`);
    } catch (err: any) {
      onError(err?.message || 'Failed to update country metadata.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddAssociation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCountry || !assocForm.disciplineOrArtFormId) {
      onError('Select an art form or discipline to link.');
      return;
    }
    const targetDisc = activeDisciplines.find((d) => d.id === assocForm.disciplineOrArtFormId);
    if (!targetDisc) return;

    try {
      setBusy(true);
      await artopediaCmsApi.addCountryAssociation(selectedCountry.id, {
        disciplineOrArtFormId: targetDisc.id,
        disciplineOrArtFormTitle: targetDisc.title,
        associationType: assocForm.associationType,
        culturalCommunity: assocForm.culturalCommunity,
        regionalVariation: assocForm.regionalVariation,
        historicalBoundaryNote: assocForm.historicalBoundaryNote,
        heritageRecognition: assocForm.heritageRecognition || undefined,
        officialReferenceUrl: assocForm.officialReferenceUrl || undefined,
        verificationStatus: assocForm.verificationStatus,
      });
      setAssocForm({
        disciplineOrArtFormId: '',
        associationType: 'country_of_origin',
        culturalCommunity: '',
        regionalVariation: '',
        historicalBoundaryNote: '',
        heritageRecognition: '',
        officialReferenceUrl: '',
        verificationStatus: 'pending',
      });
      await onMutated(
        `Linked "${targetDisc.title}" to ${selectedCountry.commonName} (${COUNTRY_ASSOCIATION_TYPE_LABELS[assocForm.associationType]}).`
      );
    } catch (err: any) {
      onError(err?.message || 'Failed to add art-form association.');
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveAssociation = async (countryId: string, assocId: string) => {
    try {
      setBusy(true);
      await artopediaCmsApi.removeCountryAssociation(countryId, assocId);
      await onMutated('Removed country art-form association.');
    } catch (err: any) {
      onError(err?.message || 'Failed to remove association.');
    } finally {
      setBusy(false);
    }
  };

  const selectedOverride = selectedCountry ? cmsState.countryOverrides[selectedCountry.id] : undefined;

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-xl font-bold text-slate-900">Country & Cultural Heritage Management</h2>
        <p className="text-sm text-slate-600 mt-1">
          Manage the conventional 195-state register, cultural communities, UNESCO/national heritage recognitions, and multi-country art traditions without conflating modern political borders with historical practice zones.
        </p>
      </div>

      {/* Selected Country Editor Workspace */}
      {selectedCountry && (
        <div className="rounded-xl border border-slate-300 bg-white p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {selectedCountry.flag} {selectedCountry.commonName} — {selectedCountry.officialName}
              </h3>
              <div className="text-xs text-slate-500 mt-0.5">
                <span className="font-mono">{selectedCountry.iso2} / {selectedCountry.iso3}</span>
                <span className="mx-1.5">·</span>
                <span>{selectedCountry.unRegion} / {selectedCountry.subregion}</span>
                <span className="mx-1.5">·</span>
                <span>Capital: {selectedCountry.capital}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedCountry(null)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Close Profile
            </button>
          </div>

          <form onSubmit={handleSaveMetadata} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Research & Verification Status</label>
                <select
                  disabled={!canManageCountries}
                  value={metaForm.researchStatus}
                  onChange={(e) =>
                    setMetaForm({
                      ...metaForm,
                      researchStatus: e.target.value as CmsCountryMetadataOverride['researchStatus'],
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="pending">Directory Indexed — Research Pending</option>
                  <option value="in_progress">Research in Progress</option>
                  <option value="under_review">Under Cultural / Academic Review</option>
                  <option value="verified">Verified Heritage Profile</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Cultural Regions (comma-separated)
                </label>
                <input
                  type="text"
                  disabled={!canManageCountries}
                  value={metaForm.culturalRegions}
                  onChange={(e) => setMetaForm({ ...metaForm, culturalRegions: e.target.value })}
                  placeholder="e.g. Deccan, Coromandel, Himalayan Foothills"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Cultural Communities & Indigenous Groups (comma-separated)
                </label>
                <input
                  type="text"
                  disabled={!canManageCountries}
                  value={metaForm.culturalCommunities}
                  onChange={(e) => setMetaForm({ ...metaForm, culturalCommunities: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Heritage Recognitions (UNESCO / National Registers, comma-separated)
                </label>
                <input
                  type="text"
                  disabled={!canManageCountries}
                  value={metaForm.heritageRecognitions}
                  onChange={(e) => setMetaForm({ ...metaForm, heritageRecognitions: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Geographic Description</label>
              <textarea
                rows={2}
                disabled={!canManageCountries}
                value={metaForm.geographicDescription}
                onChange={(e) => setMetaForm({ ...metaForm, geographicDescription: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            {canManageCountries && (
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                >
                  {busy ? 'Saving…' : 'Save Country Metadata'}
                </button>
              </div>
            )}
          </form>

          {/* Art Form Geographic Associations (Distinguishing Origin / Historical / Current / Diaspora / Multinational) */}
          <div className="border-t border-slate-200 pt-5 space-y-4">
            <div>
              <h4 className="text-sm font-bold text-slate-900">Associated Art Forms & Regional Traditions</h4>
              <p className="text-xs text-slate-600 mt-0.5">
                Explicitly distinguish Country of Origin, Historical Practice, Current Practice, Diaspora Practice, and Multinational Traditions.
              </p>
            </div>

            {canManageCountries && (
              <form
                onSubmit={handleAddAssociation}
                className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Art Form / Discipline *</label>
                    <select
                      required
                      value={assocForm.disciplineOrArtFormId}
                      onChange={(e) =>
                        setAssocForm({ ...assocForm, disciplineOrArtFormId: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                    >
                      <option value="">Select classification…</option>
                      {activeDisciplines.map((d) => (
                        <option key={d.id} value={d.id}>
                          [{d.level}] {d.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Geographic Association Type *</label>
                    <select
                      value={assocForm.associationType}
                      onChange={(e) =>
                        setAssocForm({
                          ...assocForm,
                          associationType: e.target.value as CountryArtAssociationType,
                        })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                    >
                      {(Object.keys(COUNTRY_ASSOCIATION_TYPE_LABELS) as CountryArtAssociationType[]).map(
                        (k) => (
                          <option key={k} value={k}>
                            {COUNTRY_ASSOCIATION_TYPE_LABELS[k]}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Cultural Community</label>
                    <input
                      type="text"
                      value={assocForm.culturalCommunity}
                      onChange={(e) => setAssocForm({ ...assocForm, culturalCommunity: e.target.value })}
                      placeholder="Community or school lineage"
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Regional Variation</label>
                    <input
                      type="text"
                      value={assocForm.regionalVariation}
                      onChange={(e) => setAssocForm({ ...assocForm, regionalVariation: e.target.value })}
                      placeholder="Local stylistic features or nomenclature"
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Historical Boundary Note
                    </label>
                    <input
                      type="text"
                      value={assocForm.historicalBoundaryNote}
                      onChange={(e) =>
                        setAssocForm({ ...assocForm, historicalBoundaryNote: e.target.value })
                      }
                      placeholder="Note historical cultural zone vs. modern political borders"
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Heritage Recognition</label>
                    <input
                      type="text"
                      value={assocForm.heritageRecognition}
                      onChange={(e) => setAssocForm({ ...assocForm, heritageRecognition: e.target.value })}
                      placeholder="e.g. UNESCO ICH 2010"
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Official Reference URL</label>
                    <input
                      type="url"
                      value={assocForm.officialReferenceUrl}
                      onChange={(e) => setAssocForm({ ...assocForm, officialReferenceUrl: e.target.value })}
                      placeholder="https://ich.unesco.org/..."
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Link Art Tradition</span>
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Existing Associations List */}
            {!selectedOverride || selectedOverride.associations.length === 0 ? (
              <div className="text-xs text-slate-500 py-3">
                No verified art-form associations recorded for {selectedCountry.commonName} yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
                {selectedOverride.associations.map((assoc) => (
                  <div key={assoc.id} className="p-3.5 bg-white flex items-start justify-between gap-3">
                    <div className="space-y-1 text-xs">
                      <div className="font-semibold text-slate-900">
                        {assoc.disciplineOrArtFormTitle}
                        <span className="mx-1.5 text-slate-400">·</span>
                        <span className="text-[#0A2566]">
                          {COUNTRY_ASSOCIATION_TYPE_LABELS[assoc.associationType]}
                        </span>
                        <span className="mx-1.5 text-slate-400">·</span>
                        <span className="font-mono text-slate-600">{assoc.verificationStatus}</span>
                      </div>
                      {assoc.culturalCommunity && (
                        <div className="text-slate-600">Community: {assoc.culturalCommunity}</div>
                      )}
                      {assoc.regionalVariation && (
                        <div className="text-slate-600">Variation: {assoc.regionalVariation}</div>
                      )}
                      {assoc.historicalBoundaryNote && (
                        <div className="text-slate-500">Historical Context: {assoc.historicalBoundaryNote}</div>
                      )}
                    </div>
                    {canManageCountries && (
                      <button
                        type="button"
                        onClick={() => handleRemoveAssociation(selectedCountry.id, assoc.id)}
                        className="p-1.5 text-slate-400 hover:text-red-700 cursor-pointer"
                        aria-label="Remove association"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search 195 countries by name, ISO code, capital, or subregion…"
            className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs text-slate-900"
          />
        </div>
        <select
          value={regionFilter}
          onChange={(e) => {
            setRegionFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800"
        >
          <option value="all">All 5 UN Regions</option>
          {UN_GEO_REGIONS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800"
        >
          <option value="all">All Research Statuses</option>
          <option value="verified">Verified</option>
          <option value="under_review">Under Review</option>
          <option value="in_progress">In Progress</option>
          <option value="pending">Pending Research</option>
        </select>
      </div>

      {/* 195-Country Table */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <span className="font-mono tabular-nums">
            Showing {pageItems.length} of {filteredCountries.length} sovereign states
          </span>
          <span className="font-mono tabular-nums">
            Page {safePage} / {totalPages}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4">Country</th>
                <th className="py-2.5 px-4">ISO</th>
                <th className="py-2.5 px-4">UN Region / Subregion</th>
                <th className="py-2.5 px-4 text-right">Art Associations</th>
                <th className="py-2.5 px-4">Research Status</th>
                <th className="py-2.5 px-4 text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {pageItems.map((c) => {
                const ov = cmsState.countryOverrides[c.id];
                const assocCount = ov?.associations.length || 0;
                const status = ov?.researchStatus || 'pending';
                return (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4">
                      <div className="font-semibold text-slate-900">
                        {c.flag} {c.commonName}
                      </div>
                      <div className="text-xs text-slate-500">{c.officialName}</div>
                    </td>
                    <td className="py-2.5 px-4 font-mono text-xs text-slate-600">
                      {c.iso2} / {c.iso3}
                    </td>
                    <td className="py-2.5 px-4 text-xs text-slate-700">
                      {c.unRegion} · {c.subregion}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-800">
                      {assocCount}
                    </td>
                    <td className="py-2.5 px-4 text-xs font-medium text-slate-700 whitespace-nowrap">
                      {status.replace('_', ' ')}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => openCountryEditor(c)}
                        className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800 whitespace-nowrap cursor-pointer"
                      >
                        Manage Heritage
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="px-5 py-3 border-t border-slate-200 flex items-center justify-between">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            <span className="text-xs font-mono tabular-nums text-slate-600">
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
