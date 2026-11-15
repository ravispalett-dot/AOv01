import React, { useState, useId } from 'react';
import {
  ExternalLink,
  Copy,
  Check,
  Plus,
  Trash2,
  Edit3,
  Globe,
  Share2,
  Sparkles,
  Link2,
  ShieldCheck,
  AlertCircle,
  X as CloseIcon,
  Search,
} from 'lucide-react';
import { CreatorProfile, SocialLink, SocialPlatform } from '../types';
import { useApp } from '../context/AppContext';

// ============================================================================
// BRAND ACCURATE PLATFORM SVG ICONS (Scalable 24x24 Vector Paths)
// ============================================================================
export const PlatformBrandIcon: React.FC<{
  platform: SocialPlatform;
  className?: string;
  size?: number;
  style?: React.CSSProperties;
}> = ({ platform, className = 'h-5 w-5', size, style: customStyle }) => {
  const mergedStyle = size ? { width: size, height: size, ...customStyle } : customStyle;

  switch (platform) {
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={mergedStyle} aria-label="Instagram">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={mergedStyle} aria-label="Facebook">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={mergedStyle} aria-label="LinkedIn">
          <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
        </svg>
      );
    case 'x':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={mergedStyle} aria-label="X.com">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={mergedStyle} aria-label="YouTube">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      );
    case 'spotify':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={mergedStyle} aria-label="Spotify">
          <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
        </svg>
      );
    case 'behance':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={mergedStyle} aria-label="Behance">
          <path d="M22 7h-7v-2h7v2zm1.726 10c-.442 1.297-2.029 3-4.726 3-3.364 0-5-2.427-5-5.5 0-3.376 2.046-5.5 4.887-5.5 3.018 0 4.631 2.062 4.631 4.966 0 .445-.047.887-.078 1.034h-6.945c.089 1.83 1.354 2.82 2.805 2.82 1.22 0 1.956-.575 2.274-1.284l2.153.464zm-6.938-3.567h4.48c-.085-1.503-1.018-2.253-2.197-2.253-1.288 0-2.159.851-2.283 2.253zm-8.788-4.433h-4v3h4c.827 0 1.5-.673 1.5-1.5s-.673-1.5-1.5-1.5zm0 5h-4v3.5h4c.965 0 1.75-.785 1.75-1.75s-.785-1.75-1.75-1.75zm1.5-6.5h-8.5v13h8.5c2.481 0 4.5-2.019 4.5-4.5 0-1.391-.637-2.634-1.636-3.456.702-.738 1.136-1.737 1.136-2.844 0-2.316-1.884-4.2-4.5-4.2z" />
        </svg>
      );
    case 'soundcloud':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={mergedStyle} aria-label="SoundCloud">
          <path d="M7 17.5c0 .28-.22.5-.5.5s-.5-.22-.5-.5v-7c0-.28.22-.5.5-.5s.5.22.5.5v7zm-2 0c0 .28-.22.5-.5.5s-.5-.22-.5-.5v-5c0-.28.22-.5.5-.5s.5.22.5.5v5zm-2 0c0 .28-.22.5-.5.5s-.5-.22-.5-.5v-3c0-.28.22-.5.5-.5s.5.22.5.5v3zm-2 0c0 .28-.22.5-.5.5s-.5-.22-.5-.5v-1c0-.28.22-.5.5-.5s.5.22.5.5v1zm8 0c0 .28-.22.5-.5.5s-.5-.22-.5-.5v-8.5c0-.28.22-.5.5-.5s.5.22.5.5v8.5zm2 0c0 .28-.22.5-.5.5s-.5-.22-.5-.5v-9.5c0-.28.22-.5.5-.5s.5.22.5.5v9.5zm7-7.5c-.27 0-.53.03-.79.08C18.66 7.64 16.53 6 14 6c-.34 0-.67.04-1 .1v11.4c.33.06.66.1 1 .1 3.31 0 6-2.46 6-5.5s-2.69-2.1-6-2.1z" />
        </svg>
      );
    case 'pinterest':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={mergedStyle} aria-label="Pinterest">
          <path d="M12 0c-6.627 0-12 5.372-12 12 0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738.098.119.112.224.083.345-.09.375-.291 1.199-.332 1.357-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.55.535 6.607 0 12-5.373 12-12 0-6.628-5.373-12-12-12z" />
        </svg>
      );
    case 'threads':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={mergedStyle} aria-label="Threads">
          <path d="M12.186 24h-.007c-3.581-.026-6.348-1.28-7.999-3.626-1.554-2.208-2.204-5.228-1.876-8.732.55-5.882 5.09-10.49 10.372-10.49 3.018 0 5.86 1.258 7.8 3.452 1.83 2.072 2.74 4.889 2.502 7.728-.359 4.283-2.923 6.828-5.748 6.828-1.589 0-2.872-.756-3.348-2.076-.848 1.341-2.094 2.076-3.504 2.076-2.41 0-4.116-1.748-4.116-4.227 0-3.23 2.478-5.374 6.223-5.374.975 0 1.956.126 2.836.364v-.699c0-2.128-1.365-3.327-3.65-3.327-1.478 0-2.646.467-3.149 1.257-.272.428-.838.562-1.267.291-.428-.271-.563-.837-.291-1.267.876-1.378 2.668-2.181 4.707-2.181 3.298 0 5.549 1.815 5.549 4.79v6.113c0 1.139.691 1.874 1.637 1.874 1.782 0 3.738-1.854 4.02-5.213.2-2.38-.567-4.739-2.105-6.48-1.63-1.844-4.01-2.9-6.53-2.9-4.52 0-8.384 3.967-8.85 9.02-.277 2.973.272 5.547 1.585 7.414 1.393 1.981 3.708 3.037 6.696 3.059h.007c2.658 0 4.673-.787 5.989-2.339.349-.41.97-.457 1.38-.108.411.35.457.97.108 1.38-1.611 1.901-4.017 2.867-7.147 2.867zm-.591-10.871c-2.381 0-3.951 1.351-3.951 3.247 0 1.385.937 2.378 2.302 2.378 1.229 0 2.392-.767 2.894-1.911.168-.383.256-.813.256-1.277v-.557c-.496-.134-1.002-.2-1.501-.2z" />
        </svg>
      );
    case 'github':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={mergedStyle} aria-label="GitHub">
          <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
        </svg>
      );
    case 'artstation':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={mergedStyle} aria-label="ArtStation">
          <path d="M0 17.723l2.027 3.505h.001a2.424 2.424 0 0 0 2.164 1.333h13.457l-2.793-4.838H0zm24 .025c0-.484-.143-.935-.388-1.314L15.729 2.22A2.43 2.43 0 0 0 13.618.995c-.803 0-1.557.391-2.027 1.054L2.002 16.32l1.97 3.41 9.479-16.425c.105-.184.303-.298.519-.298.215 0 .412.114.519.298l7.636 13.227c.075.132.117.284.117.444 0 .506-.411.918-.918.918H7.728l-2.027 3.506h15.541A2.758 2.758 0 0 0 24 17.748zM9.429 15.018l2.793-4.838 2.793 4.838H9.429z" />
        </svg>
      );
    case 'dribbble':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={mergedStyle} aria-label="Dribbble">
          <path d="M12 0c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm10.193 11.025c-.29-.028-2.739-.234-5.343.837-.101-.223-.205-.444-.316-.665 2.827-1.748 3.963-3.649 4.093-3.876 1.01 1.065 1.566 2.476 1.566 3.704zm-3.238-5.337c-.161.272-1.258 2.053-4.041 3.737-1.34-2.457-2.828-4.664-3.045-4.992 1.488-.598 3.125-.79 4.739-.427 1.042.449 1.83 1.047 2.347 1.682zm-9.355-3.376c.218.33 1.696 2.518 3.033 4.962-2.342.756-5.187 1.134-7.986 1.134-.132 0-.263-.001-.393-.003.882-2.733 3.011-4.877 5.346-6.093zm-7.585 8.169c.143.003.287.004.431.004 2.49 0 5.097-.333 7.288-1.046.197.404.381.811.554 1.218-3.791 1.257-7.227 4.148-7.55 4.432-.441-1.328-.723-2.906-.723-4.608zm2.668 6.541c.323-.274 3.425-2.887 7.025-4.148.82 2.193 1.341 4.544 1.545 5.568-1.579.882-3.411 1.385-5.361 1.385-1.189 0-2.327-.184-3.209-.805zm10.741 1.349c-.201-.955-.694-3.158-1.48-5.263 2.378-.971 4.59-.838 4.908-.813-.24 2.477-1.492 4.67-3.428 6.076z" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={mergedStyle} aria-label="TikTok">
          <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={mergedStyle} aria-label="WhatsApp">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
        </svg>
      );
    case 'telegram':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={mergedStyle} aria-label="Telegram">
          <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.14.18-.357.295-.6.295-.002 0-.003 0-.005 0l.213-3.054 5.56-5.022c.24-.213-.054-.334-.373-.121l-6.869 4.326-2.96-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.536-.194 1.006.131.828.942z" />
        </svg>
      );
    case 'website':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={mergedStyle} aria-label="Website">
          <circle cx="12" cy="12" r="10" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
      );
  }
};

// ============================================================================
// SOCIAL PLATFORM CATALOG WITH BRAND IDENTIFIERS & DOMAIN HINTS
// ============================================================================
export interface PlatformConfig {
  id: SocialPlatform;
  name: string;
  shortName: string;
  category: 'Social' | 'Music & Audio' | 'Visual & Design' | 'Professional' | 'Web & Messaging';
  brandColor: string;
  brandBg: string;
  brandBorder: string;
  placeholder: string;
  domainHint: string;
  helperText: string;
  isPopular?: boolean;
}

export const PLATFORM_CATALOG: PlatformConfig[] = [
  // 1. Core Social & Community
  {
    id: 'instagram',
    name: 'Instagram',
    shortName: 'Insta',
    category: 'Social',
    brandColor: '#E1306C',
    brandBg: '#FFF0F5',
    brandBorder: '#FBCFE8',
    placeholder: 'https://instagram.com/yourhandle',
    domainHint: 'instagram.com/',
    helperText: 'Showcase your visual feeds, studio reels, and daily stories.',
    isPopular: true,
  },
  {
    id: 'youtube',
    name: 'YouTube',
    shortName: 'YouTube',
    category: 'Social',
    brandColor: '#FF0000',
    brandBg: '#FEF2F2',
    brandBorder: '#FECACA',
    placeholder: 'https://youtube.com/@channelname',
    domainHint: 'youtube.com/@',
    helperText: 'Link your channel, live streams, art tutorials, and studio performances.',
    isPopular: true,
  },
  {
    id: 'facebook',
    name: 'Facebook',
    shortName: 'FB',
    category: 'Social',
    brandColor: '#1877F2',
    brandBg: '#EFF6FF',
    brandBorder: '#BFDBFE',
    placeholder: 'https://facebook.com/yourpagename',
    domainHint: 'facebook.com/',
    helperText: 'Connect your public art page, community group, or creator feed.',
    isPopular: true,
  },
  {
    id: 'x',
    name: 'X.com (Twitter)',
    shortName: 'X.com',
    category: 'Social',
    brandColor: '#0F1419',
    brandBg: '#F8FAFC',
    brandBorder: '#CBD5E1',
    placeholder: 'https://x.com/yourhandle',
    domainHint: 'x.com/',
    helperText: 'Share rapid creative thoughts, drop notices, and cultural threads.',
    isPopular: true,
  },
  {
    id: 'threads',
    name: 'Threads',
    shortName: 'Threads',
    category: 'Social',
    brandColor: '#111827',
    brandBg: '#F9FAFB',
    brandBorder: '#E5E7EB',
    placeholder: 'https://threads.net/@yourhandle',
    domainHint: 'threads.net/@',
    helperText: 'Connect your Instagram-linked conversational creator threads.',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    shortName: 'TikTok',
    category: 'Social',
    brandColor: '#000000',
    brandBg: '#F3F4F6',
    brandBorder: '#E5E7EB',
    placeholder: 'https://tiktok.com/@yourhandle',
    domainHint: 'tiktok.com/@',
    helperText: 'Short-form creative video highlights, techniques, and BTS.',
  },

  // 2. Music, Audio & Podcasts
  {
    id: 'spotify',
    name: 'Spotify',
    shortName: 'Spotify',
    category: 'Music & Audio',
    brandColor: '#1DB954',
    brandBg: '#F0FDF4',
    brandBorder: '#BBF7D0',
    placeholder: 'https://open.spotify.com/artist/id',
    domainHint: 'open.spotify.com/',
    helperText: 'Stream verified tracks, acoustic albums, and discographies.',
    isPopular: true,
  },
  {
    id: 'soundcloud',
    name: 'SoundCloud',
    shortName: 'SoundCloud',
    category: 'Music & Audio',
    brandColor: '#FF5500',
    brandBg: '#FFF7ED',
    brandBorder: '#FED7AA',
    placeholder: 'https://soundcloud.com/artistname',
    domainHint: 'soundcloud.com/',
    helperText: 'Publish indie jams, unmastered acoustic takes, and podcast stems.',
  },

  // 3. Visual Art, Design & Portfolios
  {
    id: 'behance',
    name: 'Behance',
    shortName: 'Behance',
    category: 'Visual & Design',
    brandColor: '#0057FF',
    brandBg: '#EFF6FF',
    brandBorder: '#BFDBFE',
    placeholder: 'https://behance.net/yourusername',
    domainHint: 'behance.net/',
    helperText: 'Comprehensive case studies, typography, exhibitions, and curation.',
    isPopular: true,
  },
  {
    id: 'pinterest',
    name: 'Pinterest',
    shortName: 'Pinterest',
    category: 'Visual & Design',
    brandColor: '#E60023',
    brandBg: '#FEF2F2',
    brandBorder: '#FECACA',
    placeholder: 'https://pinterest.com/username',
    domainHint: 'pinterest.com/',
    helperText: 'Moodboards, sketch archives, color palette inspirations, and crafts.',
  },
  {
    id: 'artstation',
    name: 'ArtStation',
    shortName: 'ArtStation',
    category: 'Visual & Design',
    brandColor: '#13AFF0',
    brandBg: '#F0F9FF',
    brandBorder: '#BAE6FD',
    placeholder: 'https://artstation.com/username',
    domainHint: 'artstation.com/',
    helperText: 'Digital painting, concept art, 3D modeling, and visual effects.',
  },
  {
    id: 'dribbble',
    name: 'Dribbble',
    shortName: 'Dribbble',
    category: 'Visual & Design',
    brandColor: '#EA4C89',
    brandBg: '#FDF2F8',
    brandBorder: '#FBCFE8',
    placeholder: 'https://dribbble.com/username',
    domainHint: 'dribbble.com/',
    helperText: 'Design shots, illustration highlights, and logo identities.',
  },

  // 4. Professional & Identity
  {
    id: 'linkedin',
    name: 'LinkedIn',
    shortName: 'LinkedIn',
    category: 'Professional',
    brandColor: '#0A66C2',
    brandBg: '#F0F7FF',
    brandBorder: '#BAE6FD',
    placeholder: 'https://linkedin.com/in/username',
    domainHint: 'linkedin.com/in/',
    helperText: 'Professional art tenure, gallery credentials, teaching & grants.',
    isPopular: true,
  },
  {
    id: 'github',
    name: 'GitHub',
    shortName: 'GitHub',
    category: 'Professional',
    brandColor: '#24292F',
    brandBg: '#F3F4F6',
    brandBorder: '#E5E7EB',
    placeholder: 'https://github.com/username',
    domainHint: 'github.com/',
    helperText: 'Generative creative code, shader art, and open audio tools.',
  },

  // 5. Web, Direct Portfolios & Direct Messaging
  {
    id: 'website',
    name: 'Personal Website / Portfolio',
    shortName: 'Website',
    category: 'Web & Messaging',
    brandColor: '#0284C7',
    brandBg: '#F0F9FF',
    brandBorder: '#BAE6FD',
    placeholder: 'https://yourdomain.com',
    domainHint: 'https://',
    helperText: 'Independent domain portfolio, atelier shop, or exhibition archive.',
    isPopular: true,
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp Channel / Business',
    shortName: 'WhatsApp',
    category: 'Web & Messaging',
    brandColor: '#25D366',
    brandBg: '#F0FDF4',
    brandBorder: '#BBF7D0',
    placeholder: 'https://wa.me/919876543210',
    domainHint: 'wa.me/',
    helperText: 'Direct studio updates channel or verified art inquiries.',
  },
  {
    id: 'telegram',
    name: 'Telegram Channel',
    shortName: 'Telegram',
    category: 'Web & Messaging',
    brandColor: '#229ED9',
    brandBg: '#F0F9FF',
    brandBorder: '#BAE6FD',
    placeholder: 'https://t.me/channelname',
    domainHint: 't.me/',
    helperText: 'Broadcast announcements, high-res drop notifications, and audio releases.',
  },
];

export const getPlatformConfig = (platform: SocialPlatform): PlatformConfig => {
  const match = PLATFORM_CATALOG.find((p) => p.id === platform);
  if (match) return match;
  return {
    id: platform,
    name: platform.charAt(0).toUpperCase() + platform.slice(1),
    shortName: platform.charAt(0).toUpperCase() + platform.slice(1),
    category: 'Web & Messaging',
    brandColor: '#475569',
    brandBg: '#F8FAFC',
    brandBorder: '#E2E8F0',
    placeholder: 'https://yourlink.com',
    domainHint: 'https://',
    helperText: 'Custom digital channel or link.',
  };
};

// ============================================================================
// COMPACT SOCIAL ICONS STRIP (For Profile Header & Overview)
// ============================================================================
export const SocialIconsStrip: React.FC<{
  creatorSocials: SocialLink[];
  className?: string;
  onNavigateToSocialTab?: () => void;
}> = ({ creatorSocials, className = '', onNavigateToSocialTab }) => {
  if (creatorSocials.length === 0) return null;

  return (
    <div className={`flex items-center gap-2 flex-wrap ${className}`}>
      {creatorSocials.slice(0, 10).map((item) => {
        const config = getPlatformConfig(item.platform);
        return (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            title={`Visit ${config.name} (${item.handle || item.url})`}
            className="group flex h-8 w-8 items-center justify-center rounded-xl border shadow-2xs hover:shadow-xs transition-all hover:scale-105 active:scale-95"
            style={{
              borderColor: config.brandBorder,
              backgroundColor: config.brandBg,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <PlatformBrandIcon
              platform={item.platform}
              className="h-4 w-4 transition-transform group-hover:scale-110"
              style={{ color: config.brandColor }}
            />
          </a>
        );
      })}
      {creatorSocials.length > 10 && (
        <button
          type="button"
          onClick={onNavigateToSocialTab}
          className="px-2 py-1 rounded-lg text-[10px] font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
        >
          +{creatorSocials.length - 10} more
        </button>
      )}
    </div>
  );
};

// ============================================================================
// MAIN COMPONENT: MY SOCIAL TAB
// ============================================================================
interface MySocialTabProps {
  creator: CreatorProfile;
  isOwnProfile: boolean;
  persona: {
    mainColor: string;
    lightBg: string;
    badgeBg: string;
    badgeText: string;
    badgeBorder: string;
    border: string;
    cardBorder: string;
  };
}

export const MySocialTab: React.FC<MySocialTabProps> = ({
  creator,
  isOwnProfile,
  persona,
}) => {
  const { socialLinks, addSocialLink, removeSocialLink, updateSocialLink, showToast } = useApp();

  // Filter social links that belong to this creator
  const creatorSocials = socialLinks.filter((s) => s.creatorId === creator.id);

  // Active UI States
  const [selectedPlatform, setSelectedPlatform] = useState<SocialPlatform | null>(null);
  const [urlInput, setUrlInput] = useState<string>('');
  const [handleInput, setHandleInput] = useState<string>('');
  const [labelInput, setLabelInput] = useState<string>('');
  const [editingLinkId, setEditingLinkId] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const urlInputId = useId();
  const handleInputId = useId();
  const labelInputId = useId();

  // Helper to open connect panel for a given platform
  const handleSelectPlatformToConnect = (platform: SocialPlatform) => {
    const existing = creatorSocials.find((s) => s.platform === platform);
    setSelectedPlatform(platform);
    if (existing) {
      setEditingLinkId(existing.id);
      setUrlInput(existing.url);
      setHandleInput(existing.handle || '');
      setLabelInput(existing.label || '');
    } else {
      setEditingLinkId(null);
      const config = getPlatformConfig(platform);
      setUrlInput('');
      setHandleInput('');
      setLabelInput(config.name);
    }

    // Scroll smoothly to connection form
    setTimeout(() => {
      const el = document.getElementById('connect-social-form-section');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 50);
  };

  // Helper to edit an existing connected link
  const handleStartEditLink = (link: SocialLink) => {
    setSelectedPlatform(link.platform);
    setEditingLinkId(link.id);
    setUrlInput(link.url);
    setHandleInput(link.handle || '');
    setLabelInput(link.label || '');

    setTimeout(() => {
      const el = document.getElementById('connect-social-form-section');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 50);
  };

  // Cancel adding/editing
  const handleCancelForm = () => {
    setSelectedPlatform(null);
    setEditingLinkId(null);
    setUrlInput('');
    setHandleInput('');
    setLabelInput('');
  };

  // Auto-extract handle when user pastes / types URL
  const handleUrlChange = (value: string) => {
    setUrlInput(value);
    if (!handleInput.trim() && selectedPlatform) {
      try {
        const clean = value.replace(/^https?:\/\//i, '').replace(/^www\./i, '');
        const parts = clean.split('/').filter(Boolean);
        if (parts.length > 1) {
          const rawHandle = parts[1].replace(/^@/, '');
          if (rawHandle && rawHandle.length < 35 && !rawHandle.includes('?')) {
            setHandleInput(`@${rawHandle}`);
          }
        }
      } catch (e) {}
    }
  };

  // Submit connection
  const handleSubmitConnection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlatform) return;

    const trimmedUrl = urlInput.trim();
    if (!trimmedUrl) {
      showToast('⚠️ Please enter the profile URL to connect.');
      return;
    }

    let finalUrl = trimmedUrl;
    if (!/^https?:\/\//i.test(finalUrl)) {
      finalUrl = `https://${finalUrl}`;
    }

    // Basic URL validation
    try {
      new URL(finalUrl);
    } catch {
      showToast('⚠️ Please enter a valid URL (e.g. https://instagram.com/yourhandle)');
      return;
    }

    const platformConfig = getPlatformConfig(selectedPlatform);
    const finalLabel = labelInput.trim() || platformConfig.name;
    const finalHandle = handleInput.trim() || undefined;

    if (editingLinkId) {
      updateSocialLink(editingLinkId, finalUrl, finalLabel, finalHandle);
    } else {
      addSocialLink(creator.id, selectedPlatform, finalUrl, finalLabel, finalHandle);
    }

    handleCancelForm();
  };

  // Copy link handler
  const handleCopyLink = (link: SocialLink) => {
    try {
      navigator.clipboard.writeText(link.url);
      setCopiedId(link.id);
      showToast(`📋 Copied ${getPlatformConfig(link.platform).name} link to clipboard!`);
      setTimeout(() => setCopiedId(null), 2500);
    } catch (e) {
      showToast(`Link: ${link.url}`);
    }
  };

  // Filter available platforms by category and search
  const categories = ['All', 'Social', 'Music & Audio', 'Visual & Design', 'Professional', 'Web & Messaging'];

  const filteredCatalog = PLATFORM_CATALOG.filter((p) => {
    const matchesCat = categoryFilter === 'All' || p.category === categoryFilter;
    const matchesQuery =
      !searchQuery.trim() ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.shortName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.helperText.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  const activeSelectedConfig = selectedPlatform ? getPlatformConfig(selectedPlatform) : null;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* ================================================================= */}
      {/* 1. MASTER HEADER CARD                                             */}
      {/* ================================================================= */}
      <div
        className="rounded-3xl border bg-white p-5 sm:p-7 shadow-xs relative overflow-hidden transition-all"
        style={{
          borderTop: `4px solid ${persona.mainColor}`,
          borderColor: persona.cardBorder,
        }}
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <div
                className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-2xl text-white shadow-2xs shrink-0"
                style={{ backgroundColor: persona.mainColor }}
              >
                <Share2 className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 tracking-tight">
                  My Social Profiles & Channels
                </h2>
                <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
                  <span>Digital Presence & Verified Creative Handles</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-slate-700">
                    {creator.artistName || creator.name}
                  </span>
                </div>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl pt-1 leading-relaxed">
              Connect and showcase your verified social platforms, audio channels, portfolios, and creative handles. Fans, curators, and fellow artists can explore your public presence with a single click.
            </p>
          </div>

          {/* Quick Counter Snippet & Primary Action */}
          <div className="flex items-center gap-3 shrink-0 self-stretch md:self-auto justify-between md:justify-end">
            <div
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl border bg-white shadow-2xs select-none"
              style={{
                background: `linear-gradient(135deg, #ffffff 65%, ${persona.lightBg})`,
                borderColor: persona.border,
              }}
              title={`${creatorSocials.length} connected platforms`}
            >
              <div
                className="flex h-6 w-6 items-center justify-center rounded-lg text-white shadow-2xs shrink-0"
                style={{ backgroundColor: persona.mainColor }}
              >
                <Link2 className="h-3.5 w-3.5 stroke-[2.5]" />
              </div>
              <div className="flex flex-col text-left leading-none">
                <span className="font-mono font-black text-sm sm:text-base text-slate-900 tracking-tight">
                  {creatorSocials.length}
                </span>
                <span className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider mt-0.5">
                  Connected
                </span>
              </div>
            </div>

            {isOwnProfile && (
              <button
                type="button"
                onClick={() => handleSelectPlatformToConnect('instagram')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white shadow-xs hover:opacity-95 active:scale-95 transition-all cursor-pointer"
                style={{ backgroundColor: persona.mainColor }}
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
                <span>+ Connect Platform</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* 2. SECTION: CONNECTED SOCIAL PLATFORMS (SHOWCASE)                 */}
      {/* ================================================================= */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-7 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h3 className="font-display font-extrabold text-base sm:text-lg text-slate-900 tracking-tight flex items-center gap-2">
              <span>Connected Social Platforms</span>
              <span
                className="text-xs font-mono font-bold px-2 py-0.5 rounded-full border"
                style={{
                  backgroundColor: persona.badgeBg,
                  color: persona.badgeText,
                  borderColor: persona.badgeBorder,
                }}
              >
                {creatorSocials.length} active
              </span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Live channels accessible to circle members, visitors, and collaborators
            </p>
          </div>

          {creatorSocials.length > 0 && (
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Publicly verified on Artistocean</span>
            </div>
          )}
        </div>

        {/* Connected Cards Grid */}
        {creatorSocials.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {creatorSocials.map((item) => {
              const config = getPlatformConfig(item.platform);
              const isDeleting = confirmDeleteId === item.id;

              return (
                <div
                  key={item.id}
                  className="rounded-2xl border p-4 sm:p-4.5 bg-gradient-to-b from-white to-slate-50/50 shadow-2xs hover:shadow-xs transition-all relative flex flex-col justify-between group"
                  style={{ borderColor: config.brandBorder }}
                >
                  <div>
                    {/* Top row: Platform Brand Icon & Actions */}
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-2xs border transition-transform group-hover:scale-105"
                          style={{
                            backgroundColor: config.brandBg,
                            borderColor: config.brandBorder,
                            color: config.brandColor,
                          }}
                        >
                          <PlatformBrandIcon platform={item.platform} className="h-6 w-6" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-display font-extrabold text-sm sm:text-base text-slate-900 truncate">
                            {config.name}
                          </h4>
                          <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.2 rounded-full inline-flex items-center gap-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Connected
                          </span>
                        </div>
                      </div>

                      {/* Right corner quick link / copy */}
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopyLink(item)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                          title="Copy profile link"
                        >
                          {copiedId === item.id ? (
                            <Check className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </button>
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                          title={`Open ${config.name} profile in new tab`}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </div>
                    </div>

                    {/* Middle: Handle & Display Label */}
                    <div className="space-y-1 mb-3.5">
                      {item.label && item.label !== config.name && (
                        <p className="text-xs font-semibold text-slate-700 truncate">
                          {item.label}
                        </p>
                      )}
                      <p
                        className="text-xs font-mono text-slate-500 truncate"
                        title={item.url}
                      >
                        {item.handle || item.url.replace(/^https?:\/\//i, '').replace(/^www\./i, '')}
                      </p>
                    </div>
                  </div>

                  {/* Bottom: Action Bar */}
                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-bold hover:underline"
                      style={{ color: config.brandColor }}
                    >
                      <span>Visit Profile</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>

                    {isOwnProfile && (
                      <div className="flex items-center gap-1 shrink-0">
                        {isDeleting ? (
                          <div className="flex items-center gap-1 animate-in fade-in">
                            <button
                              type="button"
                              onClick={() => removeSocialLink(item.id)}
                              className="px-2 py-1 rounded-md text-[11px] font-bold bg-rose-600 text-white hover:bg-rose-700 transition-colors cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 rounded-md text-[11px] text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => handleStartEditLink(item)}
                              className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                              title="Edit link or handle"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                              title="Disconnect platform"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-8 sm:p-12 text-center space-y-3">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white border border-slate-200 text-slate-400 shadow-2xs">
              <Share2 className="h-7 w-7" />
            </div>
            <div className="max-w-md mx-auto space-y-1">
              <h4 className="font-display font-bold text-base text-slate-800">
                {isOwnProfile ? 'No Social Profiles Connected Yet' : 'No Public Social Profiles'}
              </h4>
              <p className="text-xs text-slate-500">
                {isOwnProfile
                  ? 'Connect your Instagram, YouTube, Spotify, LinkedIn, X.com, or personal portfolio below so circle members and art collectors can connect with you.'
                  : 'This creator has not connected external social profiles yet.'}
              </p>
            </div>
            {isOwnProfile && (
              <button
                type="button"
                onClick={() => handleSelectPlatformToConnect('instagram')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white shadow-2xs hover:opacity-95 active:scale-95 transition-all cursor-pointer"
                style={{ backgroundColor: persona.mainColor }}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Connect Your First Social Platform</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* ================================================================= */}
      {/* 3. INTERACTIVE SECTION FIELD: ENTER CHOSEN PLATFORM URL           */}
      {/* (Appears dynamically when user chooses any social platform)       */}
      {/* ================================================================= */}
      {isOwnProfile && selectedPlatform && activeSelectedConfig && (
        <div
          id="connect-social-form-section"
          className="rounded-3xl border-2 p-5 sm:p-7 bg-white shadow-sm transition-all animate-in fade-in zoom-in-95 duration-200 scroll-mt-24 space-y-5"
          style={{
            borderColor: activeSelectedConfig.brandColor,
            boxShadow: `0 8px 24px -6px ${activeSelectedConfig.brandColor}18`,
          }}
        >
          {/* Header of Active Editor */}
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div
                className="flex h-11 w-11 items-center justify-center rounded-2xl shadow-2xs border shrink-0"
                style={{
                  backgroundColor: activeSelectedConfig.brandBg,
                  borderColor: activeSelectedConfig.brandBorder,
                  color: activeSelectedConfig.brandColor,
                }}
              >
                <PlatformBrandIcon platform={selectedPlatform} className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-display font-extrabold text-base sm:text-lg text-slate-900">
                  {editingLinkId ? `Edit ${activeSelectedConfig.name} Profile` : `Connect ${activeSelectedConfig.name} Profile`}
                </h3>
                <p className="text-xs text-slate-500">
                  {activeSelectedConfig.helperText}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCancelForm}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              title="Close form"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmitConnection} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              {/* URL Input (Main Field) */}
              <div className="md:col-span-7 space-y-1.5">
                <label
                  htmlFor={urlInputId}
                  className="block text-xs font-bold text-slate-800"
                >
                  <span>{activeSelectedConfig.name} URL / Web Address</span>
                  <span className="text-rose-500 ml-1">*</span>
                </label>
                <div className="relative flex items-center">
                  <div
                    className="absolute left-3 flex items-center pointer-events-none"
                    style={{ color: activeSelectedConfig.brandColor }}
                  >
                    <PlatformBrandIcon platform={selectedPlatform} className="h-4 w-4" />
                  </div>
                  <input
                    id={urlInputId}
                    type="text"
                    required
                    value={urlInput}
                    onChange={(e) => handleUrlChange(e.target.value)}
                    placeholder={activeSelectedConfig.placeholder}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all"
                    style={{
                      // @ts-ignore
                      '--tw-ring-color': activeSelectedConfig.brandColor,
                    }}
                    autoFocus
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Domain prefix: <strong className="text-slate-600 font-mono">{activeSelectedConfig.domainHint}</strong></span>
                  {urlInput.trim() && (
                    <a
                      href={urlInput.startsWith('http') ? urlInput : `https://${urlInput}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-600 hover:underline flex items-center gap-1 font-medium"
                    >
                      <span>Test link</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>

              {/* Handle / Username (Optional) */}
              <div className="md:col-span-5 space-y-1.5">
                <label
                  htmlFor={handleInputId}
                  className="block text-xs font-bold text-slate-800"
                >
                  Handle / Username (Optional)
                </label>
                <input
                  id={handleInputId}
                  type="text"
                  value={handleInput}
                  onChange={(e) => setHandleInput(e.target.value)}
                  placeholder="@yourhandle"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400 transition-all"
                />
                <span className="block text-[11px] text-slate-400">
                  Shown as the concise handle badge on your profile
                </span>
              </div>
            </div>

            {/* Label Input (Optional Title) */}
            <div className="space-y-1.5">
              <label
                htmlFor={labelInputId}
                className="block text-xs font-bold text-slate-800"
              >
                Channel Title / Custom Tag (Optional)
              </label>
              <input
                id={labelInputId}
                type="text"
                value={labelInput}
                onChange={(e) => setLabelInput(e.target.value)}
                placeholder={`e.g. Official ${activeSelectedConfig.name}, Music Releases, Daily Sketches`}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400 transition-all"
              />
            </div>

            {/* Form Actions */}
            <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-100">
              <button
                type="button"
                onClick={handleCancelForm}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white shadow-xs hover:opacity-95 active:scale-95 transition-all cursor-pointer"
                style={{ backgroundColor: activeSelectedConfig.brandColor }}
              >
                <Check className="h-4 w-4 stroke-[2.5]" />
                <span>
                  {editingLinkId ? `Save & Update ${activeSelectedConfig.name}` : `Save & Connect ${activeSelectedConfig.name}`}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================================================================= */}
      {/* 4. SECTION: CHOOSE SOCIAL PLATFORM TO CONNECT                      */}
      {/* (Allows user to choose from all platforms: Insta, FB, LinkedIn, X, */}
      {/* YouTube, Spotify, and many other platforms)                       */}
      {/* ================================================================= */}
      {isOwnProfile && (
        <div className="rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-7 shadow-xs space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h3 className="font-display font-extrabold text-base sm:text-lg text-slate-900 tracking-tight flex items-center gap-2">
                <span>Choose Social Platform to Connect</span>
                <span className="text-xs font-normal text-slate-400">({filteredCatalog.length} available)</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Select a platform below to open its URL connection field and link your profile
              </p>
            </div>

            {/* Quick Search */}
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search platforms..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"
              />
            </div>
          </div>

          {/* Category Filter Buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => {
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? 'text-white shadow-2xs'
                      : 'text-slate-600 bg-slate-100 hover:bg-slate-200'
                  }`}
                  style={active ? { backgroundColor: persona.mainColor } : undefined}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Platforms Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {filteredCatalog.map((p) => {
              const connected = creatorSocials.find((s) => s.platform === p.id);
              const isSelected = selectedPlatform === p.id;

              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectPlatformToConnect(p.id)}
                  className={`group p-3.5 rounded-2xl border text-left transition-all relative flex flex-col justify-between cursor-pointer ${
                    isSelected
                      ? 'ring-2 bg-white shadow-sm'
                      : connected
                      ? 'bg-slate-50/70 border-slate-200 hover:border-slate-300'
                      : 'bg-white hover:bg-slate-50/70 hover:shadow-2xs border-slate-200/90 hover:scale-[1.02]'
                  }`}
                  style={
                    isSelected
                      ? {
                          borderColor: p.brandColor,
                          // @ts-ignore
                          '--tw-ring-color': p.brandColor,
                        }
                      : undefined
                  }
                >
                  {/* Connected Badge */}
                  {connected && (
                    <span className="absolute top-2 right-2 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white shadow-2xs" title="Platform already connected">
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                    </span>
                  )}

                  {/* Icon */}
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl shadow-2xs border mb-2.5 transition-transform group-hover:scale-110"
                    style={{
                      backgroundColor: p.brandBg,
                      borderColor: p.brandBorder,
                      color: p.brandColor,
                    }}
                  >
                    <PlatformBrandIcon platform={p.id} className="h-5 w-5" />
                  </div>

                  {/* Label */}
                  <div>
                    <h4 className="font-display font-extrabold text-xs sm:text-sm text-slate-900 group-hover:text-slate-950 truncate">
                      {p.name}
                    </h4>
                    <span className="text-[10px] text-slate-400 block truncate">
                      {connected ? '● Connected' : '+ Click to add'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 5. HELPFUL GUIDE & TIPS FOR ARTISTS & STUDENTS                    */}
      {/* ================================================================= */}
      <div className="rounded-2xl border border-slate-200/80 bg-gradient-to-r from-slate-50/90 via-white to-slate-50/70 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-600">
        <div className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-2xs"
            style={{ backgroundColor: persona.mainColor }}
          >
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <strong className="text-slate-900 block font-display">
              Social Links Help You Grow Community Reach
            </strong>
            <p className="text-slate-500 text-[11px] mt-0.5">
              Connecting your streaming profiles (Spotify, YouTube) and visual channels (Instagram, Behance) allows regional circle members to discover and support your work directly.
            </p>
          </div>
        </div>
        <div className="shrink-0 flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
          <span>Safe & Verified</span>
          <span aria-hidden="true">·</span>
          <span>External Redirection</span>
        </div>
      </div>
    </div>
  );
};
