// @ts-nocheck
import React, { useEffect, useState } from "react";
import "./styles/tokens.css";
import AppShell from "./components/app-shell";
import { ProfilePicker } from "./components/profile-picker";
import { applyLanguageToDom, t, Language } from "./lib/i18n";

export default function RootApp() {
  const [profile, setProfile] = useState(null);
  const [init, setInit] = useState(true);
  const [language, setLanguageState] = useState<Language>("en");

  // All useEffects called unconditionally below

  // 1. Initialize language from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("sp-language");
    const lang = stored as Language | null;
    if (lang && ["en", "ee", "tw", "ga"].includes(lang)) {
      setLanguageState(lang);
    }
    applyLanguageToDom(lang || "en");
  }, []);

  // 2. Listen for language changes via storage event
  useEffect(() => {
    const handleStorage = () => {
      const lang = localStorage.getItem("sp-language") as Language | null;
      if (lang && ["en", "ee", "tw", "ga"].includes(lang)) {
        setLanguageState(lang);
        applyLanguageToDom(lang);
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [language]);

  // 3. Initialize profile from localStorage
  useEffect(() => {
    const ls = localStorage.getItem("sp-profile");
    if (ls) {
      setProfile(JSON.parse(ls));
    }
    setInit(false);
  }, []);

  // 4. Navigate based on profile
  useEffect(() => {
    if (profile) {
      const key = profile.nickname.toLowerCase().replace(/\s/g, "");
      window.location = `/lesson/${key}/home`;
    }
  }, [profile]);

  if (init) return <div>{t("setting_up_profile", language)}...</div>;
  if (!profile) return <ProfilePicker language={language} />;

  return (
    <div>
      <AppShell language={language} />
      <p>{t("welcome", language)} {profile.nickname}!</p>
    </div>
  );
}