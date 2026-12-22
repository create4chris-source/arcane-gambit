import React, { useState } from 'react';
import { X } from 'lucide-react';
import { dismissLanguageOffer, getLanguageOffer, LANGUAGES, switchLanguage, type LanguageId } from '../../i18n/language';

/** Written in the language itself: whoever needs this cannot read the English settings. */
const WORDS: Record<Exclude<LanguageId, 'en'>, { ask: string; no: string }> = {
  es: { ask: 'Usar en español', no: 'No, gracias' },
  pt: { ask: 'Usar em português', no: 'Não, obrigado' },
  fr: { ask: 'Utiliser en français', no: 'Non merci' },
  id: { ask: 'Gunakan bahasa Indonesia', no: 'Tidak, terima kasih' },
  hi: { ask: 'हिन्दी में इस्तेमाल करें', no: 'नहीं, धन्यवाद' },
};

/** The app opens in English. Someone whose phone is set to another language it has is told so, once. */
export const LanguageOffer: React.FC = () => {
  const [offer, setOffer] = useState(getLanguageOffer);
  if (!offer) return null;
  const { ask, no } = WORDS[offer];
  return (
    <div
      translate="no"
      lang={LANGUAGES.find((l) => l.id === offer)!.locale}
      data-testid="language-offer"
      className="shrink-0 px-4 lg:px-8 border-b border-white/[0.08]"
    >
      <div className="mx-auto w-full max-w-3xl flex items-center justify-between">
        <button
          type="button"
          onClick={() => switchLanguage(offer)}
          className="min-h-[44px] text-left text-[14px] font-semibold text-[#F0D27A] cursor-pointer"
        >
          {ask}
        </button>
        <button
          type="button"
          aria-label={no}
          onClick={() => {
            dismissLanguageOffer();
            setOffer(null);
          }}
          className="-mr-3 min-w-[44px] min-h-[44px] flex items-center justify-center text-[#9AA3B5] hover:text-[#F4EFE6] cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
