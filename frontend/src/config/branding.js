/**
 * NexusLearn Platform — Frontend Configuration
 * Centralized API base URL and asset paths.
 */

// API base — proxied through Vite in development
export const API_BASE = '/api/v1';

// Branding asset map — mirrors SystemAsset keys
export const BRAND_ASSETS = {
  LOGO_MAIN:       '/assets/branding/logo-main.svg',
  LOGO_MAIN_LIGHT: '/assets/branding/logo-main-light.svg',
  LOGO_NEXA:       '/assets/branding/logo-nexa.svg',
  PLACEHOLDER_COURSE: '/assets/branding/placeholder-course.jpg',
  PLACEHOLDER_AVATAR: '/assets/branding/placeholder-avatar.png',
};

// Platform fees (mirror backend constants)
export const PLATFORM_FEES = {
  DIGITAL: 0.10,
  IN_PERSON_LAB: 0.15,
};

// Payment channel display config
export const PAYMENT_CHANNELS = {
  CARD_SIMULATED: {
    label: 'Card (Simulated)',
    color: '#1e293b',
    icon: null,
  },
};
