'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface FaqItem {
  question: string;
  answer: string;
}

interface FaqAccordionProps {
  items: FaqItem[];
  compact?: boolean;
  defaultOpenIndex?: number | null;
}

export function FaqAccordion({
  items,
  compact = false,
  defaultOpenIndex = 0,
}: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(defaultOpenIndex);

  return (
    <div className="divide-y divide-sand rounded-xl border border-sand bg-white">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        return (
          <div key={item.question}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : index)}
              className={`flex w-full items-center justify-between gap-4 text-left transition-colors hover:bg-alabaster/60 ${
                compact ? 'px-4 py-3 text-xs' : 'px-5 py-4 text-sm sm:text-base'
              }`}
            >
              <span className="font-medium text-espresso">{item.question}</span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-stone transition-transform duration-200 ${
                  isOpen ? 'rotate-180 text-espresso' : ''
                }`}
              />
            </button>
            {isOpen && (
              <div
                className={`border-t border-sand/60 bg-alabaster/30 leading-relaxed text-charcoal ${
                  compact ? 'px-4 py-3 text-xs' : 'px-5 py-4 text-sm'
                }`}
              >
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
