import { useState } from "react";
import "./profile-picker.css";

interface ProfileFormData {
  nickname: string;
  avatar: string;
  class: "B4" | "B7";
}

/** Profile setup wizard with three steps: nickname, avatar, confirmation. */
export function ProfilePicker({
  onProfileSelected,
}: {
  onProfileSelected: (data: any) => void;
}) {
  const [form, setForm] = useState<ProfileFormData>({
    nickname: "",
    avatar: "🧒",
    class: "B4",
  });
  const steps = ["nickname", "avatar", "confirm"];
  const [stepIndex, setStepIndex] = useState(0);

  const goToNextStep = () => {
    setStepIndex((prev) => {
      const next = prev + 1;
      return next < steps.length ? next : prev;
    });
  };

  const finishStep = () => {
    onProfileSelected(form);
  };

  const nickOptions = ["Malvin", "Mordecai"];

  return (
    <div className="profile-setup">
      <h2>Set Up Your Profile</h2>

      {stepIndex === 0 && (
        <div className="form-step">
          <p>Choose your nickname:</p>
          <div className="nickname-options">
            {nickOptions.map((name) => (
              <button
                key={name}
                className={`nickname-btn ${form.nickname === name ? "selected" : ""}`}
                onClick={() => {
                  setForm({ ...form, nickname: name });
                  goToNextStep();
                }}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      )}

      {stepIndex === 1 && (
        <div className="form-step">
          <p>Choose your avatar:</p>
          <div className="avatar-options">
            <button
              className={`avatar-btn ${form.avatar === "🧒" ? "selected" : ""}`}
              onClick={() => {
                setForm({ ...form, avatar: "🧒" });
                goToNextStep();
              }}
            >
              🧒
            </button>
            <button
              className={`avatar-btn ${form.avatar === "🧑‍🏫" ? "selected" : ""}`}
              onClick={() => {
                setForm({ ...form, avatar: "🧑‍🏫" });
                goToNextStep();
              }}
            >
              🧑‍🏫
            </button>
          </div>
        </div>
      )}

      {stepIndex === 2 && (
        <div className="form-step">
          <p>Select your class:</p>
          <select
            value={form.class}
            onChange={(e) => {
              setForm({ ...form, class: e.target.value as "B4" | "B7" });
              goToNextStep();
            }}
          >
            <option value="B4">Basic 4 (Class 4)</option>
            <option value="B7">Basic 7 (JHS 1)</option>
          </select>
          <button
            className="btn-primary"
            onClick={finishStep}
            disabled={form.nickname === ""}
          >
            Finish Setup
          </button>
        </div>
      )}
    </div>
  );
}