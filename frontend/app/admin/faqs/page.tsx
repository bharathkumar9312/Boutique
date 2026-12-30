'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/components/providers/AppProviders';
import { useToast } from '@/components/providers/ToastProvider';
import { apiFetch, ApiClientError } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import type { FaqRecord } from '@/types';

const FAQ_SECTIONS = [
  'Orders & Delivery',
  'Sizing, Fabric & Care',
  'Payments, Returns & Exchanges',
  'About Boutique',
];

export default function AdminFaqsPage() {
  const { accessToken } = useAuth();
  const { showError, showSuccess } = useToast();
  const [faqs, setFaqs] = useState<FaqRecord[]>([]);
  const [filterTarget, setFilterTarget] = useState<'ALL' | 'FAQ_PAGE' | 'ABOUT_PAGE'>('ALL');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [target, setTarget] = useState<'FAQ_PAGE' | 'ABOUT_PAGE'>('FAQ_PAGE');
  const [section, setSection] = useState('Orders & Delivery');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [sortOrder, setSortOrder] = useState(0);
  const [isPublished, setIsPublished] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const res = await apiFetch<{ data: FaqRecord[] }>('/faqs/admin/all', {
      accessToken: accessToken ?? undefined,
    });
    setFaqs(res.data);
  };

  useEffect(() => {
    load().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  const resetForm = () => {
    setEditingId(null);
    setTarget('FAQ_PAGE');
    setSection('Orders & Delivery');
    setQuestion('');
    setAnswer('');
    setSortOrder(0);
    setIsPublished(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = { target, section, question, answer, sortOrder, isPublished };
      if (editingId) {
        await apiFetch(`/faqs/${editingId}`, {
          method: 'PUT',
          accessToken: accessToken ?? undefined,
          body: JSON.stringify(payload),
        });
        showSuccess('FAQ updated successfully');
      } else {
        await apiFetch('/faqs', {
          method: 'POST',
          accessToken: accessToken ?? undefined,
          body: JSON.stringify(payload),
        });
        showSuccess('FAQ added successfully');
      }
      resetForm();
      await load();
    } catch (err) {
      showError(err instanceof ApiClientError ? err.message : 'Unable to save FAQ');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this FAQ?')) return;
    try {
      await apiFetch(`/faqs/${id}`, {
        method: 'DELETE',
        accessToken: accessToken ?? undefined,
      });
      showSuccess('FAQ deleted');
      await load();
    } catch (err) {
      showError(err instanceof ApiClientError ? err.message : 'Unable to delete FAQ');
    }
  };

  const filteredFaqs = useMemo(() => {
    if (filterTarget === 'ALL') return faqs;
    return faqs.filter((f) => f.target === filterTarget);
  }, [faqs, filterTarget]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-espresso">FAQ Management</h1>
        <p className="mt-1 text-sm text-stone">
          Super Admin only — manage FAQs for both the main FAQ page and the About page.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-sand bg-white p-6">
          <h2 className="font-serif text-xl text-espresso">
            {editingId ? 'Edit FAQ' : 'Add FAQ'}
          </h2>

          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-charcoal">
              Display Page
            </label>
            <select
              value={target}
              onChange={(e) => setTarget(e.target.value as 'FAQ_PAGE' | 'ABOUT_PAGE')}
              className="w-full rounded-lg border border-sand bg-white px-3 py-2.5 text-sm text-charcoal outline-none focus:border-espresso"
            >
              <option value="FAQ_PAGE">Main FAQ Page (/faq)</option>
              <option value="ABOUT_PAGE">About Page (/about)</option>
            </select>
          </div>

          {target === 'FAQ_PAGE' && (
            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-charcoal">
                Section Group
              </label>
              <select
                value={section}
                onChange={(e) => setSection(e.target.value)}
                className="w-full rounded-lg border border-sand bg-white px-3 py-2.5 text-sm text-charcoal outline-none focus:border-espresso"
              >
                {FAQ_SECTIONS.map((sec) => (
                  <option key={sec} value={sec}>
                    {sec}
                  </option>
                ))}
              </select>
            </div>
          )}

          <Input
            label="Question"
            required
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g. How long does delivery take?"
          />

          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-charcoal">
              Answer
            </label>
            <textarea
              rows={4}
              required
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Write a clear, helpful answer..."
              className="w-full rounded-lg border border-sand bg-white p-3 text-sm text-charcoal outline-none focus:border-espresso"
            />
          </div>

          <Input
            label="Sort Order"
            type="number"
            min={0}
            value={sortOrder}
            onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
          />

          <label className="flex items-center gap-2 text-sm text-charcoal">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 accent-espresso"
            />
            Published
          </label>

          <div className="flex flex-wrap gap-2 pt-2">
            <Button type="submit" isLoading={busy}>
              {editingId ? 'Update FAQ' : 'Add FAQ'}
            </Button>
            {editingId && (
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>
            )}
          </div>
        </form>

        <div className="space-y-4 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(['ALL', 'FAQ_PAGE', 'ABOUT_PAGE'] as const).map((tab) => (
                <Button
                  key={tab}
                  size="sm"
                  variant={filterTarget === tab ? 'primary' : 'outline'}
                  onClick={() => setFilterTarget(tab)}
                >
                  {tab === 'ALL' ? 'All' : tab === 'FAQ_PAGE' ? 'Main FAQ Page' : 'About Page'}
                </Button>
              ))}
            </div>
            <span className="text-xs text-stone">{filteredFaqs.length} FAQs</span>
          </div>

          <div className="space-y-3">
            {filteredFaqs.map((faq) => (
              <div
                key={faq.id}
                className="rounded-xl border border-sand bg-white p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={faq.target === 'FAQ_PAGE' ? 'default' : 'warning'}>
                        {faq.target === 'FAQ_PAGE' ? `FAQ Page · ${faq.section}` : 'About Page'}
                      </Badge>
                      <Badge variant={faq.isPublished ? 'success' : 'danger'}>
                        {faq.isPublished ? 'Published' : 'Hidden'}
                      </Badge>
                    </div>
                    <h3 className="pt-1 font-medium text-espresso">{faq.question}</h3>
                    <p className="text-sm text-charcoal">{faq.answer}</p>
                  </div>

                  <div className="flex shrink-0 gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingId(faq.id);
                        setTarget(faq.target);
                        setSection(faq.section);
                        setQuestion(faq.question);
                        setAnswer(faq.answer);
                        setSortOrder(faq.sortOrder);
                        setIsPublished(faq.isPublished);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => handleDelete(faq.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            ))}

            {filteredFaqs.length === 0 && (
              <div className="rounded-xl border border-sand bg-white p-10 text-center text-sm text-stone">
                No FAQs added yet for this filter. Add one on the left!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
