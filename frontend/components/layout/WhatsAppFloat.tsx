import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '@/lib/format';

export function WhatsAppFloat({ phone, brandName }: { phone: string; brandName: string }) {
  const url = buildWhatsAppUrl(
    phone,
    `Hello ${brandName}, I would like assistance with your boutique collection.`
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-emerald-700 px-4 py-3 text-xs font-medium uppercase tracking-wider text-white shadow-lg transition-transform hover:scale-105 hover:bg-emerald-800"
    >
      <MessageCircle className="h-4 w-4" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
