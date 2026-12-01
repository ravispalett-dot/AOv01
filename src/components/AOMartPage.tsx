import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { MartCategory, MartEditionType, MartItem, MartOrder } from '../types';
import { getVerificationSealSrc, isIndividualProfileForSeal } from './seals/MembershipSeal';
import { ArtistOceanLogo, ARTIST_OCEAN_LOGO_ICON_PATH } from './ArtistOceanLogo';
import { sanitizeMartImages } from '../utils/imageUtils';
import { isArtSchoolProfile } from '../utils/schoolHeroGallery';
import galleryHeroImg from '../assets/images/ao_mart_gallery_hero_1795072432590.jpg';
import collectionPaintingsImg from '../assets/images/ao_mart_collection_paintings_1795077922753.jpg';
import collectionSculptureImg from '../assets/images/ao_mart_collection_sculpture_1795077922992.jpg';
import collectionPrintsImg from '../assets/images/ao_mart_collection_prints_1795077923194.jpg';
import collectionCraftImg from '../assets/images/ao_mart_collection_craft_1795077948752.jpg';
import atelierPackagingImg from '../assets/images/ao_mart_atelier_packaging_1795077923025.jpg';
import {
  ShoppingBag,
  Search,
  X,
  Plus,
  Minus,
  Trash2,
  Package,
  Truck,
  ShieldCheck,
  MapPin,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Store,
  Palette,
  CreditCard,
  Smartphone,
  Banknote,
  Receipt,
  Heart,
  Menu,
  SlidersHorizontal,
  Sparkles,
  ExternalLink,
  Check,
} from 'lucide-react';

const MART_CATEGORIES: ('All' | MartCategory)[] = [
  'All',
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

const CURATED_COLLECTIONS: {
  id: string;
  title: string;
  subtitle: string;
  category: MartCategory;
  matchCategories: MartCategory[];
  image: string;
}[] = [
  {
    id: 'paintings',
    title: 'Original Paintings',
    subtitle: 'One-of-one oils, acrylics & mixed media canvases',
    category: 'Original Painting',
    matchCategories: ['Original Painting'],
    image: collectionPaintingsImg,
  },
  {
    id: 'sculpture',
    title: 'Sculpture & Ceramics',
    subtitle: 'Hand-thrown stoneware, bronze & spatial forms',
    category: 'Sculpture & Ceramics',
    matchCategories: ['Sculpture & Ceramics'],
    image: collectionSculptureImg,
  },
  {
    id: 'prints',
    title: 'Fine Art & Photo Prints',
    subtitle: 'Archival museum editions & monochrome studies',
    category: 'Fine Art Print',
    matchCategories: ['Fine Art Print', 'Photography Print'],
    image: collectionPrintsImg,
  },
  {
    id: 'craft',
    title: 'Textiles & Craft',
    subtitle: 'Handwoven tapestries, artifacts & studio decor',
    category: 'Textile & Fiber Art',
    matchCategories: ['Textile & Fiber Art', 'Handcrafted Artifact', 'Design & Decor'],
    image: collectionCraftImg,
  },
];

type SortOption = 'newest' | 'featured' | 'price-asc' | 'price-desc';
type PriceFilter = 'all' | 'under-5k' | '5k-25k' | 'above-25k';
type NewArrivalsTab = 'all' | 'originals' | 'editions';

const ORDER_STATUS_LABEL: Record<string, string> = {
  received: 'Order Received · Awaiting Artist Packing',
  packed: 'Packed by Artist',
  dispatched: 'Dispatched / In Transit',
  delivered: 'Delivered',
};

const formatINR = (amount: number) =>
  `₹${Math.round(amount).toLocaleString('en-IN')}`;

const WISHLIST_STORAGE_KEY = 'artistocean_mart_wishlist';

export const AOMartPage: React.FC = () => {
  const {
    martItems,
    martCart,
    martOrders,
    martCartCount,
    shouldOpenMartCart,
    setShouldOpenMartCart,
    pendingMartItemId,
    setPendingMartItemId,
    pendingMartSellerId,
    setPendingMartSellerId,
    addToMartCart,
    updateMartCartQuantity,
    removeFromMartCart,
    placeMartOrder,
    creators,
    currentUser,
    activeProfile,
    setActiveModal,
    navigateToPublicProfile,
    navigateToProfileTab,
    setCurrentView,
    showToast,
  } = useApp();

  // Catalog & Discovery filters
  const [selectedCategory, setSelectedCategory] = useState<'All' | MartCategory>('All');
  const [selectedEdition, setSelectedEdition] = useState<'All' | MartEditionType>('All');
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('all');
  const [selectedArtistId, setSelectedArtistId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isHeaderSearchOpen, setIsHeaderSearchOpen] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [newArrivalsTab, setNewArrivalsTab] = useState<NewArrivalsTab>('all');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Wishlist (persisted locally for seamless collector browsing)
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage read error
    }
    return [];
  });
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // ignore storage write error
    }
  }, [wishlistIds]);

  const toggleWishlist = (itemId: string, itemTitle?: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(itemId);
      const next = exists ? prev.filter((id) => id !== itemId) : [itemId, ...prev];
      showToast(
        exists
          ? `Removed${itemTitle ? ` "${itemTitle}"` : ''} from saved works`
          : `Saved${itemTitle ? ` "${itemTitle}"` : ''} to your collector wishlist`
      );
      return next;
    });
  };

  // Product Detail Modal
  const [selectedItem, setSelectedItem] = useState<MartItem | null>(null);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [detailQty, setDetailQty] = useState(1);

  // Shopping Bag & Checkout Drawer
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [bagStep, setBagStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [confirmedOrder, setConfirmedOrder] = useState<MartOrder | null>(null);

  // Open Cart drawer automatically when redirected from Public Profile Cart button
  useEffect(() => {
    if (shouldOpenMartCart) {
      setBagStep('cart');
      setIsBagOpen(true);
      setShouldOpenMartCart(false);
    }
  }, [shouldOpenMartCart, setShouldOpenMartCart]);

  // Preserve product & seller storefront context when navigating from an Art School or Artist public profile
  useEffect(() => {
    if (!pendingMartItemId && !pendingMartSellerId) return;

    if (pendingMartSellerId) {
      setSelectedArtistId(pendingMartSellerId);
      setSelectedCategory('All');
      setSelectedEdition('All');
      setPriceFilter('all');
      setSearchQuery('');
    }

    if (pendingMartItemId) {
      const targetItem = martItems.find(
        (m) => m.id === pendingMartItemId && m.isActive !== false
      );
      if (targetItem) {
        setSelectedItem(targetItem);
        setSelectedImageIdx(0);
        setDetailQty(1);
      } else {
        showToast('This product is no longer available in AO Mart.');
      }
      setPendingMartItemId(null);
      setPendingMartSellerId(null);
      return;
    }

    if (pendingMartSellerId) {
      setPendingMartSellerId(null);
      window.setTimeout(() => {
        const el = document.getElementById('mart-catalog');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 120);
    }
  }, [
    pendingMartItemId,
    pendingMartSellerId,
    martItems,
    setPendingMartItemId,
    setPendingMartSellerId,
    showToast,
  ]);

  // My Orders Drawer
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);

  // Checkout Form
  const [buyerName, setBuyerName] = useState(activeProfile?.name || currentUser?.name || '');
  const [buyerPhone, setBuyerPhone] = useState(activeProfile?.mobileNumber || currentUser?.phone || '');
  const [buyerEmail, setBuyerEmail] = useState(activeProfile?.email || currentUser?.email || '');
  const [shippingAddress, setShippingAddress] = useState('');
  const [city, setCity] = useState(activeProfile?.locality || activeProfile?.district || '');
  const [stateName, setStateName] = useState(activeProfile?.state || '');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'cod'>('upi');
  const [checkoutError, setCheckoutError] = useState('');

  const isProfessionalArtist = Boolean(
    activeProfile &&
      (isArtSchoolProfile(activeProfile) ||
        ((activeProfile.userType === 'Professional Artist' ||
          (activeProfile.userType as string) === 'Art Professional') &&
          (!activeProfile.profileType || activeProfile.profileType === 'Individual')))
  );

  const activeCatalogItems = useMemo(
    () =>
      martItems
        .filter((item) => item.isActive !== false)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [martItems]
  );

  // Keep selectedItem live-synced with martItems so photo or stock edits reflect immediately
  const liveSelectedItem = useMemo(() => {
    if (!selectedItem) return null;
    return martItems.find((m) => m.id === selectedItem.id) || selectedItem;
  }, [selectedItem, martItems]);

  const liveSelectedItemImages = useMemo(
    () => sanitizeMartImages(liveSelectedItem?.images),
    [liveSelectedItem]
  );

  // New Arrivals (most recently published artworks by Professional Artists)
  const newArrivalsItems = useMemo(() => {
    const filtered = activeCatalogItems.filter((item) => {
      if (newArrivalsTab === 'originals') return item.editionType === 'Original (1 of 1)';
      if (newArrivalsTab === 'editions') return item.editionType !== 'Original (1 of 1)';
      return true;
    });
    return filtered.slice(0, 8);
  }, [activeCatalogItems, newArrivalsTab]);

  // Registered Professional Artists (prioritizing those with live AO Mart listings)
  const featuredArtistStudios = useMemo(() => {
    const profArtists = creators.filter(
      (c) =>
        (c.userType === 'Professional Artist' ||
          (c.userType as string) === 'Art Professional') &&
        (!c.profileType || c.profileType === 'Individual')
    );
    return profArtists
      .map((artist) => ({
        artist,
        listingCount: activeCatalogItems.filter((m) => m.sellerProfileId === artist.id).length,
      }))
      .sort((a, b) => b.listingCount - a.listingCount)
      .slice(0, 6);
  }, [creators, activeCatalogItems]);

  // Filtered Shop All Catalog
  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = activeCatalogItems.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (selectedEdition !== 'All' && item.editionType !== selectedEdition) return false;
      if (selectedArtistId && item.sellerProfileId !== selectedArtistId) return false;
      if (priceFilter === 'under-5k' && item.price >= 5000) return false;
      if (priceFilter === '5k-25k' && (item.price < 5000 || item.price > 25000)) return false;
      if (priceFilter === 'above-25k' && item.price <= 25000) return false;
      if (q) {
        const hay = `${item.title} ${item.sellerName} ${item.category} ${item.medium} ${item.sellerLocation} ${item.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'featured') {
        const aInStock = a.stock > 0 ? 1 : 0;
        const bInStock = b.stock > 0 ? 1 : 0;
        if (aInStock !== bInStock) return bInStock - aInStock;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [activeCatalogItems, selectedCategory, selectedEdition, selectedArtistId, priceFilter, searchQuery, sortBy]);

  const savedWishlistItems = useMemo(
    () => activeCatalogItems.filter((item) => wishlistIds.includes(item.id)),
    [activeCatalogItems, wishlistIds]
  );

  const resolvedCartEntries = useMemo(() => {
    return martCart
      .map((entry) => {
        const item = martItems.find((m) => m.id === entry.itemId);
        if (!item) return null;
        return { ...entry, item };
      })
      .filter((x): x is { itemId: string; quantity: number; addedAt: string; item: MartItem } => Boolean(x));
  }, [martCart, martItems]);

  const cartSubtotal = resolvedCartEntries.reduce(
    (sum, entry) => sum + entry.item.price * entry.quantity,
    0
  );
  const cartShippingTotal = resolvedCartEntries.reduce(
    (sum, entry) => sum + entry.item.shippingFee,
    0
  );
  const cartGrandTotal = cartSubtotal + cartShippingTotal;

  const myBuyerOrders = useMemo(() => {
    if (!currentUser) return martOrders;
    return martOrders.filter(
      (o) => !o.buyerUserId || o.buyerUserId === currentUser.id || o.buyerEmail === currentUser.email
    );
  }, [martOrders, currentUser]);

  const scrollToSection = (sectionId: string) => {
    setIsMobileMenuOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectCollection = (category: MartCategory) => {
    setSelectedCategory(category);
    setSelectedArtistId(null);
    scrollToSection('mart-catalog');
  };

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setSelectedEdition('All');
    setPriceFilter('all');
    setSelectedArtistId(null);
    setSearchQuery('');
    setSortBy('newest');
  };

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    selectedEdition !== 'All' ||
    priceFilter !== 'all' ||
    Boolean(selectedArtistId) ||
    Boolean(searchQuery.trim());

  const openProductDetail = (item: MartItem) => {
    setSelectedItem(item);
    setSelectedImageIdx(0);
    setDetailQty(1);
  };

  const handleOpenCheckout = () => {
    if (!buyerName && (activeProfile?.name || currentUser?.name)) {
      setBuyerName(activeProfile?.name || currentUser?.name || '');
    }
    if (!buyerPhone && (activeProfile?.mobileNumber || currentUser?.phone)) {
      setBuyerPhone(activeProfile?.mobileNumber || currentUser?.phone || '');
    }
    if (!buyerEmail && (activeProfile?.email || currentUser?.email)) {
      setBuyerEmail(activeProfile?.email || currentUser?.email || '');
    }
    setCheckoutError('');
    setBagStep('checkout');
  };

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim() || !buyerPhone.trim() || !shippingAddress.trim() || !city.trim() || !postalCode.trim()) {
      setCheckoutError('Please complete your name, phone number, street address, city, and postal code.');
      return;
    }
    const created = placeMartOrder({
      buyerName,
      buyerPhone,
      buyerEmail: buyerEmail || 'collector@artistocean.com',
      shippingAddress,
      city,
      state: stateName || 'India',
      postalCode,
      paymentMethod,
    });
    if (created) {
      setConfirmedOrder(created);
      setBagStep('confirmed');
      setCheckoutError('');
    }
  };

  const handleOpenSellerStudio = () => {
    if (isProfessionalArtist && activeProfile) {
      navigateToProfileTab('ao-mart', activeProfile.id);
    } else if (!currentUser) {
      setActiveModal('onboarding');
    } else {
      showToast('Only Professional Artist and Art School profiles can list products on AO Mart.');
    }
  };

  const selectedArtistProfile = selectedArtistId
    ? creators.find((c) => c.id === selectedArtistId)
    : null;

  const renderArtworkCard = (item: MartItem, isNewTag = false) => {
    const sellerCreator = creators.find((c) => c.id === item.sellerProfileId);
    const isSoldOut = item.stock <= 0;
    const isSaved = wishlistIds.includes(item.id);
    const cleanImages = sanitizeMartImages(item.images);
    const primaryImage = cleanImages[0];
    const showSeal =
      sellerCreator &&
      isIndividualProfileForSeal(sellerCreator.profileType, sellerCreator.userType);

    return (
      <article
        key={item.id}
        className="group flex flex-col bg-white border border-stone-200/80 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-stone-900/5"
      >
        {/* Uniform 4:3 Museum Gallery Media Frame */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F2F0EB]">
          <button
            type="button"
            onClick={() => openProductDetail(item)}
            className="absolute inset-0 block h-full w-full p-0 m-0 border-0 text-left cursor-pointer focus:outline-none"
          >
            {primaryImage ? (
              <img
                src={primaryImage}
                alt={item.title}
                className="block h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-stone-400">
                <Palette className="h-9 w-9" />
              </div>
            )}
          </button>

          {/* Subtle Editorial Marker (Max 1 crisp tag — zero badge clutter) */}
          {(isSoldOut || isNewTag || item.editionType === 'Original (1 of 1)') && (
            <span className="pointer-events-none absolute top-3.5 left-3.5 bg-[#121211]/88 px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF9F6]">
              {isSoldOut
                ? 'Sold Out'
                : isNewTag
                ? 'New Arrival'
                : '1 of 1 Original'}
            </span>
          )}

          {/* Collector Save / Wishlist Toggle */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(item.id, item.title);
            }}
            aria-label={isSaved ? 'Remove from saved works' : 'Save to wishlist'}
            className={`absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-all cursor-pointer ${
              isSaved
                ? 'border-stone-900 bg-stone-900 text-white'
                : 'border-white/60 bg-white/85 text-stone-700 hover:bg-white hover:text-stone-950'
            }`}
          >
            <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>

          {/* Hover Quick Add Bar */}
          {!isSoldOut && (
            <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  addToMartCart(item.id, 1);
                  setBagStep('cart');
                  setIsBagOpen(true);
                }}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#121211]/95 hover:bg-[#121211] text-[#FAF9F6] py-2.5 text-xs font-semibold uppercase tracking-[0.16em] backdrop-blur-sm transition-colors cursor-pointer"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Quick Add to Bag</span>
              </button>
            </div>
          )}
        </div>

        {/* Clean Uniform Metadata Block */}
        <div className="flex flex-1 flex-col p-5">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-stone-500">
            {item.category}
          </p>

          <button
            type="button"
            onClick={() => openProductDetail(item)}
            className="mt-1.5 text-left fredericka-the-great-regular font-fredericka text-[22px] font-semibold leading-snug text-stone-900 hover:text-[#9A5B32] transition-colors line-clamp-1 cursor-pointer"
          >
            {item.title}
          </button>

          <p className="mt-1 text-xs text-stone-500 line-clamp-1">
            {item.medium}
            {item.dimensions ? ` · ${item.dimensions}` : ''}
          </p>

          {/* Artist Attribution Row */}
          <div className="mt-3.5 flex items-center gap-2">
            {item.sellerAvatar && (
              <img
                src={item.sellerAvatar}
                alt={item.sellerName}
                className="h-5 w-5 rounded-full object-cover border border-stone-200 shrink-0"
              />
            )}
            <button
              type="button"
              onClick={() => {
                if (sellerCreator) {
                  navigateToPublicProfile(sellerCreator.id);
                }
              }}
              className="truncate text-xs font-medium text-stone-700 hover:text-stone-950 hover:underline cursor-pointer"
            >
              {item.sellerName}
            </button>
            {showSeal && (
              <img
                src={getVerificationSealSrc(sellerCreator.verificationStatus)}
                alt={
                  sellerCreator.verificationStatus === 'verified'
                    ? 'Verified Artist'
                    : 'Verification in Progress'
                }
                className="h-4 w-4 object-contain shrink-0"
              />
            )}
          </div>

          {/* Aligned Price Baseline */}
          <div className="mt-auto pt-4 border-t border-stone-100 flex items-end justify-between gap-3">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-[16px] font-semibold text-stone-950 tabular-nums">
                  {formatINR(item.price)}
                </span>
                {item.compareAtPrice && item.compareAtPrice > item.price && (
                  <span className="text-xs text-stone-400 line-through tabular-nums">
                    {formatINR(item.compareAtPrice)}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-stone-500">
                {item.shippingFee === 0
                  ? 'Complimentary Artist Shipping'
                  : `+ ${formatINR(item.shippingFee)} artist shipping`}
              </p>
            </div>

            <button
              type="button"
              onClick={() => openProductDetail(item)}
              className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-800 hover:text-[#9A5B32] inline-flex items-center gap-1 cursor-pointer shrink-0 pb-0.5"
            >
              <span>Inspect</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="min-h-screen w-full bg-[#FAF9F6] text-stone-900 font-['Plus_Jakarta_Sans',sans-serif] selection:bg-stone-900 selection:text-[#FAF9F6]">
      {/* ================================================================= */}
      {/* 1. SLIM LUXURY BRAND ANNOUNCEMENT STRIP (<= 36px)                 */}
      {/* ================================================================= */}
      <div className="bg-[#121211] text-stone-200 border-b border-stone-800">
        <div className="mx-auto flex h-9 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10 text-xs tracking-[0.12em]">
          <p className="truncate uppercase text-stone-300">
            AO Mart Flagship · Original Works Packaged &amp; Shipped Directly by Verified Artists
          </p>
          <button
            type="button"
            onClick={() => setCurrentView('landing')}
            className="hidden sm:inline-flex items-center gap-1 uppercase text-stone-300 hover:text-[#FAF9F6] transition-colors shrink-0 ml-4 cursor-pointer"
          >
            <span>AO Home</span>
            <ArrowUpRight className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* 2. DEDICATED AO MART STANDALONE BRAND HEADER                      */}
      {/* ================================================================= */}
      <header className="sticky top-0 z-40 w-full bg-[#FAF9F6]/95 backdrop-blur-md border-b border-stone-200/90">
        <div className="mx-auto flex h-18 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          {/* Left: AO MART Brand Lockup */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden flex h-9 w-9 items-center justify-center border border-stone-300 bg-white text-stone-800 cursor-pointer"
              aria-label="Toggle AO Mart Menu"
            >
              {isMobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                handleResetFilters();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center text-left cursor-pointer group focus:outline-none"
              aria-label="AO Mart by Artistocean Home"
            >
              <img
                src="/assets/aistudio/ao-mart-logo_c9fdd1bb.svg"
                alt="AO Mart by Artistocean"
                className="h-9 sm:h-11 w-auto object-contain block transition-opacity group-hover:opacity-80"
              />
            </button>
          </div>

          {/* Center: Single-Line Brand Shopping Navigation (Matches Artist Ocean Menu Font Size) */}
          <nav
            aria-label="AO Mart Shop Navigation"
            className="hidden lg:flex items-center gap-5 xl:gap-6 text-sm font-medium text-stone-700 shrink-0"
          >
            <button
              type="button"
              onClick={() => scrollToSection('mart-new-arrivals')}
              className="hover:text-[#9A5B32] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              New Arrivals
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('mart-collections')}
              className="hover:text-[#9A5B32] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Collections
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('mart-catalog')}
              className="hover:text-[#9A5B32] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Shop All
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('mart-atelier')}
              className="hover:text-[#9A5B32] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Direct Craft
            </button>
            {featuredArtistStudios.length > 0 && (
              <button
                type="button"
                onClick={() => scrollToSection('mart-studios')}
                className="hover:text-[#9A5B32] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Studios
              </button>
            )}
            <span className="h-4 w-px bg-stone-200/95 shrink-0" aria-hidden="true" />
            <button
              type="button"
              onClick={() => {
                setCurrentView('landing');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="group inline-flex items-center gap-1.5 rounded-xl border border-stone-200/95 bg-[#FAF8F4] hover:bg-white hover:border-[#D4BE8C] px-2.5 py-1 shadow-[0_1px_2px_rgba(11,30,56,0.04)] transition-all whitespace-nowrap shrink-0 cursor-pointer active:scale-95 focus:outline-none"
              title="Visit ArtistOcean Main Platform"
              aria-label="Go to Artist Ocean"
            >
              <img
                src={ARTIST_OCEAN_LOGO_ICON_PATH}
                alt=""
                aria-hidden="true"
                className="h-4 w-[18px] object-contain shrink-0"
              />
              <span
                className="inline-flex items-center text-xs font-bold uppercase tracking-tight leading-none"
                style={{
                  fontFamily:
                    "'Roboto Condensed', 'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                }}
              >
                <span className="text-[#0A2566]">ARTIST</span>
                <span className="ml-1 bg-gradient-to-r from-[#0066FF] via-[#00A3FF] to-[#00D2B4] bg-clip-text text-transparent">
                  OCEAN
                </span>
              </span>
            </button>
          </nav>

          {/* Right: Collector Utility Bar (Search, Sell, Wishlist, Orders, Bag) */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setIsHeaderSearchOpen((prev) => !prev);
                if (!isHeaderSearchOpen) {
                  setTimeout(() => {
                    const input = document.getElementById('ao-mart-header-search');
                    input?.focus();
                  }, 50);
                }
              }}
              className="flex h-9 w-9 items-center justify-center border border-stone-200 bg-white text-stone-700 hover:border-stone-400 hover:text-stone-950 transition-colors cursor-pointer"
              title="Search AO Mart"
              aria-label="Search AO Mart"
            >
              <Search className="h-4 w-4" />
            </button>

            {isProfessionalArtist && (
              <button
                type="button"
                onClick={handleOpenSellerStudio}
                className="hidden xl:inline-flex items-center gap-1.5 border border-stone-300 bg-white hover:border-stone-900 px-3 py-2 text-sm font-semibold text-stone-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Store className="h-4 w-4 text-[#9A5B32]" />
                <span>Seller Studio</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsWishlistOpen(true)}
              className="relative flex h-9 items-center gap-1.5 border border-stone-200 bg-white hover:border-stone-400 px-2.5 sm:px-3 text-sm font-medium text-stone-800 transition-colors cursor-pointer"
              title="Saved Collector Works"
            >
              <Heart className={`h-4 w-4 ${savedWishlistItems.length > 0 ? 'fill-[#9A5B32] text-[#9A5B32]' : 'text-stone-700'}`} />
              <span className="hidden md:inline text-sm">Saved</span>
              {savedWishlistItems.length > 0 && (
                <span className="text-xs font-bold text-[#9A5B32] tabular-nums">
                  {savedWishlistItems.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsOrdersOpen(true)}
              className="flex h-9 items-center gap-1.5 border border-stone-200 bg-white hover:border-stone-400 px-2.5 sm:px-3 text-sm font-medium text-stone-800 transition-colors cursor-pointer"
              title="Track My Orders"
            >
              <Receipt className="h-4 w-4 text-stone-700" />
              <span className="hidden md:inline text-sm">Orders</span>
              {myBuyerOrders.length > 0 && (
                <span className="text-xs font-bold text-stone-900 tabular-nums">
                  ({myBuyerOrders.length})
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setBagStep('cart');
                setIsBagOpen(true);
              }}
              className="inline-flex h-9 items-center gap-2 bg-[#121211] hover:bg-stone-800 px-3.5 sm:px-4 text-[#FAF9F6] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Bag</span>
              <span className="inline-flex min-w-4 items-center justify-center bg-[#FAF9F6] px-1.5 py-0.2 text-xs font-bold text-[#121211] tabular-nums">
                {martCartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Expandable Header Search Bar */}
        {isHeaderSearchOpen && (
          <div className="border-t border-stone-200 bg-white">
            <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-4 sm:px-6 lg:px-10 py-3">
              <Search className="h-4 w-4 text-stone-400 shrink-0" />
              <input
                id="ao-mart-header-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    scrollToSection('mart-catalog');
                  }
                }}
                placeholder="Search original paintings, ceramic sculptures, artists, mediums, or cities..."
                className="w-full bg-transparent text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-xs font-medium text-stone-500 hover:text-stone-900 cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  scrollToSection('mart-catalog');
                  setIsHeaderSearchOpen(false);
                }}
                className="bg-[#121211] text-[#FAF9F6] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer shrink-0"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setIsHeaderSearchOpen(false)}
                className="p-1 text-stone-400 hover:text-stone-800 cursor-pointer"
                aria-label="Close search"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Mobile Dropdown Brand Navigation */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-stone-200 bg-[#FAF9F6] px-4 py-4 space-y-1.5">
            <button
              type="button"
              onClick={() => scrollToSection('mart-new-arrivals')}
              className="block w-full text-left py-2 text-sm font-medium text-stone-800 hover:text-[#9A5B32] cursor-pointer"
            >
              New Arrivals
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('mart-collections')}
              className="block w-full text-left py-2 text-sm font-medium text-stone-800 hover:text-[#9A5B32] cursor-pointer"
            >
              Curated Collections
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('mart-catalog')}
              className="block w-full text-left py-2 text-sm font-medium text-stone-800 hover:text-[#9A5B32] cursor-pointer"
            >
              Shop All Artworks
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('mart-atelier')}
              className="block w-full text-left py-2 text-sm font-medium text-stone-800 hover:text-[#9A5B32] cursor-pointer"
            >
              Direct Artist Fulfillment
            </button>
            <div className="pt-3 pb-2 border-t border-stone-200">
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setCurrentView('landing');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="group inline-flex items-center gap-1.5 rounded-xl border border-stone-200/95 bg-[#FAF8F4] hover:bg-white hover:border-[#D4BE8C] px-2.5 py-1.5 shadow-[0_1px_2px_rgba(11,30,56,0.04)] transition-all cursor-pointer active:scale-95"
                title="Visit ArtistOcean Main Platform"
                aria-label="Go to Artist Ocean"
              >
                <img
                  src={ARTIST_OCEAN_LOGO_ICON_PATH}
                  alt=""
                  aria-hidden="true"
                  className="h-4 w-[18px] object-contain shrink-0"
                />
                <span
                  className="inline-flex items-center text-xs font-bold uppercase tracking-tight leading-none"
                  style={{
                    fontFamily:
                      "'Roboto Condensed', 'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                  }}
                >
                  <span className="text-[#0A2566]">ARTIST</span>
                  <span className="ml-1 bg-gradient-to-r from-[#0066FF] via-[#00A3FF] to-[#00D2B4] bg-clip-text text-transparent">
                    OCEAN
                  </span>
                </span>
              </button>
            </div>
            <div className="pt-2 border-t border-stone-200 flex items-center justify-between gap-3">
              {isProfessionalArtist ? (
                <button
                  type="button"
                  onClick={handleOpenSellerStudio}
                  className="text-sm font-semibold text-[#9A5B32] cursor-pointer"
                >
                  Open Seller Studio →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveModal('onboarding')}
                  className="text-sm font-semibold text-[#9A5B32] cursor-pointer"
                >
                  Sell as Artist →
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* ================================================================= */}
      {/* 3. FULL-BLEED EDITORIAL CAMPAIGN HERO                             */}
      {/* ================================================================= */}
      <section className="relative w-full min-h-[54vh] lg:min-h-[60vh] flex items-end overflow-hidden bg-[#181715]">
        <img
          src={galleryHeroImg}
          alt="AO Mart Curated Art Flagship Gallery"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(16,15,13,0.82) 0%, rgba(16,15,13,0.52) 48%, rgba(16,15,13,0.18) 100%), linear-gradient(180deg, rgba(16,15,13,0.12) 0%, rgba(16,15,13,0.68) 100%)',
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14 sm:py-20 lg:py-24">
          <div className="max-w-2xl space-y-6">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#E6C3A5]">
              AO Mart · Curated Digital Flagship
            </p>

            <h1 className="fredericka-the-great-regular font-fredericka text-5xl sm:text-6xl lg:text-[72px] font-medium leading-[1.03] tracking-[-0.01em] text-[#FAF9F6]">
              Collect Original Art.
              <br />
              <span className="italic font-normal text-[#F0DFCE]">Directly From the Studio.</span>
            </h1>

            <p className="max-w-xl text-sm sm:text-base leading-relaxed text-stone-200/95">
              Discover museum-grade original paintings, sculptural ceramics, archival prints, and handcrafted editions listed directly by verified Professional Artists on Artistocean.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={() => scrollToSection('mart-new-arrivals')}
                className="inline-flex items-center gap-2.5 bg-[#FAF9F6] hover:bg-white text-[#121211] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] transition-all cursor-pointer"
              >
                <span>Shop New Arrivals</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('mart-collections')}
                className="inline-flex items-center gap-2 border border-[#FAF9F6]/55 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-[#FAF9F6] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] transition-all cursor-pointer"
              >
                <span>Explore Collections</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 4. SECTION 1: NEW ARRIVALS — FRESH FROM THE STUDIO                */}
      {/* ================================================================= */}
      <section
        id="mart-new-arrivals"
        className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-16 sm:py-20 scroll-mt-20"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-stone-200/90">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#9A5B32]">
              Just Released
            </p>
            <h2 className="mt-2 fredericka-the-great-regular font-fredericka text-4xl sm:text-5xl font-medium tracking-tight text-stone-950">
              New Arrivals
            </h2>
            <p className="mt-2 text-sm text-stone-600 max-w-xl">
              Fresh studio releases published directly by independent Professional Artists. Every piece is prepared and dispatched from the creator&apos;s own atelier.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: 'All New' },
                { id: 'originals', label: '1-of-1 Originals' },
                { id: 'editions', label: 'Limited & Prints' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setNewArrivalsTab(tab.id)}
                className={`px-4 py-2 text-xs font-semibold uppercase tracking-[0.15em] transition-colors cursor-pointer border ${
                  newArrivalsTab === tab.id
                    ? 'border-[#121211] bg-[#121211] text-[#FAF9F6]'
                    : 'border-stone-200 bg-white text-stone-600 hover:border-stone-400 hover:text-stone-950'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {newArrivalsItems.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
            {newArrivalsItems.map((item) => renderArtworkCard(item, true))}
          </div>
        ) : (
          /* Refined Editorial Inaugural Launch Block when no artworks are listed yet */
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 border border-stone-200/90 bg-white overflow-hidden">
            <div className="lg:col-span-7 relative min-h-[300px] sm:min-h-[380px] bg-[#F2F0EB]">
              <img
                src={collectionPaintingsImg}
                alt="Curated Studio Paintings Waiting for Inaugural Release"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/50 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-[#FAF9F6]">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#F0DFCE]">
                  Curatorial Open Call
                </p>
                <p className="mt-1 fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl font-medium">
                  The Inaugural Studio Drop Awaits Its First Masterpiece
                </p>
              </div>
            </div>

            <div className="lg:col-span-5 p-8 sm:p-10 lg:p-12 flex flex-col justify-between bg-white">
              <div className="space-y-4">
                <span className="inline-block text-xs font-semibold uppercase tracking-[0.22em] text-[#9A5B32]">
                  Zero Simulated Listings · 100% Real Artists
                </span>
                <h3 className="fredericka-the-great-regular font-fredericka text-3xl font-medium text-stone-950 leading-tight">
                  {activeCatalogItems.length === 0
                    ? 'New Arrivals Populate Live as Professional Artists Publish Works'
                    : 'No Works Match This New Arrivals Filter Yet'}
                </h3>
                <p className="text-sm text-stone-600 leading-relaxed">
                  AO Mart displays exclusively real artworks listed by verified Professional Artists on Artistocean. As soon as an artist publishes a painting, sculpture, or edition from their Seller Studio, it premieres right here in New Arrivals.
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-stone-100 flex flex-wrap items-center gap-3">
                {isProfessionalArtist ? (
                  <button
                    type="button"
                    onClick={handleOpenSellerStudio}
                    className="inline-flex items-center gap-2 bg-[#121211] hover:bg-stone-800 text-[#FAF9F6] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer"
                  >
                    <Store className="h-4 w-4" />
                    <span>Publish First Artwork</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveModal('onboarding')}
                    className="inline-flex items-center gap-2 bg-[#121211] hover:bg-stone-800 text-[#FAF9F6] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer"
                  >
                    <Store className="h-4 w-4" />
                    <span>Join as Professional Artist</span>
                  </button>
                )}

                {newArrivalsTab !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setNewArrivalsTab('all')}
                    className="border border-stone-300 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-stone-700 hover:border-stone-900 cursor-pointer"
                  >
                    View All New
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ================================================================= */}
      {/* 5. SECTION 2: CURATED COLLECTIONS — SHOP BY DISCIPLINE            */}
      {/* ================================================================= */}
      <section
        id="mart-collections"
        className="w-full bg-[#F3F1EC] border-y border-stone-200/80 py-16 sm:py-20 scroll-mt-20"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#9A5B32]">
                Curated Departments
              </p>
              <h2 className="mt-2 fredericka-the-great-regular font-fredericka text-4xl sm:text-5xl font-medium tracking-tight text-stone-950">
                Shop by Collection
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                handleResetFilters();
                scrollToSection('mart-catalog');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-stone-800 hover:text-[#9A5B32] transition-colors cursor-pointer"
            >
              <span>Browse All Disciplines</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {CURATED_COLLECTIONS.map((col) => {
              const liveCount = activeCatalogItems.filter((item) =>
                col.matchCategories.includes(item.category)
              ).length;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => handleSelectCollection(col.category)}
                  className="group relative flex flex-col text-left bg-white border border-stone-200/80 overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-stone-900/5 cursor-pointer"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-200">
                    <img
                      src={col.image}
                      alt={col.title}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="fredericka-the-great-regular font-fredericka text-2xl font-semibold text-stone-950 group-hover:text-[#9A5B32] transition-colors">
                          {col.title}
                        </h3>
                        <ArrowRight className="h-4 w-4 text-stone-400 transition-transform group-hover:translate-x-1 group-hover:text-[#9A5B32] shrink-0" />
                      </div>
                      <p className="mt-1.5 text-xs text-stone-600 leading-relaxed">
                        {col.subtitle}
                      </p>
                    </div>
                    <p className="mt-4 pt-3 border-t border-stone-100 text-xs font-semibold uppercase tracking-[0.16em] text-stone-500 tabular-nums">
                      {liveCount} {liveCount === 1 ? 'Work Available' : 'Works Available'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 6. SECTION 3: COMPLETE SHOP ALL CATALOG                           */}
      {/* ================================================================= */}
      <section
        id="mart-catalog"
        className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-16 sm:py-20 scroll-mt-20"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#9A5B32]">
              The Complete Archive
            </p>
            <h2 className="mt-2 fredericka-the-great-regular font-fredericka text-4xl sm:text-5xl font-medium tracking-tight text-stone-950">
              Shop All Artworks
            </h2>
          </div>

          <p className="text-xs font-medium uppercase tracking-[0.16em] text-stone-500 tabular-nums">
            Showing {filteredItems.length} of {activeCatalogItems.length} Listed Works
          </p>
        </div>

        {/* Category Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-3 border-b border-stone-200/90 no-scrollbar">
          {MART_CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#121211] text-[#FAF9F6]'
                    : 'text-stone-600 hover:bg-stone-200/60 hover:text-stone-950'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Refined Filter & Sort Toolbar */}
        <div className="mt-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by artwork, artist, medium, or city..."
              className="w-full border border-stone-300 bg-white pl-10 pr-8 py-2.5 text-xs text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-stone-500 mr-1">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filter:</span>
            </div>

            <select
              value={selectedEdition}
              onChange={(e) => setSelectedEdition(e.target.value as 'All' | MartEditionType)}
              className="border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-800 focus:border-stone-900 focus:outline-none cursor-pointer"
            >
              <option value="All">All Editions</option>
              <option value="Original (1 of 1)">Original (1 of 1)</option>
              <option value="Signed Limited Edition">Signed Limited Edition</option>
              <option value="Open Edition / Merch">Open Edition / Merch</option>
            </select>

            <select
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value as PriceFilter)}
              className="border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-800 focus:border-stone-900 focus:outline-none cursor-pointer"
            >
              <option value="all">All Prices</option>
              <option value="under-5k">Under ₹5,000</option>
              <option value="5k-25k">₹5,000 – ₹25,000</option>
              <option value="above-25k">Above ₹25,000</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-800 focus:border-stone-900 focus:outline-none cursor-pointer"
            >
              <option value="newest">Sort: Newest</option>
              <option value="featured">Sort: Available First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-semibold text-[#9A5B32] hover:underline px-2 py-2 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Active Artist / Art School Storefront Filter Notice */}
        {selectedArtistProfile && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-stone-200 bg-white px-4 py-3 text-xs">
            <span className="text-stone-700">
              Viewing {isArtSchoolProfile(selectedArtistProfile) ? 'Art School storefront' : 'studio catalog'} for{' '}
              <strong className="text-stone-950">
                {selectedArtistProfile.artistName || selectedArtistProfile.name}
              </strong>
            </span>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigateToPublicProfile(selectedArtistProfile.id)}
                className="inline-flex items-center gap-1.5 text-[#9A5B32] hover:text-stone-950 font-semibold cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>
                  {isArtSchoolProfile(selectedArtistProfile) ? 'Back to Art School Profile' : 'Back to Profile'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedArtistId(null)}
                className="text-stone-500 hover:text-stone-950 font-semibold cursor-pointer"
              >
                View All AO Mart
              </button>
            </div>
          </div>
        )}

        {/* 3-Column Museum-Grade Product Grid */}
        {filteredItems.length > 0 ? (
          <div className="mt-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredItems.map((item) => renderArtworkCard(item, false))}
          </div>
        ) : (
          <div className="mt-10 border border-stone-200 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center border border-stone-200 bg-[#FAF9F6] text-stone-700">
              <Palette className="h-5 w-5" />
            </div>
            <h3 className="mt-5 fredericka-the-great-regular font-fredericka text-3xl font-medium text-stone-950">
              {activeCatalogItems.length === 0
                ? 'The AO Mart Showroom Is Ready for Artists'
                : 'No Works Match Your Current Filters'}
            </h3>
            <p className="mx-auto mt-2.5 max-w-md text-sm text-stone-600 leading-relaxed">
              {activeCatalogItems.length === 0
                ? 'Professional Artists can publish original artworks, prints, and collectibles directly from My Profile → AO Mart. Each artist sets their own pricing, packaging, and shipping terms.'
                : 'Try clearing one or more filters or switching categories to explore available pieces.'}
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="border border-stone-300 bg-white hover:border-stone-900 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-stone-900 cursor-pointer"
                >
                  Clear All Filters
                </button>
              )}

              {isProfessionalArtist ? (
                <button
                  type="button"
                  onClick={handleOpenSellerStudio}
                  className="inline-flex items-center gap-2 bg-[#121211] hover:bg-stone-800 text-[#FAF9F6] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
                >
                  <Store className="h-4 w-4" />
                  <span>Add Artwork from My Profile</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveModal('onboarding')}
                  className="inline-flex items-center gap-2 bg-[#121211] hover:bg-stone-800 text-[#FAF9F6] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
                >
                  <Store className="h-4 w-4" />
                  <span>Become a Professional Artist Seller</span>
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* ================================================================= */}
      {/* 7. SECTION 4: THE ATELIER PROMISE — DIRECT ARTIST FULFILLMENT     */}
      {/* ================================================================= */}
      <section
        id="mart-atelier"
        className="w-full bg-[#161514] text-[#FAF9F6] scroll-mt-20"
      >
        <div className="mx-auto max-w-[1440px] grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 relative min-h-[340px] lg:min-h-[540px]">
            <img
              src={atelierPackagingImg}
              alt="Artist carefully wrapping an original painting in archival packaging"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="lg:col-span-6 px-6 sm:px-10 lg:px-14 py-14 sm:py-16 lg:py-20 flex flex-col justify-center">
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#D8A47F]">
              The Marketplace Standard
            </p>
            <h2 className="mt-3 fredericka-the-great-regular font-fredericka text-4xl sm:text-5xl font-medium leading-[1.08] text-[#FAF9F6]">
              Packaged by the Hands
              <br />
              <span className="italic font-normal text-[#EBD6C5]">That Created the Work.</span>
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-stone-300 max-w-xl">
              Artistocean (AO Mart) operates strictly as a direct-to-collector digital marketplace. Works never sit in anonymous warehouses—each Professional Artist personally prepares museum-grade protective packaging and manages courier delivery straight from their studio to your door.
            </p>

            <div className="mt-9 grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8 border-t border-stone-800">
              <div>
                <ShieldCheck className="h-5 w-5 text-[#D8A47F]" />
                <h3 className="mt-3 text-xs font-bold uppercase tracking-[0.15em] text-[#FAF9F6]">
                  Studio Provenance
                </h3>
                <p className="mt-1.5 text-xs text-stone-400 leading-relaxed">
                  Listed exclusively by registered Professional Artists with verified Artistocean identities.
                </p>
              </div>
              <div>
                <Package className="h-5 w-5 text-[#D8A47F]" />
                <h3 className="mt-3 text-xs font-bold uppercase tracking-[0.15em] text-[#FAF9F6]">
                  Artist Packaging
                </h3>
                <p className="mt-1.5 text-xs text-stone-400 leading-relaxed">
                  Custom protective crates, archival glassine, and rigid art boxes chosen for each medium.
                </p>
              </div>
              <div>
                <Truck className="h-5 w-5 text-[#D8A47F]" />
                <h3 className="mt-3 text-xs font-bold uppercase tracking-[0.15em] text-[#FAF9F6]">
                  Direct Delivery
                </h3>
                <p className="mt-1.5 text-xs text-stone-400 leading-relaxed">
                  Live packing, dispatch, and courier tracking updates shared directly inside My Orders.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 8. SECTION 5: FEATURED ARTIST STUDIOS                             */}
      {/* ================================================================= */}
      {featuredArtistStudios.length > 0 && (
        <section
          id="mart-studios"
          className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-16 sm:py-20 scroll-mt-20"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-stone-200/90">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#9A5B32]">
                Independent Makers
              </p>
              <h2 className="mt-2 fredericka-the-great-regular font-fredericka text-4xl sm:text-5xl font-medium tracking-tight text-stone-950">
                Featured Artist Studios
              </h2>
            </div>
            <p className="text-xs text-stone-500">
              Select any studio to browse works available from that artist.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredArtistStudios.map(({ artist, listingCount }) => (
              <div
                key={artist.id}
                className="flex items-center justify-between gap-4 border border-stone-200/90 bg-white p-5 transition-colors hover:border-stone-400"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={artist.avatar}
                    alt={artist.artistName || artist.name}
                    className="h-13 w-13 rounded-full object-cover border border-stone-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="truncate fredericka-the-great-regular font-fredericka text-xl font-semibold text-stone-950">
                        {artist.artistName || artist.name}
                      </h3>
                      {isIndividualProfileForSeal(artist.profileType, artist.userType) && (
                        <img
                          src={getVerificationSealSrc(artist.verificationStatus)}
                          alt="Verification Seal"
                          className="h-4 w-4 object-contain shrink-0"
                        />
                      )}
                    </div>
                    <p className="truncate text-xs text-stone-500">
                      {artist.primaryCategory} · {artist.locality || artist.state || 'India'}
                    </p>
                    <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#9A5B32] tabular-nums">
                      {listingCount} {listingCount === 1 ? 'Work in Mart' : 'Works in Mart'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  {listingCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedArtistId(artist.id);
                        setSelectedCategory('All');
                        scrollToSection('mart-catalog');
                      }}
                      className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-900 hover:text-[#9A5B32] cursor-pointer"
                    >
                      Shop Works →
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => navigateToPublicProfile(artist.id)}
                    className="text-xs text-stone-500 hover:text-stone-900 cursor-pointer"
                  >
                    Portfolio
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* 9. DEDICATED AO MART BRAND FOOTER                                 */}
      {/* ================================================================= */}
      <footer className="bg-[#111110] text-stone-300 border-t border-stone-800">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
            {/* Col 1: Brand Manifesto */}
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center">
                <img
                  src="/assets/aistudio/ao-mart-logo_c9fdd1bb.svg"
                  alt="AO Mart by Artistocean"
                  className="h-10 sm:h-12 w-auto object-contain block brightness-0 invert opacity-95"
                />
              </div>
              <p className="text-xs leading-relaxed text-stone-400 max-w-sm">
                The dedicated shopping flagship for verified Artistocean Professional Artists. Every artwork is listed, packaged, and shipped directly from the artist&apos;s independent studio.
              </p>
            </div>

            {/* Col 2: Departments */}
            <div className="lg:col-span-3 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#FAF9F6]">
                Departments
              </h4>
              <ul className="space-y-2 text-xs text-stone-400">
                {CURATED_COLLECTIONS.map((col) => (
                  <li key={col.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectCollection(col.category)}
                      className="hover:text-[#FAF9F6] transition-colors cursor-pointer"
                    >
                      {col.title}
                    </button>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      handleResetFilters();
                      scrollToSection('mart-catalog');
                    }}
                    className="hover:text-[#FAF9F6] transition-colors cursor-pointer"
                  >
                    Shop All Artworks
                  </button>
                </li>
              </ul>
            </div>

            {/* Col 3: Collector Care */}
            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#FAF9F6]">
                Collector Care
              </h4>
              <ul className="space-y-2 text-xs text-stone-400">
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setBagStep('cart');
                      setIsBagOpen(true);
                    }}
                    className="hover:text-[#FAF9F6] transition-colors cursor-pointer"
                  >
                    Shopping Bag ({martCartCount})
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setIsWishlistOpen(true)}
                    className="hover:text-[#FAF9F6] transition-colors cursor-pointer"
                  >
                    Saved Works ({savedWishlistItems.length})
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setIsOrdersOpen(true)}
                    className="hover:text-[#FAF9F6] transition-colors cursor-pointer"
                  >
                    Track My Orders
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('mart-atelier')}
                    className="hover:text-[#FAF9F6] transition-colors cursor-pointer"
                  >
                    Artist Delivery Terms
                  </button>
                </li>
              </ul>
            </div>

            {/* Col 4: For Artists & Parent Platform */}
            <div className="lg:col-span-3 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#FAF9F6]">
                For Professional Artists
              </h4>
              <p className="text-xs text-stone-400 leading-relaxed">
                Manage listings, packaging notes, and buyer dispatches from your Artistocean studio.
              </p>
              <div className="pt-1 flex flex-col items-start gap-2.5">
                <button
                  type="button"
                  onClick={handleOpenSellerStudio}
                  className="inline-flex items-center gap-1.5 border border-stone-600 hover:border-[#FAF9F6] px-4 py-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#FAF9F6] transition-colors cursor-pointer"
                >
                  <Store className="h-3.5 w-3.5" />
                  <span>{isProfessionalArtist ? 'Open Seller Studio' : 'Apply as Artist Seller'}</span>
                </button>

                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    setCurrentView('landing');
                  }}
                  className="inline-flex items-center gap-2 pt-1 opacity-90 hover:opacity-100 transition-opacity"
                  aria-label="Return to Artist Ocean Home"
                >
                  <ArtistOceanLogo isDark={true} size="xs" showText={true} />
                  <ExternalLink className="h-3 w-3 text-stone-400" />
                </a>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-stone-800/90 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500">
            <p>© {new Date().getFullYear()} AO Mart by Artistocean. Direct-from-Studio Fine Art Marketplace.</p>
            <p>All packaging &amp; deliveries fulfilled independently by participating Professional Artists.</p>
          </div>
        </div>
      </footer>

      {/* ================================================================= */}
      {/* MODAL: PRODUCT DETAIL VIEW (CONTIGUOUS LUXURY PDP)                */}
      {/* ================================================================= */}
      {liveSelectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/75 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedItem(null);
          }}
        >
          <div className="relative w-full max-w-5xl bg-[#FAF9F6] border border-stone-300 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
            <button
              type="button"
              onClick={() => setSelectedItem(null)}
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center bg-white/95 border border-stone-200 text-stone-700 hover:text-stone-950 cursor-pointer"
              aria-label="Close product detail"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-12 overflow-y-auto">
              {/* Left: Gallery Visuals */}
              <div className="lg:col-span-7 bg-[#F1EFE9] p-6 sm:p-8 flex flex-col justify-between">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-white border border-stone-200/80">
                  {liveSelectedItemImages[selectedImageIdx] || liveSelectedItemImages[0] ? (
                    <img
                      src={liveSelectedItemImages[selectedImageIdx] || liveSelectedItemImages[0]}
                      alt={liveSelectedItem.title}
                      className="absolute inset-0 block h-full w-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-stone-400">
                      <Palette className="h-12 w-12" />
                    </div>
                  )}
                </div>

                {liveSelectedItemImages.length > 1 && (
                  <div className="mt-4 flex items-center gap-2.5 overflow-x-auto pb-1">
                    {liveSelectedItemImages.map((img, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedImageIdx(idx)}
                        className={`h-16 w-20 shrink-0 overflow-hidden border-2 transition-all cursor-pointer ${
                          selectedImageIdx === idx
                            ? 'border-stone-950'
                            : 'border-transparent opacity-65 hover:opacity-100'
                        }`}
                      >
                        <img src={img} alt={`${liveSelectedItem.title} view ${idx + 1}`} className="h-full w-full object-cover block" />
                      </button>
                    ))}
                  </div>
                )}

                {/* Artwork Specifications Strip */}
                <div className="mt-6 grid grid-cols-3 gap-4 border-t border-stone-300/70 pt-5 text-xs">
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
                      Medium
                    </span>
                    <span className="mt-1 block font-semibold text-stone-900">{liveSelectedItem.medium}</span>
                  </div>
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
                      Dimensions
                    </span>
                    <span className="mt-1 block font-semibold text-stone-900">{liveSelectedItem.dimensions}</span>
                  </div>
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
                      Edition &amp; Year
                    </span>
                    <span className="mt-1 block font-semibold text-stone-900">
                      {liveSelectedItem.yearCreated} · {liveSelectedItem.editionType}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right: Contiguous Purchase Module */}
              <div className="lg:col-span-5 bg-white p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9A5B32]">
                    {liveSelectedItem.category}
                  </p>

                  <h2 className="fredericka-the-great-regular font-fredericka text-3xl sm:text-4xl font-semibold text-stone-950 leading-tight">
                    {liveSelectedItem.title}
                  </h2>

                  {/* Artist Studio Row */}
                  <div className="flex items-center justify-between gap-3 py-3 border-y border-stone-200">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {liveSelectedItem.sellerAvatar && (
                        <img
                          src={liveSelectedItem.sellerAvatar}
                          alt={liveSelectedItem.sellerName}
                          className="h-9 w-9 rounded-full object-cover border border-stone-200 shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-stone-900 truncate">
                          {liveSelectedItem.sellerName}
                        </p>
                        <p className="text-xs text-stone-500 flex items-center gap-1 truncate">
                          <MapPin className="h-3 w-3 shrink-0" />
                          <span>{liveSelectedItem.sellerLocation}</span>
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const targetId = liveSelectedItem.sellerProfileId;
                        setSelectedItem(null);
                        navigateToPublicProfile(targetId);
                      }}
                      className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-700 hover:text-stone-950 underline cursor-pointer shrink-0"
                    >
                      Studio
                    </button>
                  </div>

                  {/* Price & Availability */}
                  <div>
                    <div className="flex items-baseline gap-3">
                      <span className="text-2xl font-bold text-stone-950 tabular-nums">
                        {formatINR(liveSelectedItem.price)}
                      </span>
                      {liveSelectedItem.compareAtPrice && liveSelectedItem.compareAtPrice > liveSelectedItem.price && (
                        <span className="text-sm text-stone-400 line-through tabular-nums">
                          {formatINR(liveSelectedItem.compareAtPrice)}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-stone-500">
                      {liveSelectedItem.shippingFee === 0
                        ? 'Complimentary artist shipping'
                        : `+ ${formatINR(liveSelectedItem.shippingFee)} artist shipping`}{' '}
                      ·{' '}
                      <span className={liveSelectedItem.stock > 0 ? 'text-emerald-700 font-semibold' : 'text-rose-600 font-semibold'}>
                        {liveSelectedItem.stock > 0 ? `${liveSelectedItem.stock} available` : 'Sold out'}
                      </span>
                    </p>
                  </div>

                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                    {liveSelectedItem.description}
                  </p>

                  {/* Artist Packaging & Delivery Breakdown */}
                  <div className="bg-[#FAF9F6] border border-stone-200 p-4 space-y-2 text-xs">
                    <div className="flex items-center gap-1.5 font-bold uppercase tracking-[0.12em] text-stone-900 text-xs">
                      <Package className="h-3.5 w-3.5 text-[#9A5B32]" />
                      <span>Direct Artist Packaging &amp; Delivery</span>
                    </div>
                    <p className="text-stone-600">
                      <strong className="text-stone-900">Packaging:</strong> {liveSelectedItem.packagingType}
                    </p>
                    <p className="text-stone-600">
                      <strong className="text-stone-900">Dispatch Window:</strong> {liveSelectedItem.dispatchTime} ({liveSelectedItem.deliveryCoverage})
                    </p>
                    {liveSelectedItem.fulfillmentNote && (
                      <p className="text-stone-500 italic">{liveSelectedItem.fulfillmentNote}</p>
                    )}
                    <p className="pt-1.5 border-t border-stone-200 text-xs text-stone-500">
                      AO Mart is a marketplace; the artist handles packaging and courier delivery directly.
                    </p>
                  </div>
                </div>

                {/* Quantity + Buy CTA + Save */}
                <div className="space-y-3 pt-2">
                  {liveSelectedItem.stock > 0 && (
                    <div className="flex items-center gap-3">
                      <div className="flex items-center border border-stone-300 bg-white">
                        <button
                          type="button"
                          onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                          className="px-3 py-2.5 text-stone-700 hover:bg-stone-100 cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-4 text-xs font-bold tabular-nums">{detailQty}</span>
                        <button
                          type="button"
                          onClick={() => setDetailQty((q) => Math.min(liveSelectedItem.stock, q + 1))}
                          className="px-3 py-2.5 text-stone-700 hover:bg-stone-100 cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          addToMartCart(liveSelectedItem.id, detailQty);
                          setSelectedItem(null);
                          setBagStep('cart');
                          setIsBagOpen(true);
                        }}
                        className="flex-1 inline-flex items-center justify-center gap-2 bg-[#121211] hover:bg-stone-800 text-[#FAF9F6] py-3 text-xs font-bold uppercase tracking-[0.16em] transition-colors cursor-pointer"
                      >
                        <ShoppingBag className="h-4 w-4" />
                        <span>Add to Bag · {formatINR(liveSelectedItem.price * detailQty)}</span>
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => toggleWishlist(liveSelectedItem.id, liveSelectedItem.title)}
                    className="w-full inline-flex items-center justify-center gap-2 border border-stone-300 bg-white hover:border-stone-900 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-stone-800 transition-colors cursor-pointer"
                  >
                    <Heart
                      className={`h-3.5 w-3.5 ${
                        wishlistIds.includes(liveSelectedItem.id)
                          ? 'fill-[#9A5B32] text-[#9A5B32]'
                          : 'text-stone-600'
                      }`}
                    />
                    <span>
                      {wishlistIds.includes(liveSelectedItem.id) ? 'Saved in Collector Wishlist' : 'Save to Wishlist'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SLIDE-OVER DRAWER: SAVED / COLLECTOR WISHLIST                     */}
      {/* ================================================================= */}
      {isWishlistOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-stone-950/60 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsWishlistOpen(false);
          }}
        >
          <div className="flex h-full w-full max-w-md flex-col bg-[#FAF9F6] shadow-2xl border-l border-stone-200">
            <div className="flex items-center justify-between border-b border-stone-200 bg-white px-6 py-5">
              <div>
                <h2 className="fredericka-the-great-regular font-fredericka text-2xl font-semibold text-stone-950">
                  Saved Works
                </h2>
                <p className="text-xs text-stone-500">
                  {savedWishlistItems.length} {savedWishlistItems.length === 1 ? 'artwork' : 'artworks'} curated for later
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsWishlistOpen(false)}
                className="p-2 text-stone-500 hover:text-stone-950 cursor-pointer"
                aria-label="Close wishlist"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {savedWishlistItems.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <Heart className="mx-auto h-8 w-8 text-stone-300" />
                  <p className="fredericka-the-great-regular font-fredericka text-2xl text-stone-800">
                    Your Wishlist Is Empty
                  </p>
                  <p className="text-xs text-stone-500 max-w-xs mx-auto leading-relaxed">
                    Tap the heart icon on any original painting, sculpture, or edition to keep track of works you love.
                  </p>
                </div>
              ) : (
                savedWishlistItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-4 bg-white border border-stone-200 p-3.5"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setIsWishlistOpen(false);
                        openProductDetail(item);
                      }}
                      className="relative h-20 w-24 shrink-0 overflow-hidden bg-stone-100 cursor-pointer"
                    >
                      {sanitizeMartImages(item.images)[0] && (
                        <img src={sanitizeMartImages(item.images)[0]} alt={item.title} className="absolute inset-0 h-full w-full object-cover block" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-xs uppercase tracking-[0.14em] text-stone-500">
                          {item.sellerName}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setIsWishlistOpen(false);
                            openProductDetail(item);
                          }}
                          className="text-left fredericka-the-great-regular font-fredericka text-lg font-semibold text-stone-950 line-clamp-1 hover:text-[#9A5B32] cursor-pointer"
                        >
                          {item.title}
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2">
                        <span className="text-sm font-bold text-stone-950 tabular-nums">
                          {formatINR(item.price)}
                        </span>
                        <div className="flex items-center gap-2">
                          {item.stock > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                addToMartCart(item.id, 1);
                                setIsWishlistOpen(false);
                                setBagStep('cart');
                                setIsBagOpen(true);
                              }}
                              className="bg-[#121211] text-[#FAF9F6] px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer"
                            >
                              Add to Bag
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => toggleWishlist(item.id, item.title)}
                            className="p-1 text-stone-400 hover:text-rose-600 cursor-pointer"
                            aria-label="Remove saved work"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SLIDE-OVER DRAWER: SHOPPING BAG & CHECKOUT                        */}
      {/* ================================================================= */}
      {isBagOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-stone-950/60 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsBagOpen(false);
          }}
        >
          <div className="flex h-full w-full max-w-lg flex-col bg-[#FAF9F6] shadow-2xl border-l border-stone-200">
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-stone-200 bg-white px-6 py-5">
              <div>
                <h2 className="fredericka-the-great-regular font-fredericka text-2xl font-semibold text-stone-950">
                  {bagStep === 'cart'
                    ? 'Shopping Bag'
                    : bagStep === 'checkout'
                    ? 'Collector Checkout'
                    : 'Order Confirmed'}
                </h2>
                <p className="text-xs text-stone-500">
                  {bagStep === 'cart'
                    ? `${martCartCount} ${martCartCount === 1 ? 'artwork' : 'artworks'} selected`
                    : bagStep === 'checkout'
                    ? 'Direct studio fulfillment & payment'
                    : 'Your artist has been notified'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsBagOpen(false)}
                className="p-2 text-stone-500 hover:text-stone-950 cursor-pointer"
                aria-label="Close bag"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Step 1: Cart Items */}
            {bagStep === 'cart' && (
              <>
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {resolvedCartEntries.length === 0 ? (
                    <div className="py-20 text-center space-y-3">
                      <ShoppingBag className="mx-auto h-9 w-9 text-stone-300" />
                      <p className="fredericka-the-great-regular font-fredericka text-2xl text-stone-800">
                        Your Shopping Bag Is Empty
                      </p>
                      <p className="text-xs text-stone-500 max-w-xs mx-auto leading-relaxed">
                        Explore New Arrivals and Curated Collections to acquire original works directly from artists.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setIsBagOpen(false);
                          scrollToSection('mart-catalog');
                        }}
                        className="mt-2 inline-flex items-center gap-2 bg-[#121211] text-[#FAF9F6] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
                      >
                        <span>Explore Artworks</span>
                      </button>
                    </div>
                  ) : (
                    resolvedCartEntries.map(({ item, quantity }) => (
                      <div
                        key={item.id}
                        className="flex gap-4 bg-white border border-stone-200 p-4"
                      >
                        <div className="relative h-22 w-24 shrink-0 overflow-hidden bg-stone-100">
                          {sanitizeMartImages(item.images)[0] && (
                            <img src={sanitizeMartImages(item.images)[0]} alt={item.title} className="absolute inset-0 h-full w-full object-cover block" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1 flex flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-500 truncate">
                                {item.sellerName}
                              </p>
                              <h3 className="fredericka-the-great-regular font-fredericka text-lg font-semibold text-stone-950 truncate">
                                {item.title}
                              </h3>
                              <p className="text-xs text-stone-500">
                                {item.shippingFee === 0
                                  ? 'Complimentary artist shipping'
                                  : `+ ${formatINR(item.shippingFee)} shipping`}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromMartCart(item.id)}
                              className="p-1 text-stone-400 hover:text-rose-600 cursor-pointer"
                              aria-label="Remove item"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="flex items-center border border-stone-300">
                              <button
                                type="button"
                                onClick={() => updateMartCartQuantity(item.id, quantity - 1)}
                                className="px-2 py-1 text-stone-700 hover:bg-stone-100 cursor-pointer"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="px-3 text-xs font-bold tabular-nums">{quantity}</span>
                              <button
                                type="button"
                                onClick={() => updateMartCartQuantity(item.id, Math.min(item.stock, quantity + 1))}
                                className="px-2 py-1 text-stone-700 hover:bg-stone-100 cursor-pointer"
                                aria-label="Increase quantity"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <span className="text-sm font-bold text-stone-950 tabular-nums">
                              {formatINR(item.price * quantity)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {resolvedCartEntries.length > 0 && (
                  <div className="border-t border-stone-200 bg-white p-6 space-y-4">
                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between text-stone-600">
                        <span>Artworks Subtotal</span>
                        <span className="font-semibold text-stone-900 tabular-nums">
                          {formatINR(cartSubtotal)}
                        </span>
                      </div>
                      <div className="flex justify-between text-stone-600">
                        <span>Artist Packaging &amp; Shipping</span>
                        <span className="font-semibold text-stone-900 tabular-nums">
                          {cartShippingTotal === 0 ? 'Complimentary' : formatINR(cartShippingTotal)}
                        </span>
                      </div>
                      <div className="flex justify-between border-t border-stone-200 pt-2.5 text-sm font-bold text-stone-950">
                        <span>Estimated Total</span>
                        <span className="tabular-nums">{formatINR(cartGrandTotal)}</span>
                      </div>
                    </div>

                    <p className="text-xs text-stone-500 leading-relaxed">
                      AO Mart is a marketplace. Packaging and delivery are coordinated directly by each participating artist.
                    </p>

                    <button
                      type="button"
                      onClick={handleOpenCheckout}
                      className="w-full inline-flex items-center justify-center gap-2 bg-[#121211] hover:bg-stone-800 text-[#FAF9F6] py-3.5 text-xs font-bold uppercase tracking-[0.16em] transition-colors cursor-pointer"
                    >
                      <span>Proceed to Checkout</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </>
            )}

            {/* Step 2: Checkout Form */}
            {bagStep === 'checkout' && (
              <form onSubmit={handleConfirmOrder} className="flex flex-1 flex-col overflow-hidden">
                <div className="flex-1 overflow-y-auto p-6 space-y-5">
                  {checkoutError && (
                    <div className="border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
                      {checkoutError}
                    </div>
                  )}

                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-stone-700">
                      1. Delivery Details
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        value={buyerName}
                        onChange={(e) => setBuyerName(e.target.value)}
                        placeholder="Full Name *"
                        className="border border-stone-300 bg-white px-3.5 py-2.5 text-xs text-stone-900 focus:border-stone-900 focus:outline-none"
                      />
                      <input
                        type="tel"
                        required
                        value={buyerPhone}
                        onChange={(e) => setBuyerPhone(e.target.value)}
                        placeholder="Phone Number *"
                        className="border border-stone-300 bg-white px-3.5 py-2.5 text-xs text-stone-900 focus:border-stone-900 focus:outline-none"
                      />
                    </div>
                    <input
                      type="email"
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                      placeholder="Email Address (for order updates)"
                      className="w-full border border-stone-300 bg-white px-3.5 py-2.5 text-xs text-stone-900 focus:border-stone-900 focus:outline-none"
                    />
                    <textarea
                      required
                      rows={2}
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      placeholder="Street Address, Apartment / Landmark *"
                      className="w-full border border-stone-300 bg-white px-3.5 py-2.5 text-xs text-stone-900 focus:border-stone-900 focus:outline-none"
                    />
                    <div className="grid grid-cols-3 gap-2.5">
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="City *"
                        className="border border-stone-300 bg-white px-3 py-2.5 text-xs text-stone-900 focus:border-stone-900 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={stateName}
                        onChange={(e) => setStateName(e.target.value)}
                        placeholder="State"
                        className="border border-stone-300 bg-white px-3 py-2.5 text-xs text-stone-900 focus:border-stone-900 focus:outline-none"
                      />
                      <input
                        type="text"
                        required
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        placeholder="PIN Code *"
                        className="border border-stone-300 bg-white px-3 py-2.5 text-xs text-stone-900 focus:border-stone-900 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-stone-700">
                      2. Payment Method
                    </h3>
                    <div className="grid grid-cols-3 gap-2.5">
                      {[
                        { id: 'upi' as const, label: 'UPI', icon: Smartphone },
                        { id: 'card' as const, label: 'Card', icon: CreditCard },
                        { id: 'cod' as const, label: 'COD', icon: Banknote },
                      ].map((method) => {
                        const Icon = method.icon;
                        const active = paymentMethod === method.id;
                        return (
                          <button
                            key={method.id}
                            type="button"
                            onClick={() => setPaymentMethod(method.id)}
                            className={`flex flex-col items-center gap-1.5 border py-3 text-xs font-semibold transition-colors cursor-pointer ${
                              active
                                ? 'border-[#121211] bg-[#121211] text-[#FAF9F6]'
                                : 'border-stone-300 bg-white text-stone-700 hover:border-stone-500'
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                            <span>{method.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border border-stone-200 bg-white p-4 text-xs text-stone-600 leading-relaxed">
                    <strong className="text-stone-900 block mb-1">
                      Direct Artist Fulfillment Policy
                    </strong>
                    Your shipping contact will be shared with the selling Professional Artist so they can safely package and courier your artwork directly.
                  </div>
                </div>

                <div className="border-t border-stone-200 bg-white p-6 space-y-3">
                  <div className="flex items-center justify-between text-sm font-bold text-stone-950">
                    <span>Total Payable</span>
                    <span className="tabular-nums">{formatINR(cartGrandTotal)}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setBagStep('cart')}
                      className="border border-stone-300 px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-stone-700 hover:border-stone-900 cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="flex-1 bg-[#121211] hover:bg-stone-800 text-[#FAF9F6] py-3 text-xs font-bold uppercase tracking-[0.16em] cursor-pointer"
                    >
                      Place Order · {formatINR(cartGrandTotal)}
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Step 3: Order Confirmed Receipt */}
            {bagStep === 'confirmed' && confirmedOrder && (
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="border border-emerald-200 bg-emerald-50/70 p-6 text-center space-y-2">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-emerald-700 text-white">
                    <Check className="h-5 w-5" />
                  </div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-800">
                    Order Confirmed
                  </p>
                  <h3 className="fredericka-the-great-regular font-fredericka text-3xl font-semibold text-stone-950">
                    {confirmedOrder.orderNumber}
                  </h3>
                  <p className="text-xs text-stone-600">
                    The artist studio has received your order and will prepare archival packaging &amp; dispatch updates shortly.
                  </p>
                </div>

                <div className="bg-white border border-stone-200 p-4 space-y-3 text-xs">
                  <div className="flex justify-between text-stone-600">
                    <span>Deliver To</span>
                    <span className="font-semibold text-stone-900 text-right">
                      {confirmedOrder.buyerName} · {confirmedOrder.city}
                    </span>
                  </div>
                  <div className="flex justify-between text-stone-600">
                    <span>Payment</span>
                    <span className="font-semibold uppercase text-stone-900">
                      {confirmedOrder.paymentMethod}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-stone-100 pt-2.5 font-bold text-stone-950">
                    <span>Total Paid / Due</span>
                    <span className="tabular-nums">{formatINR(confirmedOrder.grandTotal)}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsBagOpen(false);
                      setIsOrdersOpen(true);
                    }}
                    className="w-full bg-[#121211] text-[#FAF9F6] py-3 text-xs font-bold uppercase tracking-[0.16em] cursor-pointer"
                  >
                    Track in My Orders
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsBagOpen(false)}
                    className="w-full border border-stone-300 bg-white py-3 text-xs font-semibold uppercase tracking-[0.14em] text-stone-800 cursor-pointer"
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SLIDE-OVER DRAWER: MY ORDERS & LIVE ARTIST TRACKING               */}
      {/* ================================================================= */}
      {isOrdersOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-stone-950/60 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsOrdersOpen(false);
          }}
        >
          <div className="flex h-full w-full max-w-lg flex-col bg-[#FAF9F6] shadow-2xl border-l border-stone-200">
            <div className="flex items-center justify-between border-b border-stone-200 bg-white px-6 py-5">
              <div>
                <h2 className="fredericka-the-great-regular font-fredericka text-2xl font-semibold text-stone-950">
                  My Orders
                </h2>
                <p className="text-xs text-stone-500">
                  Live packing &amp; courier dispatch updates from artists
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOrdersOpen(false)}
                className="p-2 text-stone-500 hover:text-stone-950 cursor-pointer"
                aria-label="Close orders"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {myBuyerOrders.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <Receipt className="mx-auto h-9 w-9 text-stone-300" />
                  <p className="fredericka-the-great-regular font-fredericka text-2xl text-stone-800">
                    No Orders Yet
                  </p>
                  <p className="text-xs text-stone-500 max-w-xs mx-auto leading-relaxed">
                    Once you acquire an artwork on AO Mart, your order receipt and live studio shipping status appear here.
                  </p>
                </div>
              ) : (
                myBuyerOrders.map((order) => (
                  <div key={order.id} className="bg-white border border-stone-200 p-5 space-y-4">
                    <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                      <div>
                        <p className="text-xs font-bold text-stone-950 tabular-nums">
                          {order.orderNumber}
                        </p>
                        <p className="text-xs text-stone-500">
                          {new Date(order.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}{' '}
                          · {order.paymentMethod.toUpperCase()}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-stone-950 tabular-nums">
                        {formatINR(order.grandTotal)}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {order.items.map((oi) => (
                        <div key={`${order.id}-${oi.itemId}`} className="flex gap-3">
                          {oi.image && (
                            <img
                              src={oi.image}
                              alt={oi.title}
                              className="h-14 w-16 object-cover bg-stone-100 shrink-0"
                            />
                          )}
                          <div className="min-w-0 flex-1 text-xs">
                            <p className="font-semibold text-stone-900 truncate">{oi.title}</p>
                            <p className="text-xs text-stone-500">
                              Studio: {oi.sellerName} · Qty {oi.quantity}
                            </p>
                            <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#9A5B32]">
                              <CheckCircle2 className="h-3 w-3 shrink-0" />
                              <span>{ORDER_STATUS_LABEL[oi.status] || oi.status}</span>
                            </p>
                            {oi.trackingNote && (
                              <p className="mt-1 bg-[#FAF9F6] border border-stone-200 px-2.5 py-1.5 text-xs text-stone-700">
                                <strong>Artist Note:</strong> {oi.trackingNote}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
