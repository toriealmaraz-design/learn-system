import { useActiveProfileKey } from "../lib/profile";
import { t, Language } from "../lib/i18n";
import "../styles/tokens.css";

const PROFILES = {
  malvin: {
    key: "malvin" as const,
    name: "Malvin",
    class: "Basic 7 (JHS 1)",
    icon: "🧑‍🏫",
  },
  mordecai: {
    key: "mordecai" as const,
    name: "Mordecai",
    class: "Basic 4",
    icon: "🧒",
  },
};

export function ProfilePicker({ language }: { language: Language }) {
  const key = useActiveProfileKey();
  const profile = key ? PROFILES[key] : null;

  // Language is stored globally via localStorage

  return (
    <div className="profile-picker">
      <h2>{t("profile_picker", language)}</h2>
      <p className="muted">
        {profile ? t(`${profile.name}_profile`, language) : t("no_profile", language)}
      </p>

      {profile ? null : (
        <div className="profile-choices">
          <button
            onClick={() => localStorage.setItem("sp-language", language)}
            className={key === "malvin" ? "selected" : ""}
          >
            {PROFILES.malvin.icon} {PROFILES.malvin.name} ({PROFILES.malvin.class})
          </button>

          <button
            onClick={() => localStorage.setItem("sp-language", language)}
            className={key === "mordecai" ? "selected" : ""}
          >
            {PROFILES.mordecai.icon} {PROFILES.mordecai.name} ({PROFILES.mordecai.class})
          </button>
        </div>
      )}
    </div>
  );
}