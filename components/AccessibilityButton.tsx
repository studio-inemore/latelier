"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Wheelchair, TextAa, Eye, CaretDown } from "@phosphor-icons/react";

export default function AccessibilityButton() {
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState({
    dyslexia: false,
    largeText: false,
    highContrast: false,
  });

  // Charger les préférences au montage
  useEffect(() => {
    const saved = localStorage.getItem("accessibility-settings");
    if (saved) {
      const parsed = JSON.parse(saved);
      setSettings(parsed);
      applySettings(parsed);
    }
  }, []);

  // Appliquer les paramètres CSS
  const applySettings = (s: typeof settings) => {
    const root = document.documentElement;
    
    // Dyslexie : police plus lisible et espacement
    if (s.dyslexia) {
      root.setAttribute("data-font-family-base", "true");
    } else {
      root.removeAttribute("data-font-family-base");
    }

    // Texte large : augmentation de la taille
    if (s.largeText) {
      root.setAttribute("data-font-size-base", "true");
      root.style.setProperty("--font-size-base", "18px");
    } else {
      root.removeAttribute("data-font-size-base");
      root.style.removeProperty("--font-size-base");
    }

    // Contraste élevé
    if (s.highContrast) {
      root.classList.add("high-contrast");
    } else {
      root.classList.remove("high-contrast");
    }
  };

  const updateSetting = (key: keyof typeof settings) => {
    const newSettings = { ...settings, [key]: !settings[key] };
    setSettings(newSettings);
    applySettings(newSettings);
    localStorage.setItem("accessibility-settings", JSON.stringify(newSettings));
  };

  const resetSettings = () => {
    const defaultSettings = { dyslexia: false, largeText: false, highContrast: false };
    setSettings(defaultSettings);
    applySettings(defaultSettings);
    localStorage.removeItem("accessibility-settings");
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-full border border-creme/30 px-4 py-2 text-creme/80 transition hover:border-creme hover:text-creme"
        aria-label="Options d'accessibilité"
        aria-expanded={open}
      >
        <Wheelchair size={20} />
        <CaretDown size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 top-full z-50 mt-2 w-64 rounded-lg border border-creme/20 bg-cacao/95 p-4 shadow-lg backdrop-blur-sm"
          >
            <div className="space-y-3">
              <button
                onClick={() => updateSetting("dyslexia")}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition ${settings.dyslexia ? "bg-creme/20 text-creme" : "text-creme/70 hover:bg-creme/10"}`}
                aria-pressed={settings.dyslexia}
              >
                <div className="flex items-center gap-2">
                  <TextAa size={18} />
                  <span className="text-sm">Mode dyslexie</span>
                </div>
                <div className={`h-4 w-4 rounded-full border ${settings.dyslexia ? "border-creme bg-creme" : "border-creme/40"}`} />
              </button>

              <button
                onClick={() => updateSetting("largeText")}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition ${settings.largeText ? "bg-creme/20 text-creme" : "text-creme/70 hover:bg-creme/10"}`}
                aria-pressed={settings.largeText}
              >
                <div className="flex items-center gap-2">
                  <TextAa size={18} />
                  <span className="text-sm">Texte agrandi</span>
                </div>
                <div className={`h-4 w-4 rounded-full border ${settings.largeText ? "border-creme bg-creme" : "border-creme/40"}`} />
              </button>

              <button
                onClick={() => updateSetting("highContrast")}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition ${settings.highContrast ? "bg-creme/20 text-creme" : "text-creme/70 hover:bg-creme/10"}`}
                aria-pressed={settings.highContrast}
              >
                <div className="flex items-center gap-2">
                  <Eye size={18} />
                  <span className="text-sm">Contraste élevé</span>
                </div>
                <div className={`h-4 w-4 rounded-full border ${settings.highContrast ? "border-creme bg-creme" : "border-creme/40"}`} />
              </button>

              <button
                onClick={resetSettings}
                className="w-full rounded-lg border border-creme/30 px-3 py-2 text-sm text-creme/60 transition hover:border-creme hover:text-creme"
              >
                Réinitialiser
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
