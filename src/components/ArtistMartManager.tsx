import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { CreatorProfile, MartCategory, MartEditionType, MartItem, MartOrderStatus } from '../types';
import { compressImageFile, sanitizeMartImages } from '../utils/imageUtils';
import { MartArtworkCropModal } from './MartArtworkCropModal';
import {
  Store,
  Plus,
  Package,
  Truck,
  Upload,
  Trash2,
  Edit3,
  Eye,
  EyeOff,
  ExternalLink,
  CheckCircle2,
  IndianRupee,
  X,
  ShoppingBag,
  MapPin,
  Phone,
  Crop,
} from 'lucide-react';

const MART_CATEGORIES: MartCategory[] = [
  'Original Painting',
  'Sculpture & Ceramics',
  'Fine Art Print',
  'Photography Print',
  'Handcrafted Artifact',
  'Textile & Fiber Art',
  'Book & Monograph',
  'Music & Collectibles',
  'Design & Decor',
  'Other',
];

const EDITION_TYPES: MartEditionType[] = [
  'Original (1 of 1)',
  'Signed Limited Edition',
  'Open Edition / Merch',
];

interface ArtistMartManagerProps {
  creator: CreatorProfile;
  accentColor: string;
}

const formatINR = (amount: number) => `₹${Math.round(amount).toLocaleString('en-IN')}`;

export const ArtistMartManager: React.FC<ArtistMartManagerProps> = ({ creator, accentColor }) => {
  const {
    martItems,
    martOrders,
    addMartItem,
    updateMartItem,
    deleteMartItem,
    updateMartOrderItemStatus,
    openAOMartStorefront,
    showToast,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const quickPhotoInputRef = useRef<HTMLInputElement>(null);

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<'listings' | 'orders'>('listings');

  // Form Fields
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<MartCategory>('Original Painting');
  const [editionType, setEditionType] = useState<MartEditionType>('Original (1 of 1)');
  const [medium, setMedium] = useState('');
  const [dimensions, setDimensions] = useState('');
  const [yearCreated, setYearCreated] = useState(String(new Date().getFullYear()));
  const [price, setPrice] = useState('');
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [stock, setStock] = useState('1');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [packagingType, setPackagingType] = useState('Protective bubble wrap & rigid art box');
  const [dispatchTime, setDispatchTime] = useState('3–5 business days');
  const [deliveryCoverage, setDeliveryCoverage] = useState<'Pan-India' | 'Regional / State Only' | 'Worldwide'>('Pan-India');
  const [shippingFee, setShippingFee] = useState('0');
  const [fulfillmentNote, setFulfillmentNote] = useState('');
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // Interactive Fixed 4:3 Image Crop & Edit Modal State (matches Onboarding Identity UX)
  const [cropQueue, setCropQueue] = useState<string[]>([]);
  const [editingImageIndex, setEditingImageIndex] = useState<number | null>(null);
  const [quickPhotoTargetItemId, setQuickPhotoTargetItemId] = useState<string | null>(null);
  const [activeCropSrc, setActiveCropSrc] = useState<string | null>(null);

  // Tracking notes input per order-item key
  const [trackingDrafts, setTrackingDrafts] = useState<Record<string, string>>({});

  const myListings = useMemo(
    () => martItems.filter((m) => m.sellerProfileId === creator.id),
    [martItems, creator.id]
  );

  const myIncomingOrderItems = useMemo(() => {
    const entries: {
      orderId: string;
      orderNumber: string;
      createdAt: string;
      buyerName: string;
      buyerPhone: string;
      buyerEmail: string;
      address: string;
      paymentMethod: string;
      item: (typeof martOrders)[number]['items'][number];
    }[] = [];

    martOrders.forEach((order) => {
      order.items.forEach((oi) => {
        if (oi.sellerProfileId === creator.id) {
          entries.push({
            orderId: order.id,
            orderNumber: order.orderNumber,
            createdAt: order.createdAt,
            buyerName: order.buyerName,
            buyerPhone: order.buyerPhone,
            buyerEmail: order.buyerEmail,
            address: `${order.shippingAddress}, ${order.city}, ${order.state} - ${order.postalCode}`,
            paymentMethod: order.paymentMethod,
            item: oi,
          });
        }
      });
    });

    return entries;
  }, [martOrders, creator.id]);

  const resetForm = () => {
    setEditingItemId(null);
    setTitle('');
    setCategory('Original Painting');
    setEditionType('Original (1 of 1)');
    setMedium('');
    setDimensions('');
    setYearCreated(String(new Date().getFullYear()));
    setPrice('');
    setCompareAtPrice('');
    setStock('1');
    setDescription('');
    setImages([]);
    setImageUrlInput('');
    setPackagingType('Protective bubble wrap & rigid art box');
    setDispatchTime('3–5 business days');
    setDeliveryCoverage('Pan-India');
    setShippingFee('0');
    setFulfillmentNote('');
  };

  const handleStartEdit = (item: MartItem) => {
    setEditingItemId(item.id);
    setTitle(item.title);
    setCategory(item.category);
    setEditionType(item.editionType);
    setMedium(item.medium);
    setDimensions(item.dimensions);
    setYearCreated(item.yearCreated);
    setPrice(String(item.price));
    setCompareAtPrice(item.compareAtPrice ? String(item.compareAtPrice) : '');
    setStock(String(item.stock));
    setDescription(item.description);
    setImages(sanitizeMartImages(item.images));
    setPackagingType(item.packagingType);
    setDispatchTime(item.dispatchTime);
    setDeliveryCoverage(item.deliveryCoverage);
    setShippingFee(String(item.shippingFee));
    setFulfillmentNote(item.fulfillmentNote || '');
    setShowAddForm(true);
    setActiveSection('listings');
  };

  // Helper that updates form images AND immediately syncs to live AO Mart when editing an existing listing
  const applyImagesUpdate = (updater: (prev: string[]) => string[]) => {
    setImages((prev) => {
      const next = sanitizeMartImages(updater(sanitizeMartImages(prev))).slice(0, 4);
      if (editingItemId) {
        updateMartItem(editingItemId, { images: next }, { silent: true });
      }
      return next;
    });
  };

  const handleImageFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setIsUploadingImage(true);
    try {
      const validCurrentCount = sanitizeMartImages(images).length;
      const remainingSlots = Math.max(0, 4 - validCurrentCount);
      if (remainingSlots === 0) {
        showToast('Maximum 4 photos allowed per listing.');
        return;
      }
      const toProcess = files.slice(0, remainingSlots);
      const prepared: string[] = [];
      for (const file of toProcess) {
        const dataUrl = await compressImageFile(file, 1400, 1400, 0.9);
        if (dataUrl) {
          prepared.push(dataUrl);
        }
      }
      if (prepared.length === 0) {
        showToast('Could not read the selected image. Please try JPG, PNG, or WebP.');
        return;
      }
      // Launch Fixed 4:3 interactive cropper for the first image and queue any remaining
      setQuickPhotoTargetItemId(null);
      setEditingImageIndex(null);
      setActiveCropSrc(prepared[0]);
      setCropQueue(prepared.slice(1));
    } catch {
      showToast('Could not read selected image. Please try another file.');
    } finally {
      setIsUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Direct 1-click photo upload/replacement from a card in My Mart Listings
  const handleQuickCardPhotoSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !quickPhotoTargetItemId) return;
    setIsUploadingImage(true);
    try {
      const dataUrl = await compressImageFile(file, 1400, 1400, 0.9);
      if (!dataUrl) {
        showToast('Could not read the selected image. Please try JPG, PNG, or WebP.');
        return;
      }
      setEditingImageIndex(null);
      setCropQueue([]);
      setActiveCropSrc(dataUrl);
    } catch {
      showToast('Could not read selected image. Please try another file.');
    } finally {
      setIsUploadingImage(false);
      if (quickPhotoInputRef.current) quickPhotoInputRef.current.value = '';
    }
  };

  const handleCropApply = (croppedDataUrl: string) => {
    // Case 1: Quick cover photo upload/update directly from My Mart Listings card
    if (quickPhotoTargetItemId) {
      const targetItem = martItems.find((m) => m.id === quickPhotoTargetItemId);
      const existingClean = sanitizeMartImages(targetItem?.images);
      const nextImages = [croppedDataUrl, ...existingClean.slice(1)].slice(0, 4);
      updateMartItem(quickPhotoTargetItemId, { images: nextImages }, { silent: true });
      if (editingItemId === quickPhotoTargetItemId) {
        setImages(nextImages);
      }
      setQuickPhotoTargetItemId(null);
      setActiveCropSrc(null);
      showToast('Listing cover photo updated & live on AO Mart!');
      return;
    }

    // Case 2: Re-cropping an existing image inside the listing form
    if (editingImageIndex !== null) {
      applyImagesUpdate((prev) =>
        prev.map((src, idx) => (idx === editingImageIndex ? croppedDataUrl : src))
      );
      setEditingImageIndex(null);
      setActiveCropSrc(null);
      showToast(
        editingItemId
          ? 'Artwork photo updated & synced to AO Mart!'
          : 'Artwork photo updated (Fixed 4:3 · 800×600 px)'
      );
      return;
    }

    // Case 3: Newly uploaded photo(s) in the listing form
    applyImagesUpdate((prev) => [...prev, croppedDataUrl]);
    if (cropQueue.length > 0) {
      const [nextSrc, ...rest] = cropQueue;
      setActiveCropSrc(nextSrc);
      setCropQueue(rest);
    } else {
      setActiveCropSrc(null);
      showToast(
        editingItemId
          ? 'Artwork photo added & synced to AO Mart!'
          : 'Artwork photo added (Fixed 4:3 · 800×600 px)'
      );
    }
  };

  const handleCropCancel = () => {
    if (quickPhotoTargetItemId) {
      setQuickPhotoTargetItemId(null);
      setActiveCropSrc(null);
      return;
    }
    if (editingImageIndex !== null) {
      setEditingImageIndex(null);
      setActiveCropSrc(null);
      return;
    }
    if (cropQueue.length > 0) {
      const [nextSrc, ...rest] = cropQueue;
      setActiveCropSrc(nextSrc);
      setCropQueue(rest);
    } else {
      setActiveCropSrc(null);
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (sanitizeMartImages(images).length >= 4) {
      showToast('Maximum 4 photos per listing');
      return;
    }
    applyImagesUpdate((prev) => [...prev, trimmed]);
    setImageUrlInput('');
    if (editingItemId) {
      showToast('Artwork photo URL added & synced to AO Mart!');
    }
  };

  const handleSubmitListing = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(price);
    if (!title.trim()) {
      showToast('Please enter the artwork or item title.');
      return;
    }
    if (!numericPrice || numericPrice <= 0) {
      showToast('Please enter a valid selling price in ₹.');
      return;
    }
    if (!description.trim()) {
      showToast('Please enter a short description of your artwork.');
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      category,
      medium: medium.trim() || 'Original Studio Medium',
      dimensions: dimensions.trim() || 'Standard Studio Size',
      yearCreated: yearCreated.trim() || String(new Date().getFullYear()),
      editionType,
      price: numericPrice,
      compareAtPrice: compareAtPrice ? Number(compareAtPrice) : undefined,
      stock: Math.max(0, Math.floor(Number(stock) || 0)),
      images,
      packagingType: packagingType.trim() || 'Protective Artist Packaging',
      dispatchTime: dispatchTime.trim() || '3–5 business days',
      deliveryCoverage,
      shippingFee: Math.max(0, Number(shippingFee) || 0),
      fulfillmentNote: fulfillmentNote.trim() || undefined,
    };

    if (editingItemId) {
      updateMartItem(editingItemId, payload);
      resetForm();
      setShowAddForm(false);
    } else {
      const created = addMartItem(payload, creator);
      if (created) {
        resetForm();
        setShowAddForm(false);
      }
    }
  };

  const totalRevenue = myIncomingOrderItems.reduce(
    (sum, entry) => sum + entry.item.price * entry.item.quantity,
    0
  );

  return (
    <div className="space-y-6">
      {/* Header Banner — Standard Main Card */}
      <div className="ao-main-card">
        <div className="ao-card-ribbon" />
        <div className="p-5 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
              <img
                src="/assets/aistudio/ao-mart-logo_c9fdd1bb.svg"
                alt="AO Mart by Artistocean"
                className="h-9 sm:h-10 w-auto object-contain block self-start sm:self-center shrink-0"
              />
              <div className="sm:border-l sm:border-stone-200 sm:pl-4">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A14B0C]">
                  My Profile · Marketplace Studio
                </p>
                <h2
                  className="fredericka-the-great-regular font-fredericka text-xl sm:text-2xl text-[#0B556A] leading-tight mt-0.5"
                  style={{ fontFamily: '"Fredericka the Great", serif' }}
                >
                  Artist Seller Studio
                </h2>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                  Publish original artworks, prints, and studio collectibles for sale on AO Mart.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => openAOMartStorefront(creator.id)}
                className="ao-btn-stone px-3.5 py-2 text-xs"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>View My Storefront</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (showAddForm && !editingItemId) {
                    setShowAddForm(false);
                  } else {
                    resetForm();
                    setShowAddForm(true);
                    setActiveSection('listings');
                  }
                }}
                className="ao-btn-navy onboarding-white-text px-4 py-2 text-xs"
              >
                <Plus className="h-4 w-4" />
                <span>{showAddForm ? 'Close Listing Form' : 'Add Item to AO Mart'}</span>
              </button>
            </div>
          </div>

          {/* Marketplace Fulfillment Agreement Notice */}
          <div className="rounded-xl border border-amber-200/90 bg-amber-50/75 px-4 py-3 flex items-start gap-3 text-xs text-amber-950">
            <Package className="h-4 w-4 text-[#A14B0C] shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="font-bold">Marketplace Fulfillment Policy — Direct Artist Packaging &amp; Delivery</p>
              <p className="text-amber-900/90 leading-relaxed">
                Artist Ocean operates strictly as a curated marketplace connecting collectors with Professional Artists. As the selling artist, you handle archival packaging, courier booking, tracking updates, and safe delivery directly to the buyer.
              </p>
            </div>
          </div>

          {/* Seller KPIs & Sub-tabs */}
          <div className="grid grid-cols-3 gap-3 pt-1">
            <div className="ao-sub-panel p-3.5">
              <span className="text-xs font-semibold text-slate-500 block">Listed Items</span>
              <span className="font-mono text-lg font-extrabold text-[#0B1E38] tabular-nums">
                {myListings.length}
              </span>
            </div>
            <div className="ao-sub-panel p-3.5">
              <span className="text-xs font-semibold text-slate-500 block">Orders Received</span>
              <span className="font-mono text-lg font-extrabold text-[#0B1E38] tabular-nums">
                {myIncomingOrderItems.length}
              </span>
            </div>
            <div className="ao-sub-panel p-3.5">
              <span className="text-xs font-semibold text-slate-500 block">Total Sales</span>
              <span className="font-mono text-lg font-extrabold text-emerald-700 tabular-nums">
                {formatINR(totalRevenue)}
              </span>
            </div>
          </div>

          {/* Section Switcher */}
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-stone-200/80">
            <button
              type="button"
              onClick={() => setActiveSection('listings')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                activeSection === 'listings'
                  ? 'bg-[#0B1E38] text-white onboarding-white-text'
                  : 'bg-[#F8F6F1] border border-stone-200/90 text-slate-700 hover:bg-stone-100'
              }`}
            >
              My Mart Listings ({myListings.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('orders')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                activeSection === 'orders'
                  ? 'bg-[#0B1E38] text-white onboarding-white-text'
                  : 'bg-[#F8F6F1] border border-stone-200/90 text-slate-700 hover:bg-stone-100'
              }`}
            >
              Orders to Pack &amp; Ship ({myIncomingOrderItems.length})
            </button>
          </div>
        </div>
      </div>

      {/* Add / Edit Item Form */}
      {showAddForm && (
        <form
          onSubmit={handleSubmitListing}
          className="ao-main-card-compact p-5 sm:p-7 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                {editingItemId ? 'Edit AO Mart Listing' : 'Add New Artwork / Item for Sale'}
              </h3>
              <p className="text-xs text-slate-500">
                Published items appear immediately in the AO Mart storefront.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowAddForm(false);
              }}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="sm:col-span-2">
              <label className="font-semibold text-slate-700 block mb-1">Artwork / Item Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Monsoon Indigo — Original Acrylic on Linen"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-900"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Mart Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as MartCategory)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 bg-white focus:outline-none focus:border-slate-900"
              >
                {MART_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Edition Type</label>
              <select
                value={editionType}
                onChange={(e) => setEditionType(e.target.value as MartEditionType)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 bg-white focus:outline-none focus:border-slate-900"
              >
                {EDITION_TYPES.map((ed) => (
                  <option key={ed} value={ed}>
                    {ed}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Selling Price (₹ INR) *</label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="number"
                  required
                  min={1}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="12500"
                  className="w-full rounded-xl border border-slate-300 pl-8 pr-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Original Price (Optional)</label>
                <input
                  type="number"
                  min={0}
                  value={compareAtPrice}
                  onChange={(e) => setCompareAtPrice(e.target.value)}
                  placeholder="15000"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Stock Quantity *</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Medium &amp; Materials</label>
              <input
                type="text"
                value={medium}
                onChange={(e) => setMedium(e.target.value)}
                placeholder="e.g., Acrylic & gold leaf on stretched canvas"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-900"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Dimensions</label>
                <input
                  type="text"
                  value={dimensions}
                  onChange={(e) => setDimensions(e.target.value)}
                  placeholder="e.g., 24 × 36 inches"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Year Created</label>
                <input
                  type="text"
                  value={yearCreated}
                  onChange={(e) => setYearCreated(e.target.value)}
                  placeholder="2026"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="font-semibold text-slate-700 block mb-1">Artwork Description &amp; Story *</label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the artwork, framing state, certificate of authenticity, and care notes..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-900 resize-none"
              />
            </div>

            {/* Artwork Photos Upload (Fixed 4:3 · 800x600 px with Interactive Crop & Edit) */}
            <div className="sm:col-span-2 space-y-2.5 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="font-semibold text-slate-700 block">
                  Artwork Photos (Up to 4 images · Fixed 4:3 Gallery Frame)
                </label>
                <span className="text-xs font-mono text-slate-500">
                  800 × 600 px · Pan, Zoom, Rotate &amp; Fit
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageFilesSelected}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={isUploadingImage || images.length >= 4}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 disabled:opacity-50 px-3.5 py-2 text-xs font-semibold text-slate-800 cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>{isUploadingImage ? 'Preparing...' : 'Upload & Edit Photo'}</span>
                </button>

                <div className="flex-1 flex items-center gap-1.5 min-w-[200px]">
                  <input
                    type="url"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    placeholder="Or paste an image URL..."
                    className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-900"
                  />
                  <button
                    type="button"
                    onClick={handleAddImageUrl}
                    className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>

              {images.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                  {images.map((src, idx) => (
                    <div
                      key={`${idx}-${src.length}-${src.slice(-20)}`}
                      className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-[#F4F2ED]"
                    >
                      <img
                        src={resolveSafeImageUrl(src)}
                        alt={`Artwork preview ${idx + 1}`}
                        className="absolute inset-0 h-full w-full object-cover block"
                      />
                      {idx === 0 && (
                        <span className="absolute bottom-1.5 left-1.5 rounded bg-slate-900/85 px-1.5 py-0.5 text-xs font-bold uppercase tracking-wider text-[#FAF9F6]">
                          Cover
                        </span>
                      )}
                      <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setQuickPhotoTargetItemId(null);
                            setEditingImageIndex(idx);
                            setActiveCropSrc(src);
                          }}
                          className="p-1.5 rounded-lg bg-slate-900/85 text-[#FAF9F6] hover:bg-slate-950 cursor-pointer shadow-xs"
                          title="Crop, Zoom & Rotate Photo"
                          aria-label="Edit photo"
                        >
                          <Crop className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => applyImagesUpdate((prev) => prev.filter((_, i) => i !== idx))}
                          className="p-1.5 rounded-lg bg-slate-900/85 text-[#FAF9F6] hover:bg-rose-600 cursor-pointer shadow-xs"
                          title="Remove image"
                          aria-label="Remove image"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                      {idx > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            applyImagesUpdate((prev) => {
                              const next = [...prev];
                              const [picked] = next.splice(idx, 1);
                              return [picked, ...next];
                            })
                          }
                          className="absolute bottom-1.5 left-1.5 rounded bg-white/90 hover:bg-white px-1.5 py-0.5 text-xs font-semibold text-slate-900 shadow-xs cursor-pointer"
                        >
                          Make Cover
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Artist Packaging & Delivery Details */}
            <div className="sm:col-span-2 pt-3 border-t border-slate-100 space-y-3">
              <div className="flex items-center gap-1.5 text-slate-900 font-bold text-xs">
                <Truck className="h-4 w-4 text-amber-600" />
                <span>Artist Packaging &amp; Delivery Settings (Handled Directly by You)</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Packaging Method</label>
                  <input
                    type="text"
                    value={packagingType}
                    onChange={(e) => setPackagingType(e.target.value)}
                    placeholder="e.g., Acid-free rolled tube / Rigid crate"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Estimated Dispatch Time</label>
                  <input
                    type="text"
                    value={dispatchTime}
                    onChange={(e) => setDispatchTime(e.target.value)}
                    placeholder="e.g., 3–5 business days"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Delivery Coverage</label>
                  <select
                    value={deliveryCoverage}
                    onChange={(e) =>
                      setDeliveryCoverage(e.target.value as 'Pan-India' | 'Regional / State Only' | 'Worldwide')
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 bg-white focus:outline-none focus:border-slate-900"
                  >
                    <option value="Pan-India">Pan-India</option>
                    <option value="Regional / State Only">Regional / State Only</option>
                    <option value="Worldwide">Worldwide</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Shipping Fee (₹0 for Free Shipping)</label>
                  <input
                    type="number"
                    min={0}
                    value={shippingFee}
                    onChange={(e) => setShippingFee(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:border-slate-900"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="font-semibold text-slate-700 block mb-1">
                    Delivery / Courier Note to Buyer (Optional)
                  </label>
                  <input
                    type="text"
                    value={fulfillmentNote}
                    onChange={(e) => setFulfillmentNote(e.target.value)}
                    placeholder="e.g., Shipped insured via BlueDart/DTDC with signed certificate of authenticity"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-900"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowAddForm(false);
              }}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
              style={{ backgroundColor: accentColor }}
            >
              {editingItemId ? 'Save Listing Updates' : 'Publish Item to AO Mart'}
            </button>
          </div>
        </form>
      )}

      {/* Hidden 1-click quick cover photo uploader for My Mart Listings cards */}
      <input
        ref={quickPhotoInputRef}
        type="file"
        accept="image/*"
        onChange={handleQuickCardPhotoSelected}
        className="hidden"
      />

      {/* SECTION 1: MY LISTED ITEMS */}
      {activeSection === 'listings' && (
        <div className="space-y-3">
          {myListings.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-3">
              <ShoppingBag className="h-9 w-9 text-slate-300 mx-auto" />
              <h3 className="font-display text-base font-bold text-slate-900">
                No items listed in AO Mart yet
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Add your original artworks, prints, crafts, or studio editions to start selling directly to collectors on AO Mart.
              </p>
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setShowAddForm(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl text-[#FAF9F6] px-4 py-2 text-xs font-bold cursor-pointer"
                style={{ backgroundColor: accentColor }}
              >
                <Plus className="h-4 w-4" />
                <span>Add First Item</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myListings.map((item) => {
                const cleanImages = sanitizeMartImages(item.images);
                const coverImage = cleanImages[0];
                return (
                <div
                  key={item.id}
                  className={`rounded-2xl border bg-white p-4 flex flex-col justify-between gap-4 shadow-2xs ${
                    item.isActive !== false ? 'border-slate-200' : 'border-slate-200 opacity-70'
                  }`}
                >
                  <div className="flex gap-3.5">
                    <div className="relative w-32 aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-[#F4F2ED] shrink-0">
                      {coverImage ? (
                        <img
                          src={resolveSafeImageUrl(coverImage)}
                          alt={item.title}
                          className="absolute inset-0 h-full w-full object-cover block"
                        />
                      ) : (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-slate-400">
                          <Store className="h-5 w-5" />
                          <span className="text-xs font-semibold uppercase tracking-wide">No Photo</span>
                        </div>
                      )}
                      {cleanImages.length > 1 && (
                        <span className="absolute bottom-1 right-1 rounded bg-slate-900/80 px-1.5 py-0.5 text-xs font-mono font-bold text-[#FAF9F6] tabular-nums">
                          +{cleanImages.length - 1}
                        </span>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                        <span className="truncate">{item.category}</span>
                        <span
                          className={`font-semibold shrink-0 ${
                            item.isActive === false
                              ? 'text-slate-500'
                              : item.stock > 0
                              ? 'text-emerald-700'
                              : 'text-rose-600'
                          }`}
                        >
                          {item.isActive === false ? 'Paused' : item.stock > 0 ? `${item.stock} in stock` : 'Sold Out'}
                        </span>
                      </div>

                      <h4 className="font-bold text-sm text-slate-900 truncate">{item.title}</h4>
                      <div className="font-mono text-sm font-extrabold text-slate-900 tabular-nums">
                        {formatINR(item.price)}
                        <span className="font-sans text-xs font-normal text-slate-500 ml-2">
                          {item.shippingFee === 0 ? 'Free Shipping' : `+ ${formatINR(item.shippingFee)} shipping`}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 truncate">
                        {item.packagingType} · {item.dispatchTime}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => updateMartItem(item.id, { isActive: item.isActive === false })}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      {item.isActive !== false ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      <span>{item.isActive !== false ? 'Pause Listing' : 'Activate Listing'}</span>
                    </button>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setQuickPhotoTargetItemId(item.id);
                          quickPhotoInputRef.current?.click();
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 cursor-pointer"
                        title="Upload & Crop Cover Photo (Fixed 4:3)"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>{coverImage ? 'Photo' : 'Add Photo'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStartEdit(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteMartItem(item.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-semibold text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SECTION 2: INCOMING BUYER ORDERS (PACKAGING & DELIVERY MANAGEMENT) */}
      {activeSection === 'orders' && (
        <div className="space-y-3">
          {myIncomingOrderItems.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-2">
              <Truck className="h-9 w-9 text-slate-300 mx-auto" />
              <h3 className="font-display text-base font-bold text-slate-900">
                No buyer orders yet
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                When collectors purchase your artworks on AO Mart, their shipping details and fulfillment controls will appear here so you can pack and dispatch directly.
              </p>
            </div>
          ) : (
            myIncomingOrderItems.map((entry) => {
              const draftKey = `${entry.orderId}_${entry.item.itemId}`;
              const currentDraft =
                trackingDrafts[draftKey] !== undefined
                  ? trackingDrafts[draftKey]
                  : entry.item.trackingNote || '';

              return (
                <div
                  key={draftKey}
                  className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-2xs text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div>
                      <span className="font-mono font-bold text-slate-900">{entry.orderNumber}</span>
                      <span className="text-slate-400 ml-2">
                        {new Date(entry.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-extrabold text-slate-900 tabular-nums">
                        {formatINR(entry.item.price * entry.item.quantity + entry.item.shippingFee)}
                      </span>
                      <span className="uppercase text-xs font-bold text-slate-500">
                        ({entry.paymentMethod})
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-slate-400 block">Ordered Artwork</span>
                      <div className="font-bold text-sm text-slate-900">
                        {entry.item.title} × {entry.item.quantity}
                      </div>
                      <p className="text-slate-500">
                        Packaging: {entry.item.packagingType} · Dispatch: {entry.item.dispatchTime}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-slate-400 block">
                        Buyer Shipping Details
                      </span>
                      <div className="font-bold text-slate-900">{entry.buyerName}</div>
                      <div className="text-slate-600 flex items-center gap-1.5">
                        <Phone className="h-3 w-3 text-slate-400" />
                        <span className="font-mono">{entry.buyerPhone}</span>
                      </div>
                      <div className="text-slate-600 flex items-start gap-1.5">
                        <MapPin className="h-3 w-3 text-slate-400 mt-0.5 shrink-0" />
                        <span>{entry.address}</span>
                      </div>
                    </div>
                  </div>

                  {/* Artist Fulfillment Status & Courier Tracking Updater */}
                  <div className="pt-3 border-t border-slate-100 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {(
                        [
                          { id: 'received', label: 'Order Received' },
                          { id: 'packed', label: 'Packed by Artist' },
                          { id: 'dispatched', label: 'Dispatched / Shipped' },
                          { id: 'delivered', label: 'Delivered' },
                        ] as { id: MartOrderStatus; label: string }[]
                      ).map((st) => {
                        const active = entry.item.status === st.id;
                        return (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() =>
                              updateMartOrderItemStatus(
                                entry.orderId,
                                entry.item.itemId,
                                st.id,
                                currentDraft
                              )
                            }
                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                              active
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            {active && <CheckCircle2 className="h-3 w-3" />}
                            <span>{st.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={currentDraft}
                        onChange={(e) =>
                          setTrackingDrafts((prev) => ({ ...prev, [draftKey]: e.target.value }))
                        }
                        placeholder="Add courier name & tracking ID (e.g., BlueDart AWB #123456789)"
                        className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-slate-900"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateMartOrderItemStatus(
                            entry.orderId,
                            entry.item.itemId,
                            entry.item.status,
                            currentDraft
                          )
                        }
                        className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer shrink-0"
                      >
                        Save Tracking Note
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Fixed 4:3 (800×600 px) Interactive Artwork Crop & Edit Modal */}
      <MartArtworkCropModal
        isOpen={Boolean(activeCropSrc)}
        imageSrc={activeCropSrc || ''}
        onCropComplete={handleCropApply}
        onClose={handleCropCancel}
        accentColor={accentColor}
        queuePositionLabel={
          editingImageIndex !== null
            ? `Photo #${editingImageIndex + 1}`
            : cropQueue.length > 0
            ? `${cropQueue.length + 1} remaining`
            : undefined
        }
      />
    </div>
  );
};
