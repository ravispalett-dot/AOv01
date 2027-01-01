import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import {
  Download,
  Share2,
  Copy,
  Check,
  MapPin,
  Phone,
  Printer,
  CheckCircle2,
  ExternalLink,
  CreditCard,
  BadgeCheck,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { CreatorProfile, SocialLink, CreativeCategory } from '../types';
import { UserPersonaConfig } from '../utils/userPersona';
import { ArtistOceanBadgeLogo } from './ArtistOceanBadgeLogo';
import { getArtistOceanId, isProfessionalArtist } from '../utils/artistOceanId';
import {
  getPublicProfileDisplayUrl,
  getPublicProfileUrl,
} from '../utils/publicProfileUrl';
import {
  getVerificationSealSrc,
  getIndividualTierSealSrc,
  isIndividualProfileForSeal,
} from './seals/MembershipSeal';

interface DigitalVisitingCardToolProps {
  creator: CreatorProfile;
  isOwnProfile: boolean;
  persona: UserPersonaConfig;
  registeredUserType: string;
  isArtist: boolean;
  isStudent: boolean;
  isExplorer: boolean;
  isPrime: boolean;
  currentDisciplines: CreativeCategory[];
  creatorSocials: SocialLink[];
  explorerMobile: string;
  showToast: (msg: string) => void;
}

export const DigitalVisitingCardTool: React.FC<DigitalVisitingCardToolProps> = ({
  creator,
  isOwnProfile: _isOwnProfile,
  persona: _persona,
  registeredUserType,
  isArtist,
  isStudent,
  isExplorer,
  isPrime,
  currentDisciplines,
  creatorSocials: _creatorSocials,
  explorerMobile,
  showToast,
}) => {
  const [activeFormat, setActiveFormat] = useState<'business-card' | 'id-card'>('business-card');
  const [isExporting, setIsExporting] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  const hiddenCanvasRef = useRef<HTMLCanvasElement>(null);

  // 1. User Name (Font: Fredericka the Great)
  const userName = creator.artistName || creator.name || 'Ravi Kumar';

  // 2. Creative Persona / Role (Font: Roboto Regular)
  const personaRole =
    registeredUserType ||
    creator.userType ||
    (isStudent
      ? 'Art Student'
      : isArtist
      ? 'Professional Artist'
      : 'Art Explorer');

  // Check if user is a Professional Artist
  const isProfessional = isArtist || isProfessionalArtist(personaRole);

  // 10. Unique & Permanent 8-Character Artist Ocean ID (for Professional Artists)
  // Conditions: 8 Characters -> 'AO' + State (2/3 letters) + District (1/2 letters) + numbers starting from 102
  const artistOceanId = getArtistOceanId(creator);

  // 3. Art Discipline: Bold and Caps (Font: Roboto Condensed)
  const disciplinesRaw =
    currentDisciplines.length > 0
      ? currentDisciplines.join(' · ')
      : creator.primaryCategory || 'Visual Art';
  const disciplinesText = disciplinesRaw.toUpperCase();

  // Additional Field: Art Professional Services (inherited from My Profile, capped to 150 chars)
  const artProfessionalServices = (
    creator.professionalServices ||
    creator.artProfessionalServices ||
    'Custom Folk Commissions · Acoustic Music Scoring · Live Stagecraft & Cultural Workshops'
  ).slice(0, 150);

  // 4. Mobile Number
  const mobileNumber = explorerMobile
    ? explorerMobile.startsWith('+')
      ? explorerMobile
      : `+91 ${explorerMobile.replace(/\D/g, '').slice(-10)}`
    : '+91 99642 37328';

  // 6. Both Seals: Verification Seal (Verification in Progress -> Verified) + Role / Membership Tier Seal (Basic -> Prime)
  const showIndividualSeals = isIndividualProfileForSeal(creator.profileType, creator.userType);
  const isVerifiedAccount = creator.verificationStatus === 'verified';
  const verifiedSealSrc = showIndividualSeals ? getVerificationSealSrc(creator.verificationStatus) : '';
  const membershipSealSrc = showIndividualSeals
    ? getIndividualTierSealSrc(isPrime ? 'prime' : 'basic', creator.userType, isExplorer, creator.profileType)
    : '';

  // 7. Address (Locality, District, State, Nation)
  const locality = creator.locality || 'Indiranagar';
  const district = creator.district || 'Bangalore';
  const state = creator.state || 'Karnataka';
  const nation = 'India';
  const fullAddress = [locality, district, state, nation].filter(Boolean).join(', ');

  // 8. Artist Ocean profile link & QR Code (canonical artistocean.art/username)
  const displayProfileLink = getPublicProfileDisplayUrl(creator);
  const canonicalProfileUrl = getPublicProfileUrl(creator);

  // 9. Circles belonged: Nation, State, District
  const nationalCircleName = `National Circle: ${nation}`;
  const stateCircleName = `State Circle: ${state}`;
  const districtCircleName = `District Circle: ${district}`;

  // Preload Fredericka the Great & other brand fonts immediately on mount
  useEffect(() => {
    if (document.fonts) {
      document.fonts.load('48px "Fredericka the Great"');
      document.fonts.load('44px "Fredericka the Great"');
      document.fonts.load('400 48px "Fredericka the Great"');
    }
  }, []);

  // Generate QR Code data URL
  useEffect(() => {
    QRCode.toDataURL(canonicalProfileUrl, {
      width: 400,
      margin: 1,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error('Failed to generate QR Code', err));
  }, [canonicalProfileUrl]);

  // ============================================================================
  // HIGH-RESOLUTION JPEG EXPORT ENGINE VIA HTML5 CANVAS (300 DPI CRISP RENDER)
  // ============================================================================
  const handleDownloadJPEG = async () => {
    setIsExporting(true);
    const cardTitle = activeFormat === 'business-card' ? 'Business Card' : 'ID Card';
    showToast(`⏳ Rendering high-resolution 300 DPI ${cardTitle} JPEG...`);

    try {
      const canvas = hiddenCanvasRef.current;
      if (!canvas) throw new Error('Canvas element not found');

      // Ensure website fonts are fully loaded
      if (document.fonts) {
        await document.fonts.ready;
        try {
          await Promise.all([
            document.fonts.load('48px "Fredericka the Great"'),
            document.fonts.load('44px "Fredericka the Great"'),
            document.fonts.load('400 48px "Fredericka the Great"'),
            document.fonts.load('400 44px "Fredericka the Great"'),
            document.fonts.load('700 24px "Roboto Condensed"'),
            document.fonts.load('400 20px "Roboto"'),
            document.fonts.load('700 28px "Roboto Condensed"'),
          ]);
        } catch (fontErr) {
          console.warn('Font preload warning:', fontErr);
        }
      }

      const loadImage = (src: string): Promise<HTMLImageElement | null> => {
        return new Promise((resolve) => {
          if (!src) return resolve(null);
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => resolve(img);
          img.onerror = () => resolve(null);
          img.src = src;
        });
      };

      const [verifiedImg, membershipImg, qrImg, avatarImg, logoImg] = await Promise.all([
        loadImage(verifiedSealSrc),
        loadImage(membershipSealSrc),
        loadImage(qrDataUrl),
        loadImage(creator.avatar || ''),
        loadImage('/assets/aistudio/AO-icons-02_49f9cfa6.svg'),
      ]);

      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Could not get 2D canvas context');

      // ------------------------------------------------------------------------
      // RENDER FORMAT A: BUSINESS CARD (Plane clean design, 1400 x 800, 300 DPI)
      // ------------------------------------------------------------------------
      if (activeFormat === 'business-card') {
        const w = 1400;
        const h = 800;
        canvas.width = w;
        canvas.height = h;

        // 1. Plane Clean Background (No background patterns)
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);

        // Fine outer border
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 2;
        ctx.strokeRect(20, 20, w - 40, h - 40);

        // 2. Top Header: Logo + Both Seals
        const logoX = 60;
        const logoY = 55;

        // Peacock Emblem
        if (logoImg) {
          ctx.drawImage(logoImg, logoX, logoY + 2, 62, 52);
        } else {
          ctx.fillStyle = '#00A3FF';
          ctx.beginPath();
          ctx.arc(logoX + 30, logoY + 30, 26, 0, Math.PI * 2);
          ctx.fill();
        }

        // Brand Text
        ctx.fillStyle = '#0E2F6B';
        ctx.font = '700 28px "Roboto Condensed", "Roboto", sans-serif';
        ctx.fillText('ARTIST', logoX + 70, logoY + 32);

        ctx.fillStyle = '#00A3FF';
        ctx.fillText('OCEAN', logoX + 185, logoY + 32);

        // Tagline
        ctx.fillStyle = '#64748B';
        ctx.font = '600 13px "Roboto Condensed", sans-serif';
        ctx.fillText('Create. Showcase. Connect.', logoX + 72, logoY + 52);

        // Both Seals on Top Right
        const sealSize = 64;
        const sealsRightX = w - 60;

        if (membershipImg) {
          ctx.drawImage(membershipImg, sealsRightX - sealSize * 2 - 16, logoY - 5, sealSize, sealSize);
        }
        if (verifiedImg) {
          ctx.drawImage(verifiedImg, sealsRightX - sealSize, logoY - 5, sealSize, sealSize);
        }

        // Divider
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(60, 140);
        ctx.lineTo(w - 60, 140);
        ctx.stroke();

        // 3. Main Body - Left Column
        const leftColX = 60;

        // 1. User Name in "Fredericka the Great"
        ctx.fillStyle = '#0F172A';
        ctx.font = '400 48px "Fredericka the Great", cursive, serif';
        ctx.fillText(userName, leftColX, 210);

        // 2. Creative Persona / Role in "Roboto"
        ctx.fillStyle = '#475569';
        ctx.font = '500 18px "Roboto", sans-serif';
        ctx.fillText(personaRole, leftColX, 245);

        // Prominent Artist Ocean ID Badge (Condition: 8 characters for Professional Artists)
        if (isProfessional) {
          ctx.fillStyle = '#0F172A';
          ctx.beginPath();
          ctx.roundRect(leftColX + 320, 222, 230, 32, [8, 8, 8, 8]);
          ctx.fill();

          ctx.fillStyle = '#00E5C8';
          ctx.font = '700 12px "Roboto Condensed", sans-serif';
          ctx.fillText('ARTIST OCEAN ID: ', leftColX + 332, 243);

          ctx.fillStyle = '#FFFFFF';
          ctx.font = '700 16px "Roboto Condensed", sans-serif';
          ctx.fillText(artistOceanId, leftColX + 440, 244);
        }

        // 3. Art Discipline: Bold and Caps in "Roboto Condensed"
        ctx.fillStyle = '#0E2F6B';
        ctx.font = '800 20px "Roboto Condensed", sans-serif';
        ctx.fillText(`ART DISCIPLINE: ${disciplinesText}`, leftColX, 305);

        // Underline
        ctx.fillStyle = '#F1F5F9';
        ctx.fillRect(leftColX, 320, 680, 2);

        // Additional Field: Art Professional Services (inherited from My Profile)
        if (artProfessionalServices) {
          ctx.fillStyle = '#0F172A';
          ctx.font = '800 16px "Roboto Condensed", sans-serif';
          ctx.fillText('SERVICES:', leftColX, 355);

          ctx.fillStyle = '#475569';
          ctx.font = '400 15px "Roboto", sans-serif';
          const maxCanvasLen = 65;
          const displayServices =
            artProfessionalServices.length > maxCanvasLen
              ? artProfessionalServices.slice(0, maxCanvasLen - 3) + '...'
              : artProfessionalServices;
          ctx.fillText(displayServices, leftColX + 90, 355);
        }

        // 4. Mobile Number
        ctx.fillStyle = '#0F172A';
        ctx.font = '700 18px "Roboto Condensed", sans-serif';
        ctx.fillText(`📞  Mobile:  ${mobileNumber}`, leftColX, 405);

        // 7. Address (Locality, District, State, Nation)
        ctx.fillStyle = '#334155';
        ctx.font = '400 17px "Roboto", sans-serif';
        ctx.fillText(`📍  Address:  ${fullAddress}`, leftColX, 455);

        // 4. Main Body - Right Column: QR Code + Profile Link
        const rightColX = 800;
        if (qrImg) {
          const qrSize = 150;
          ctx.strokeStyle = '#CBD5E1';
          ctx.lineWidth = 1;
          ctx.strokeRect(rightColX, 175, qrSize + 20, qrSize + 20);
          ctx.drawImage(qrImg, rightColX + 10, 185, qrSize, qrSize);

          ctx.fillStyle = '#0E2F6B';
          ctx.font = '700 13px "Roboto Condensed", sans-serif';
          ctx.fillText('SCAN PROFILE QR', rightColX + 28, 375);

          ctx.fillStyle = '#0078B8';
          ctx.font = '700 15px "Roboto Condensed", sans-serif';
          ctx.fillText(displayProfileLink, rightColX, 410);
        }

        // Vertical separator
        ctx.strokeStyle = '#F1F5F9';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(760, 160);
        ctx.lineTo(760, 520);
        ctx.stroke();

        // 5. Item 9: Circles Belonged (Nation, State, District)
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(60, 540);
        ctx.lineTo(w - 60, 540);
        ctx.stroke();

        const circlesY = 590;
        ctx.fillStyle = '#475569';
        ctx.font = '800 14px "Roboto Condensed", sans-serif';
        ctx.fillText('CIRCLES BELONGED:', 60, circlesY);

        let curPillX = 230;
        const circleItems = [
          { label: `🌐 ${nationalCircleName}`, bg: '#F8FAFC', border: '#CBD5E1', text: '#0F172A' },
          { label: `🏛️ ${stateCircleName}`, bg: '#F0F9FF', border: '#BAE6FD', text: '#0369A1' },
          { label: `📍 ${districtCircleName}`, bg: '#F1F5F9', border: '#CBD5E1', text: '#334155' },
        ];

        circleItems.forEach((c) => {
          ctx.font = '700 16px "Roboto Condensed", sans-serif';
          const textMetrics = ctx.measureText(c.label);
          const pillWidth = textMetrics.width + 30;

          ctx.fillStyle = c.bg;
          ctx.strokeStyle = c.border;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(curPillX, circlesY - 26, pillWidth, 38, [10, 10, 10, 10]);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = c.text;
          ctx.fillText(c.label, curPillX + 15, circlesY);

          curPillX += pillWidth + 15;
        });

        // 6. Bottom Footer
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(60, 710);
        ctx.lineTo(w - 60, 710);
        ctx.stroke();

        ctx.fillStyle = '#64748B';
        ctx.font = '600 13px "Roboto Condensed", sans-serif';
        ctx.fillText('Official Artist Ocean Digital Visiting Card', 60, 750);

        if (isProfessional) {
          ctx.fillStyle = '#0F172A';
          ctx.font = '800 14px monospace';
          ctx.textAlign = 'right';
          ctx.fillText(`Official Artist Ocean ID: ${artistOceanId}`, w - 60, 750);
          ctx.textAlign = 'left';
        }
      }

      // ------------------------------------------------------------------------
      // RENDER FORMAT B: OFFICIAL ID CARD (1400 x 880, 300 DPI)
      // ------------------------------------------------------------------------
      else {
        const w = 1400;
        const h = 880;
        canvas.width = w;
        canvas.height = h;

        // Base ID Card Canvas with subtle gradient header
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);

        // Header Background Banner
        const bannerGrad = ctx.createLinearGradient(0, 0, w, 0);
        bannerGrad.addColorStop(0, '#0A192F');
        bannerGrad.addColorStop(0.5, '#0E2F6B');
        bannerGrad.addColorStop(1, '#0078B8');
        ctx.fillStyle = bannerGrad;
        ctx.fillRect(0, 0, w, 140);

        // Golden accent line
        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(0, 137, w, 5);

        // Outer Border
        ctx.strokeStyle = '#CBD5E1';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(15, 15, w - 30, h - 30);

        // Header Left: Artist Ocean Logo in White/Cyan
        const logoX = 50;
        const logoY = 40;

        if (logoImg) {
          ctx.drawImage(logoImg, logoX, logoY + 2, 58, 49);
        } else {
          ctx.fillStyle = '#00A3FF';
          ctx.beginPath();
          ctx.arc(logoX + 28, logoY + 28, 25, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 28px "Roboto Condensed", "Roboto", sans-serif';
        ctx.fillText('ARTIST', logoX + 68, logoY + 30);

        ctx.fillStyle = '#00E5C8';
        ctx.fillText('OCEAN', logoX + 180, logoY + 30);

        ctx.fillStyle = '#E2E8F0';
        ctx.font = '700 12px "Roboto Condensed", sans-serif';
        ctx.fillText('OFFICIAL PROFESSIONAL IDENTITY CARD', logoX + 70, logoY + 50);

        // Header Right: Both Authentic Seals
        const sealSize = 75;
        const sealsRightX = w - 60;
        if (membershipImg) {
          ctx.drawImage(membershipImg, sealsRightX - sealSize * 2 - 20, 32, sealSize, sealSize);
        }
        if (verifiedImg) {
          ctx.drawImage(verifiedImg, sealsRightX - sealSize, 32, sealSize, sealSize);
        }

        // Left Column: Portrait Avatar
        const avatarX = 65;
        const avatarY = 185;
        const avatarSize = 250;

        // Avatar Frame & Glow
        ctx.strokeStyle = '#0E2F6B';
        ctx.lineWidth = 4;
        ctx.strokeRect(avatarX, avatarY, avatarSize, avatarSize);

        if (avatarImg) {
          ctx.drawImage(avatarImg, avatarX, avatarY, avatarSize, avatarSize);
        } else {
          ctx.fillStyle = '#E2E8F0';
          ctx.fillRect(avatarX, avatarY, avatarSize, avatarSize);
        }

        // Verified Practitioner Banner under photo
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(avatarX, avatarY + avatarSize + 15, avatarSize, 38);
        ctx.fillStyle = '#00E5C8';
        ctx.font = '800 13px "Roboto Condensed", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('VERIFIED PRACTITIONER', avatarX + avatarSize / 2, avatarY + avatarSize + 39);
        ctx.textAlign = 'left';

        // Center Column: Details & Prominent Artist Ocean ID
        const centerColX = 360;

        // Permanent Artist Ocean ID Box (Prominently Highlighted)
        ctx.fillStyle = '#0A192F';
        ctx.beginPath();
        ctx.roundRect(centerColX, 185, 520, 68, [12, 12, 12, 12]);
        ctx.fill();

        ctx.strokeStyle = '#00E5C8';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#94A3B8';
        ctx.font = '700 13px "Roboto Condensed", sans-serif';
        ctx.fillText('PERMANENT ARTIST OCEAN ID', centerColX + 22, 212);

        ctx.fillStyle = '#00E5C8';
        ctx.font = '700 32px "Roboto Condensed", sans-serif';
        ctx.fillText(artistOceanId, centerColX + 22, 245);

        ctx.fillStyle = '#38BDF8';
        ctx.font = '700 12px "Roboto Condensed", sans-serif';
        ctx.fillText('8-CHAR UNIQUE CREDENTIAL', centerColX + 330, 230);

        // 1. User Name in Fredericka the Great
        ctx.fillStyle = '#0F172A';
        ctx.font = '400 44px "Fredericka the Great", cursive, serif';
        ctx.fillText(userName, centerColX, 315);

        // 2. Creative Persona / Role in Roboto
        ctx.fillStyle = '#475569';
        ctx.font = '500 20px "Roboto", sans-serif';
        ctx.fillText(personaRole, centerColX, 350);

        // 3. Art Discipline: Bold and Caps in Roboto Condensed
        ctx.fillStyle = '#0E2F6B';
        ctx.font = '700 22px "Roboto Condensed", sans-serif';
        ctx.fillText(`ART DISCIPLINE: ${disciplinesText}`, centerColX, 405);

        // Line
        ctx.fillStyle = '#CBD5E1';
        ctx.fillRect(centerColX, 425, 520, 2);

        // Location & Mobile
        ctx.fillStyle = '#1E293B';
        ctx.font = '700 17px "Roboto Condensed", sans-serif';
        ctx.fillText(`📞  Mobile:  ${mobileNumber}`, centerColX, 465);

        ctx.fillStyle = '#334155';
        ctx.font = '400 17px "Roboto", sans-serif';
        ctx.fillText(`📍  Address:  ${fullAddress}`, centerColX, 510);

        // Regional Circles
        ctx.fillStyle = '#64748B';
        ctx.font = '700 14px "Roboto Condensed", sans-serif';
        ctx.fillText(`🏛️  Circles:  ${nationalCircleName} · ${stateCircleName} · ${districtCircleName}`, centerColX, 555);

        // Right Column: QR Code + Verification
        const rightColX = 940;
        if (qrImg) {
          const qrBoxSize = 220;
          ctx.fillStyle = '#F8FAFC';
          ctx.beginPath();
          ctx.roundRect(rightColX, 185, qrBoxSize, 340, [12, 12, 12, 12]);
          ctx.fill();

          ctx.strokeStyle = '#CBD5E1';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.drawImage(qrImg, rightColX + 20, 205, 180, 180);

          ctx.fillStyle = '#0A192F';
          ctx.font = '800 13px "Roboto Condensed", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('SCAN VERIFIED ID', rightColX + qrBoxSize / 2, 420);

          ctx.fillStyle = '#0078B8';
          ctx.font = '700 13px "Roboto Condensed", sans-serif';
          ctx.fillText(displayProfileLink, rightColX + qrBoxSize / 2, 445);

          ctx.fillStyle = '#10B981';
          ctx.font = '800 12px "Roboto Condensed", sans-serif';
          ctx.fillText('✓ AUTHENTICATED CREDENTIAL', rightColX + qrBoxSize / 2, 480);
          ctx.textAlign = 'left';
        }

        // Bottom Footer Bar
        ctx.fillStyle = '#F1F5F9';
        ctx.fillRect(0, h - 85, w, 85);

        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, h - 85);
        ctx.lineTo(w, h - 85);
        ctx.stroke();

        ctx.fillStyle = '#475569';
        ctx.font = '700 14px "Roboto Condensed", sans-serif';
        ctx.fillText('Artist Ocean Cultural Network · Permanent Identity Document', 60, h - 40);

        ctx.fillStyle = '#0F172A';
        ctx.font = '800 16px monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`ARTIST OCEAN ID: ${artistOceanId}`, w - 60, h - 40);
        ctx.textAlign = 'left';
      }

      // Convert Canvas to High-Resolution JPEG Blob
      canvas.toBlob(
        (blob) => {
          if (!blob) throw new Error('Failed to generate JPEG blob');

          const safeName = userName.replace(/[^a-zA-Z0-9]/g, '_');
          const filePrefix = activeFormat === 'business-card' ? 'BusinessCard' : 'IDCard';
          const fileName = `ArtistOcean_${filePrefix}_${safeName}.jpg`;

          const downloadUrl = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = downloadUrl;
          link.download = fileName;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(downloadUrl);

          setIsExporting(false);
          showToast(`✨ ${cardTitle} JPEG downloaded in high resolution (300 DPI)!`);
        },
        'image/jpeg',
        0.98
      );
    } catch (err) {
      console.error('JPEG Export Error:', err);
      setIsExporting(false);
      showToast('⚠️ Could not complete JPEG export. Please try again.');
    }
  };

  // Web Share API
  const handleNativeShare = async () => {
    const shareTitle = `${userName} · Artist Ocean Digital Visiting Card`;
    const shareText = `Connect with ${userName} (${personaRole} · AO ID: ${artistOceanId}) on Artist Ocean. Explore verified profile & credentials!`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: canonicalProfileUrl,
        });
        showToast('✨ Card shared successfully!');
      } catch (err: unknown) {
        if ((err as Error)?.name !== 'AbortError') {
          handleCopyLink();
        }
      }
    } else {
      handleCopyLink();
    }
  };

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(
      `Hello! Here is my official Artist Ocean Digital Visiting Card for ${userName} (${personaRole}).\n\nArtist Ocean ID: ${artistOceanId}\nART DISCIPLINE: ${disciplinesText}\nLocation: ${fullAddress}\nMobile: ${mobileNumber}\n\nView my verified profile: ${canonicalProfileUrl}`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(canonicalProfileUrl);
      setCopiedLink(true);
      showToast('📋 Profile link copied to clipboard!');
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleCopyId = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(artistOceanId);
      setCopiedId(true);
      showToast(`📋 Copied Artist Ocean ID: ${artistOceanId}`);
      setTimeout(() => setCopiedId(false), 2500);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div id="visiting-card-studio-section" className="space-y-6">
      {/* Offscreen high-res canvas used strictly for rendering and exporting 300 DPI JPEG */}
      <canvas ref={hiddenCanvasRef} className="hidden" aria-hidden="true" />

      {/* Main Container */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-7 shadow-xs space-y-6">
        {/* Header Bar with Format Switcher & Action Buttons */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 tracking-tight">
                Digital Visiting Card & ID Studio
              </h3>
              {isProfessional && (
                <button
                  type="button"
                  onClick={handleCopyId}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 text-white border border-slate-700 shadow-2xs hover:scale-105 active:scale-95 transition-all cursor-pointer font-mono text-xs font-bold"
                  title="Click to copy permanent 8-Character Artist Ocean ID"
                >
                  <span className="text-xs text-[#00A3FF] font-black uppercase font-['Roboto_Condensed']">
                    AO ID:
                  </span>
                  <span className="text-[#00E5C8] font-black tracking-wider">{artistOceanId}</span>
                  {copiedId ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3 text-slate-400" />}
                </button>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Official front-side visiting card & ID card auto-generated directly from your verified profile basic details.
            </p>
          </div>

          {/* Action Controls & Format Switcher */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Format Switcher (Business Card vs ID Card) */}
            <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200">
              <button
                type="button"
                onClick={() => setActiveFormat('business-card')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer font-['Roboto_Condensed'] ${
                  activeFormat === 'business-card'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <CreditCard className="h-3.5 w-3.5 text-[#0078B8]" />
                <span>Business Card</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveFormat('id-card')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer font-['Roboto_Condensed'] ${
                  activeFormat === 'id-card'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" />
                <span>ID Card</span>
              </button>
            </div>

            {/* Download JPEG */}
            <button
              type="button"
              onClick={handleDownloadJPEG}
              disabled={isExporting}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0078B8] hover:bg-[#006094] text-white text-xs sm:text-sm font-bold shadow-md shadow-[#0078B8]/25 transition-all hover:scale-[1.02] active:scale-95 cursor-pointer disabled:opacity-50 font-['Roboto_Condensed']"
              title="Download in high resolution JPEG"
            >
              <Download className={`h-4 w-4 ${isExporting ? 'animate-bounce' : ''}`} />
              <span>{isExporting ? 'Generating JPEG...' : 'Download in JPEG'}</span>
            </button>

            {/* Share */}
            <button
              type="button"
              onClick={handleNativeShare}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold shadow-2xs transition-all active:scale-95 cursor-pointer font-['Roboto_Condensed']"
              title="Share Card"
            >
              <Share2 className="h-4 w-4 text-cyan-600" />
              <span>Share</span>
            </button>

            {/* WhatsApp */}
            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold shadow-2xs transition-all active:scale-95 cursor-pointer font-['Roboto_Condensed']"
              title="Share via WhatsApp"
            >
              <Phone className="h-4 w-4 text-emerald-600" />
              <span>WhatsApp</span>
            </button>

            {/* Copy Link */}
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-2xs transition-all cursor-pointer font-['Roboto_Condensed']"
            >
              {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
            </button>

            {/* Print */}
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-2xs transition-all cursor-pointer font-['Roboto_Condensed']"
              title="Print"
            >
              <Printer className="h-3.5 w-3.5 text-slate-500" />
              <span>Print</span>
            </button>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* CARD STAGE: RENDERS ACTIVE FORMAT (BUSINESS CARD OR ID CARD)         */}
        {/* ==================================================================== */}
        <div className="p-4 sm:p-8 rounded-3xl bg-slate-100/90 border border-slate-200 flex items-center justify-center overflow-x-auto">
          {activeFormat === 'business-card' ? (
            /* ================================================================ */
            /* FORMAT 1: PLANE BUSINESS CARD (Pure Clean White Canvas)           */
            /* ================================================================ */
            <div className="w-full max-w-[760px] bg-white rounded-2xl border border-slate-300 shadow-xl p-6 sm:p-8 space-y-6 select-none animate-in fade-in duration-200">
              {/* 1. Header: Artist Ocean Logo (Left) & Both Seals (Right) */}
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
                {/* 5. Artist Ocean Logo */}
                <div className="shrink-0">
                  <ArtistOceanBadgeLogo size={46} align="left" showTagline={true} />
                </div>

                {/* 6. Both Seals (Verification Seal + Persona / Tier Seal — Individual profiles only) */}
                {showIndividualSeals && (
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right hidden sm:block">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block font-['Roboto_Condensed']">
                        Authentic Seals
                      </span>
                      <span
                        className={`text-xs font-extrabold font-['Roboto_Condensed'] ${
                          isVerifiedAccount ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {isVerifiedAccount ? 'Verified Practitioner' : 'Verification in Progress'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Membership / Tier Seal */}
                      <img
                        src={resolveSafeImageUrl(membershipSealSrc)}
                        alt="Membership Tier Seal"
                        className="h-11 w-11 sm:h-12 sm:w-12 rounded-full object-contain border border-slate-200 shadow-xs"
                        title="Official Membership Tier Seal"
                      />

                      {/* Verification Seal (Verification in Progress / Verified) */}
                      <img
                        src={resolveSafeImageUrl(verifiedSealSrc)}
                        alt={isVerifiedAccount ? 'Verified Seal' : 'Verification in Progress Seal'}
                        className="h-11 w-11 sm:h-12 sm:w-12 rounded-full object-contain border border-slate-200 shadow-xs"
                        title={
                          isVerifiedAccount
                            ? 'Artist Ocean Verified Seal'
                            : 'Artist Ocean Verification in Progress Seal'
                        }
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* 2. Main Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                {/* Left Column: Name, Persona, ID, Discipline, Mobile, Address */}
                <div className="md:col-span-8 space-y-3.5 pr-2">
                  {/* 1. User Name in Fredericka the Great */}
                  <div>
                    <h2
                      className="fredericka-the-great-regular font-fredericka fredericka-user-name business-card-user-name text-2xl sm:text-3xl md:text-4xl text-slate-900 leading-tight tracking-wide"
                      style={{ fontFamily: '"Fredericka the Great", cursive, serif' }}
                    >
                      {userName}
                    </h2>

                    {/* 2. Creative Persona / Role in Roboto + Permanent Artist Ocean ID */}
                    <div className="flex items-center gap-2.5 flex-wrap mt-1">
                      <div
                        className="text-sm sm:text-base font-medium text-slate-600"
                        style={{ fontFamily: "'Roboto', sans-serif" }}
                      >
                        {personaRole}
                      </div>

                      {isProfessional && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-slate-900 text-white text-xs font-mono font-bold shadow-2xs">
                          <span className="text-xs text-slate-400 uppercase font-['Roboto_Condensed']">ID:</span>
                          <span className="text-[#00E5C8] font-bold">{artistOceanId}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 3. Art Discipline: Bold and Caps in Roboto Condensed */}
                  <div className="pt-1">
                    <div
                      className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-900 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg inline-block"
                      style={{ fontFamily: "'Roboto Condensed', sans-serif" }}
                    >
                      ART DISCIPLINE: {disciplinesText}
                    </div>
                  </div>

                  {/* Additional Field: Art Professional Services (inherited from My Profile) */}
                  {artProfessionalServices && (
                    <div className="pt-0.5">
                      <div className="flex items-start gap-1.5 text-xs sm:text-sm text-slate-800">
                        <span className="font-bold uppercase tracking-wide text-slate-900 font-['Roboto_Condensed'] shrink-0">
                          SERVICES:
                        </span>
                        <span
                          className="font-normal text-slate-700 leading-snug line-clamp-2"
                          style={{ fontFamily: "'Roboto', sans-serif" }}
                          title={artProfessionalServices}
                        >
                          {artProfessionalServices}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* 4. Mobile Number */}
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-800 font-bold font-['Roboto_Condensed'] pt-1">
                    <Phone className="h-4 w-4 text-[#0078B8] shrink-0" />
                    <span className="font-semibold text-slate-500">Mobile:</span>
                    <span className="font-mono text-slate-900">{mobileNumber}</span>
                  </div>

                  {/* 7. Address */}
                  <div className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 font-normal">
                    <MapPin className="h-4 w-4 text-[#0078B8] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-900 font-['Roboto_Condensed']">Address: </span>
                      <span>{fullAddress}</span>
                    </div>
                  </div>
                </div>

                {/* Right Column: 8. Artist Ocean Link & QR Code */}
                <div className="md:col-span-4 flex flex-col items-center justify-center p-3 rounded-xl border border-slate-200 bg-slate-50/60 text-center">
                  {qrDataUrl ? (
                    <img
                      src={resolveSafeImageUrl(qrDataUrl)}
                      alt="Artist Profile QR Code"
                      className="h-24 w-24 sm:h-28 sm:w-28 object-contain border border-slate-300 rounded-lg p-1 bg-white shadow-2xs"
                    />
                  ) : (
                    <div className="h-24 w-24 bg-slate-200 animate-pulse rounded-lg" />
                  )}

                  <span className="text-xs font-extrabold uppercase text-slate-500 tracking-wider mt-1.5 font-['Roboto_Condensed']">
                    Scan to View Profile
                  </span>

                  <a
                    href={canonicalProfileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-[#0078B8] hover:underline flex items-center gap-1 mt-1 font-['Roboto_Condensed']"
                  >
                    <span>{displayProfileLink}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>

              {/* 3. Item 9: Circles Belonged, State, District, Nation */}
              <div className="pt-4 border-t border-slate-200 space-y-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 block font-['Roboto_Condensed']">
                  9. Circles Belonged:
                </span>

                <div className="flex flex-wrap items-center gap-2 font-['Roboto_Condensed']">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-800 border border-slate-200 shadow-2xs">
                    <span>🌐</span>
                    <span>{nationalCircleName}</span>
                  </span>

                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-sky-50 text-sky-900 border border-sky-200 shadow-2xs">
                    <span>🏛️</span>
                    <span>{stateCircleName}</span>
                  </span>

                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-800 border border-slate-200 shadow-2xs">
                    <span>📍</span>
                    <span>{districtCircleName}</span>
                  </span>
                </div>
              </div>

              {/* 4. Bottom Footer */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400 font-['Roboto_Condensed']">
                <span>Official Artist Ocean Digital Visiting Card</span>
                {isProfessional && (
                  <span className="font-mono font-bold text-slate-900">
                    Artist Ocean ID: <span className="text-[#0078B8] font-black">{artistOceanId}</span>
                  </span>
                )}
              </div>
            </div>
          ) : (
            /* ================================================================ */
            /* FORMAT 2: OFFICIAL IDENTITY CARD (Portrait/Landscape ID Badge)    */
            /* ================================================================ */
            <div className="w-full max-w-[760px] bg-white rounded-2xl border border-slate-300 shadow-xl overflow-hidden select-none animate-in fade-in duration-200">
              {/* ID Header Banner */}
              <div className="bg-gradient-to-r from-[#0A192F] via-[#0E2F6B] to-[#0078B8] px-6 py-4 flex items-center justify-between border-b-4 border-amber-400">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-12 items-center justify-center rounded-xl bg-white/95 p-1 border border-white/30 shadow-xs">
                    <img
                      src="/assets/aistudio/AO-icons-02_49f9cfa6.svg"
                      alt="ArtistOcean Logo"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-['Roboto_Condensed'] font-bold text-white onboarding-white-text text-lg tracking-wider">
                        ARTIST<span className="text-[#00E5C8]">OCEAN</span>
                      </span>
                      <span className="px-2 py-0.5 rounded text-xs font-bold uppercase bg-emerald-500 text-slate-950 font-['Roboto_Condensed']">
                        Official ID
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-200 font-['Roboto_Condensed']">
                      Professional Artist Identity Card
                    </p>
                  </div>
                </div>

                {/* Both Seals (Individual profiles only — transparent & unclipped) */}
                {showIndividualSeals && (
                  <div className="flex items-center gap-2">
                    <img
                      src={resolveSafeImageUrl(membershipSealSrc)}
                      alt="Membership Tier Seal"
                      draggable={false}
                      onContextMenu={(e) => e.preventDefault()}
                      className="h-11 w-11 object-contain bg-transparent drop-shadow-md select-none"
                      title="Official Tier Seal"
                    />
                    <img
                      src={resolveSafeImageUrl(verifiedSealSrc)}
                      alt={isVerifiedAccount ? 'Verified Seal' : 'Verification in Progress Seal'}
                      draggable={false}
                      onContextMenu={(e) => e.preventDefault()}
                      className="h-11 w-11 object-contain bg-transparent drop-shadow-md select-none"
                      title={
                        isVerifiedAccount
                          ? 'Artist Ocean Verified Seal'
                          : 'Artist Ocean Verification in Progress Seal'
                      }
                    />
                  </div>
                )}
              </div>

              {/* ID Body */}
              <div className="p-6 sm:p-7 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  {/* Left Column: Avatar Portrait + Verification Status */}
                  <div className="md:col-span-4 flex flex-col items-center text-center space-y-3">
                    <div className="relative">
                      <img
                        src={creator.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=500&q=80'}
                        alt={userName}
                        className="h-36 w-36 sm:h-40 sm:w-40 rounded-2xl object-cover ring-4 ring-slate-100 shadow-md border-2 border-slate-300"
                      />
                      <span className="absolute -bottom-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-white shadow-md ring-2 ring-white text-xs font-black">
                        ✓
                      </span>
                    </div>

                    <div className="w-full py-1.5 px-3 rounded-lg bg-slate-900 text-[#00E5C8] text-xs font-black uppercase tracking-wider font-['Roboto_Condensed'] shadow-xs">
                      Verified Practitioner
                    </div>

                    <div className="text-xs text-slate-500 font-['Roboto_Condensed']">
                      Issued: <span className="font-bold text-slate-700">{creator.joinedAt || '2024'}</span> · India
                    </div>
                  </div>

                  {/* Right Column: Name, Permanent ID Box, Role, Disciplines, Contact */}
                  <div className="md:col-span-8 space-y-4">
                    {/* Prominent Permanent Artist Ocean ID Box */}
                    <div className="rounded-xl bg-gradient-to-r from-slate-900 to-[#0E2F6B] p-3.5 text-white shadow-md border border-slate-700 flex items-center justify-between">
                      <div>
                        <span className="text-xs font-extrabold uppercase tracking-widest text-[#00A3FF] block font-['Roboto_Condensed']">
                          Unique Permanent Artist Ocean ID
                        </span>
                        <span className="font-mono font-black text-xl sm:text-2xl tracking-widest text-[#00E5C8] block">
                          {artistOceanId}
                        </span>
                        <span className="text-xs text-slate-300 font-medium font-['Roboto_Condensed']">
                          Official 8-Character Credential for Professional Artists
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={handleCopyId}
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 text-white transition-all active:scale-95 cursor-pointer"
                        title="Copy ID"
                      >
                        {copiedId ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                      </button>
                    </div>

                    {/* 1. User Name in Fredericka the Great */}
                    <div>
                      <h2
                        className="fredericka-the-great-regular font-fredericka fredericka-user-name id-card-user-name text-2xl sm:text-3xl text-slate-900 leading-tight tracking-wide"
                        style={{ fontFamily: '"Fredericka the Great", cursive, serif' }}
                      >
                        {userName}
                      </h2>
                      <div
                        className="text-sm sm:text-base font-medium text-slate-600 mt-0.5"
                        style={{ fontFamily: "'Roboto', sans-serif" }}
                      >
                        {personaRole}
                      </div>
                    </div>

                    {/* 3. Art Discipline: Bold and Caps in Roboto Condensed */}
                    <div>
                      <div
                        className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-900 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg inline-block"
                        style={{ fontFamily: "'Roboto Condensed', sans-serif" }}
                      >
                        ART DISCIPLINE: {disciplinesText}
                      </div>
                    </div>

                    {/* Art Professional Services (inherited from My Profile) */}
                    {artProfessionalServices && (
                      <div className="flex items-start gap-1.5 text-xs sm:text-sm text-slate-700 pt-0.5">
                        <span className="font-bold uppercase tracking-wide text-slate-900 font-['Roboto_Condensed'] shrink-0">
                          SERVICES:
                        </span>
                        <span
                          className="font-normal text-slate-700 leading-snug line-clamp-1 truncate"
                          style={{ fontFamily: "'Roboto', sans-serif" }}
                          title={artProfessionalServices}
                        >
                          {artProfessionalServices}
                        </span>
                      </div>
                    )}

                    {/* Details Rows */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-['Roboto_Condensed'] pt-1">
                      <div className="flex items-center gap-1.5 text-slate-700">
                        <Phone className="h-3.5 w-3.5 text-[#0078B8]" />
                        <span className="font-bold text-slate-900">Mobile:</span>
                        <span className="font-mono">{mobileNumber}</span>
                      </div>

                      <div className="flex items-center gap-1.5 text-slate-700">
                        <MapPin className="h-3.5 w-3.5 text-[#0078B8]" />
                        <span className="font-bold text-slate-900">Location:</span>
                        <span>{district}, {state}</span>
                      </div>
                    </div>

                    {/* QR Code and Profile URL */}
                    <div className="pt-2 flex items-center gap-3 border-t border-slate-100">
                      {qrDataUrl && (
                        <img
                          src={resolveSafeImageUrl(qrDataUrl)}
                          alt="QR Code"
                          className="h-16 w-16 object-contain border border-slate-200 rounded-md p-0.5 bg-white shadow-2xs shrink-0"
                        />
                      )}
                      <div className="text-xs font-['Roboto_Condensed'] min-w-0">
                        <span className="font-bold text-slate-800 block">Digital Verification URL:</span>
                        <a
                          href={canonicalProfileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#0078B8] font-semibold hover:underline truncate block"
                        >
                          {canonicalProfileUrl}
                        </a>
                        <span className="text-xs text-slate-400 block mt-0.5">
                          Scan QR with any camera to verify official registration
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ID Bottom Bar */}
                <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 font-['Roboto_Condensed']">
                  <span>Artist Ocean Cultural Network · Official Permanent Credential</span>
                  <span className="font-mono font-black text-slate-900">
                    ID: <span className="text-[#0078B8]">{artistOceanId}</span>
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Informational Sync Note */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-600 font-medium">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>
              All information on this card is synchronized directly with your verified profile details, regional circles, and official Artist Ocean ID.
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadJPEG}
              disabled={isExporting}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#0078B8] hover:bg-[#006094] text-white font-bold transition-all shadow-md shadow-[#0078B8]/20 cursor-pointer active:scale-95 disabled:opacity-50 font-['Roboto_Condensed']"
            >
              <Download className="h-4 w-4" />
              <span>{isExporting ? 'Generating...' : `Download ${activeFormat === 'business-card' ? 'Business Card' : 'ID Card'} JPEG`}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
