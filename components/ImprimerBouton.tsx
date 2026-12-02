"use client";

export default function ImprimerBouton() {
  return (
    <button type="button" onClick={() => window.print()} className="no-print rounded-full border border-cacao px-8 py-3.5 text-[0.95rem] font-medium text-cacao transition duration-300 hover:bg-cacao hover:text-creme active:scale-[0.98]">
      Imprimer ou enregistrer en PDF
    </button>
  );
}
