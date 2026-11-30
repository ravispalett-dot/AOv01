import React from 'react';
import { UserType } from '../types';

export interface UserPersonaConfig {
  userType: UserType;
  title: string;
  mainColor: string; // Art Explorer: #ee653f | Art Student: #0171d3 | Professional Artist: #e98d44
  hoverColor: string;
  activeColor: string;
  pageBg: string; // Respective home & screen background color
  pageBgSubtle: string;
  lightBg: string;
  border: string;
  cardBorder: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  ring: string;
  glow: string;
  gradient: string;
  headerBg: string;
  accentText: string;
  icon: string;
  roleDescription: string;
  description: string;
  tailwind: {
    text: string;
    bg: string;
    border: string;
    badge: string;
  };
}

export const USER_PERSONA_CONFIGS: Record<UserType, UserPersonaConfig> = {
  'Art Explorer': {
    userType: 'Art Explorer',
    title: 'Art Explorer',
    mainColor: '#ee653f',
    hoverColor: '#d8532f',
    activeColor: '#bf4524',
    pageBg: '#FAF6F1', // Soft archival terracotta-alabaster canvas
    pageBgSubtle: '#F5EFE7',
    lightBg: 'rgba(238, 101, 63, 0.08)',
    border: 'rgba(238, 101, 63, 0.35)',
    cardBorder: '#fcd3c7',
    badgeBg: '#fff2ee',
    badgeText: '#c9441f',
    badgeBorder: '#fbc7b7',
    ring: 'rgba(238, 101, 63, 0.25)',
    glow: 'rgba(238, 101, 63, 0.16)',
    gradient: 'from-[#ee653f] to-[#f58362]',
    headerBg: '#FAF6F1',
    accentText: '#c9441f',
    icon: '🎨',
    roleDescription: 'Art Enthusiast, Patron & Collector',
    description: 'Enthusiast, patron & cultural collector exploring multiple creative disciplines',
    tailwind: {
      text: 'text-[#ee653f]',
      bg: 'bg-[#ee653f]',
      border: 'border-[#ee653f]',
      badge: 'bg-[#fff2ee] text-[#c9441f] border-[#fbc7b7]',
    },
  },
  'Art Student': {
    userType: 'Art Student',
    title: 'Art Student',
    mainColor: '#0171d3',
    hoverColor: '#005fae',
    activeColor: '#004f91',
    pageBg: '#F5F7F9', // Soft archival coastal-linen canvas
    pageBgSubtle: '#EDF2F7',
    lightBg: 'rgba(1, 113, 211, 0.08)',
    border: 'rgba(1, 113, 211, 0.35)',
    cardBorder: '#cce3f9',
    badgeBg: '#eef6fc',
    badgeText: '#005fae',
    badgeBorder: '#b3d8f7',
    ring: 'rgba(1, 113, 211, 0.25)',
    glow: 'rgba(1, 113, 211, 0.16)',
    gradient: 'from-[#0171d3] to-[#3894e6]',
    headerBg: '#F3F6FA',
    accentText: '#005fae',
    icon: '🎓',
    roleDescription: 'Fine Arts Student & Creative Apprentice',
    description: 'Emerging artist enrolled in fine arts training, academic studies & apprenticeships',
    tailwind: {
      text: 'text-[#0171d3]',
      bg: 'bg-[#0171d3]',
      border: 'border-[#0171d3]',
      badge: 'bg-[#eef6fc] text-[#005fae] border-[#b3d8f7]',
    },
  },
  'Professional Artist': {
    userType: 'Professional Artist',
    title: 'Professional Artist',
    mainColor: '#e98d44',
    hoverColor: '#d17830',
    activeColor: '#b86321',
    pageBg: '#F8F6F1', // Archival warm porcelain canvas
    pageBgSubtle: '#F3EFE6',
    lightBg: 'rgba(233, 141, 68, 0.08)',
    border: 'rgba(233, 141, 68, 0.35)',
    cardBorder: '#fbdcb9',
    badgeBg: '#fef7ee',
    badgeText: '#ba641b',
    badgeBorder: '#f9d2a6',
    ring: 'rgba(233, 141, 68, 0.25)',
    glow: 'rgba(233, 141, 68, 0.16)',
    gradient: 'from-[#e98d44] to-[#f4aa6a]',
    headerBg: '#fdf4ea',
    accentText: '#ba641b',
    icon: '🎵',
    roleDescription: 'Commercial Artist & Master Practitioner',
    description: 'Established master, creative professional & commercial arts practitioner',
    tailwind: {
      text: 'text-[#e98d44]',
      bg: 'bg-[#e98d44]',
      border: 'border-[#e98d44]',
      badge: 'bg-[#fef7ee] text-[#ba641b] border-[#f9d2a6]',
    },
  },
};

export const getUserPersona = (
  userType?: string | null,
  _profileOrType?: { profileType?: string; schoolDetails?: unknown } | string | null
): UserPersonaConfig => {
  if (userType === 'Art Student') {
    return USER_PERSONA_CONFIGS['Art Student'];
  }
  if (userType === 'Professional Artist') {
    return USER_PERSONA_CONFIGS['Professional Artist'];
  }
  return USER_PERSONA_CONFIGS['Art Explorer'];
};

export const getUserPersonaBadgeStyle = (userType?: string | null): React.CSSProperties => {
  const p = getUserPersona(userType);
  return {
    backgroundColor: p.badgeBg,
    color: p.badgeText,
    borderColor: p.badgeBorder,
  };
};

export const getUserPersonaButtonStyle = (
  userType?: string | null,
  isHovered: boolean = false
): React.CSSProperties => {
  const p = getUserPersona(userType);
  return {
    backgroundColor: isHovered ? p.hoverColor : p.mainColor,
    color: '#ffffff',
    boxShadow: `0 2px 6px ${p.glow}`,
  };
};

export const getUserPersonaOutlineButtonStyle = (
  userType?: string | null,
  isHovered: boolean = false
): React.CSSProperties => {
  const p = getUserPersona(userType);
  return {
    backgroundColor: isHovered ? p.badgeBg : '#ffffff',
    color: isHovered ? p.hoverColor : p.mainColor,
    borderColor: p.mainColor,
  };
};

export const getUserPersonaPageBg = (userType?: string | null): string => {
  return getUserPersona(userType).pageBg;
};
