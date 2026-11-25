import { useState } from 'react';
import { MessageCircle, Phone, X } from 'lucide-react';
import { instituteContact, instituteName, whatsappContactUrl } from '../lib/config';

export function WhatsAppWidget() {
  const [greetingOpen, setGreetingOpen] = useState(true);

  return (
    <aside className="fixed bottom-5 right-4 z-[60] flex items-end gap-3 sm:bottom-6 sm:right-6">
      {greetingOpen ? (
        <div className="relative mb-1 w-56 max-w-[calc(100vw-7rem)] rounded-2xl border border-slate-700 bg-[#10171D] p-4 pr-8 text-white shadow-xl after:absolute after:-right-2 after:bottom-4 after:border-y-[8px] after:border-y-transparent after:border-l-[8px] after:border-l-[#10171D] after:content-['']">
          <button
            type="button"
            onClick={() => setGreetingOpen(false)}
            className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full border border-slate-600 bg-slate-950 text-white shadow-md transition hover:bg-slate-800"
            aria-label="Dismiss WhatsApp greeting"
          >
            <X size={15} aria-hidden="true" />
          </button>
          <p className="text-base leading-6">Hi 👋 How can we help you?</p>
        </div>
      ) : null}

      <a
        href={whatsappContactUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat with ${instituteName} on WhatsApp at ${instituteContact.phone}`}
        className="whatsapp-float-button relative flex h-[68px] w-[68px] shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_8px_24px_rgba(37,211,102,0.45)] transition hover:scale-105 hover:bg-[#20BD5A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700"
      >
        <MessageCircle size={44} strokeWidth={2.1} aria-hidden="true" />
        <Phone size={18} strokeWidth={2.8} className="absolute" aria-hidden="true" />
      </a>
    </aside>
  );
}
