/** Internationalization (i18n) module for Study Portal.
 *  Supports English, Ewe, Twi, and Ga languages for Ghana Basic Education.
 *  Language preference persisted per profile.
 */

export type Language = "en" | "ee" | "tw" | "ga";

/** Language names in English */
export const languageNames: Record<Language, string> = {
  en: "English",
  ee: "Ewe",
  tw: "Twi",
  ga: "Ga",
};

/** Language display names in their own language */
export const languageNativeNames: Record<Language, string> = {
  en: "English",
  ee: "Ewe",
  tw: "Twi",
  ga: "Ga",
};

/** Translation messages for UI strings */
export const messages: Record<Language, Record<string, string>> = {
  en: {
    /** Profile picker */
    profile_picker: "Select your profile",
    no_profile: "No profile selected",
    /** Lesson player */
    read_aloud: "Read Aloud",
    practice: "Practice",
    submit: "Submit",
    retry: "Retry",
    next: "Next",
    back: "Back",
    correct: "Correct!",
    try_again: "Try again",
    /** Dashboard */
    today_goal: "Today's goal",
    continue_button: "Continue",
    subject_cards: "Subject cards",
    /** Common */
    welcome: "Welcome",
    home: "Home",
    logout: "Logout",
  },

  ee: {
    profile_picker: "Dzigbodi le kple ofie",
    no_profile: "Dzi le ofie le ahorse",
    lesson_player: "Kplekple aye le",
    read_aloud: "Si le wò gbogbi",
    practice: "Lɔviwoe",
    submit: "Fɔ",
    retry: "Kpleke",
    next: "Kple le ba",
    back: "Kple le tsitsɔme",
    correct: "Mawu tsɔ me!",
    try_again: "Dzidzika le kpleke",
    /** Dashboard */
    today_goal: "Kple le fiawoe",
    continue_button: "Fɔfe",
    subject_cards: "Mawugbome kplefe",
    /** Common */
    welcome: "Akpɔme",
    home: "Aɖo",
    logout: "Kple siaga",
  },

  tw: {
    profile_picker: "Mpilim le ofie",
    no_profile: "Afe le ofie le ahorse",
    lesson_player: "Aye le so",
    read_aloud: "Sɛ so agorlɔ",
    practice: "Me nkoranya",
    submit: "Fwɔ",
    retry: "Mekyi tso enya",
    next: "Kuma le",
    back: "Kple le tsitsir",
    correct: "Mawu tsɔ me!",
    try_again: "Sɛ so enya fe",
    /** Dashboard */
    today_goal: "Kple le fia",
    continue_button: "Fɔfe",
    subject_cards: "Mawugbome kplefe",
    /** Common */
    welcome: "Akpɔme",
    home: "Aɖo",
    logout: "Kple siaga",
  },

  ga: {
    profile_picker: "Choisir votre profil",
    no_profile: "Aucun profil sélectionné",
    lesson_player: "Lecture du lecteur",
    read_aloud: "Lire à haute voix",
    practice: "Pratique",
    submit: "Soumettre",
    retry: "Réessayer",
    next: "Suivant",
    back: "Retour",
    correct: "Correctement !",
    try_again: "Réessayer",
    /** Dashboard */
    today_goal: "Objectif du jour",
    continue_button: "Continuer",
    subject_cards: "Cartes de matière",
    /** Common */
    welcome: "Bienvenue",
    home: "Accueil",
    logout: "Déconnexion",
  },
};

/** Get translated message */
export function t(key: string, language: Language = "en"): string {
  return messages[language][key] || messages.en[key] || key;
}

/** Get language name */
export function getLanguageName(language: Language): string {
  return languageNames[language];
}

/** Get native language name */
export function getLanguageNativeName(language: Language): string {
  return languageNativeNames[language];
}

/** Initialize language from profile or preference */
export function initLanguage(profileKey?: string): Language {
  // Check localStorage preference
  const stored = localStorage.getItem(`sp_language_${profileKey || "default"}`);
  if (stored && ["en", "ee", "tw", "ga"].includes(stored)) {
    return stored as Language;
  }

  // Default to English
  return "en";
}

/** Set language preference */
export function setLanguage(language: Language, profileKey: string): void {
  localStorage.setItem(`sp_language_${profileKey}`, language);
}

/** Apply language to DOM */
export function applyLanguageToDom(language: Language): void {
  document.documentElement.setAttribute("lang", language);
  document.documentElement.setAttribute("data-language", language);

  // Translate meta tags and labels
  const elements = document.querySelectorAll("[data-i18n]");
  elements.forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (key) {
      el.textContent = t(key, language);
    }
  });
}