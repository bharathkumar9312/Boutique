'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/components/providers/AppProviders';
import { useToast } from '@/components/providers/ToastProvider';
import { apiFetch, ApiClientError } from '@/lib/api';
import { formatDate } from '@/lib/format';
import { Button, buttonClassName } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import type { BlogPostRecord } from '@/types';

export default function AdminBlogsPage() {
  const { accessToken } = useAuth();
  const { showError, showSuccess } = useToast();
  const [blogs, setBlogs] = useState<BlogPostRecord[]>([]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [authorName, setAuthorName] = useState('Bharathkumar');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadingInline, setUploadingInline] = useState(false);
  const [busy, setBusy] = useState(false);
  const contentTextareaRef = useRef<HTMLTextAreaElement>(null);

  const load = async () => {
    const res = await apiFetch<{ data: BlogPostRecord[] }>('/blogs/admin/all', {
      accessToken: accessToken ?? undefined,
    });
    setBlogs(res.data);
  };

  useEffect(() => {
    load().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setSlug('');
    setExcerpt('');
    setContent('');
    setCoverImageUrl('');
    setAuthorName('Bharathkumar');
    setSeoTitle('');
    setSeoDescription('');
    setIsPublished(true);
  };

  const uploadToCloudinary = async (file: File): Promise<string> => {
    const sigRes = await apiFetch<{
      data: {
        timestamp: number;
        signature: string;
        folder: string;
        cloudName: string;
        apiKey: string;
      };
    }>('/products/admin/upload-signature', {
      accessToken: accessToken ?? undefined,
    });
    const { timestamp, signature, folder, cloudName, apiKey } = sigRes.data;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('api_key', apiKey);
    formData.append('timestamp', String(timestamp));
    formData.append('signature', signature);
    formData.append('folder', folder);

    const uploadRes = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      { method: 'POST', body: formData }
    );
    const uploaded = await uploadRes.json();
    if (!uploadRes.ok || !uploaded.secure_url) {
      throw new Error(uploaded?.error?.message || 'Image upload failed');
    }
    return uploaded.secure_url as string;
  };

  const handleImageUpload = async (file: File) => {
    setUploading(true);
    try {
      const url = await uploadToCloudinary(file);
      setCoverImageUrl(url);
      showSuccess('Cover image uploaded');
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Unable to upload cover image');
    } finally {
      setUploading(false);
    }
  };

  const handleInlineImageUpload = async (file: File) => {
    setUploadingInline(true);
    try {
      const url = await uploadToCloudinary(file);
      const snippet = `\n\n![Blog image](${url})\n\n`;
      const el = contentTextareaRef.current;
      if (el) {
        const start = el.selectionStart ?? content.length;
        const end = el.selectionEnd ?? content.length;
        setContent((prev) => prev.slice(0, start) + snippet + prev.slice(end));
      } else {
        setContent((prev) => prev + snippet);
      }
      showSuccess('Image inserted into article content');
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Unable to upload inline image');
    } finally {
      setUploadingInline(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        title,
        slug: slug || '',
        excerpt: excerpt || '',
        content,
        coverImageUrl: coverImageUrl || '',
        authorName,
        seoTitle: seoTitle || '',
        seoDescription: seoDescription || '',
        isPublished,
      };
      if (editingId) {
        await apiFetch(`/blogs/${editingId}`, {
          method: 'PUT',
          accessToken: accessToken ?? undefined,
          body: JSON.stringify(payload),
        });
        showSuccess('Blog post updated');
      } else {
        await apiFetch('/blogs', {
          method: 'POST',
          accessToken: accessToken ?? undefined,
          body: JSON.stringify(payload),
        });
        showSuccess('Blog post published');
      }
      resetForm();
      await load();
    } catch (err) {
      showError(err instanceof ApiClientError ? err.message : 'Unable to save blog post');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this blog post?')) return;
    try {
      await apiFetch(`/blogs/${id}`, {
        method: 'DELETE',
        accessToken: accessToken ?? undefined,
      });
      showSuccess('Blog post deleted');
      await load();
    } catch (err) {
      showError(err instanceof ApiClientError ? err.message : 'Unable to delete blog post');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-espresso">Blog Management</h1>
        <p className="mt-1 text-sm text-stone">
          Super Admin only — create and publish boutique journal articles linked in the footer.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-sand bg-white p-6">
          <h2 className="font-serif text-xl text-espresso">
            {editingId ? 'Edit Blog Post' : 'Add Blog Post'}
          </h2>

          <Input
            label="Title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. How to Care for Handloom Silk Sarees"
          />

          <Input
            label="Slug (optional)"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="auto-generated-from-title"
          />

          <Input
            label="Author"
            required
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
          />

          <div className="space-y-2">
            <Input
              label="Cover Image URL"
              value={coverImageUrl}
              onChange={(e) => setCoverImageUrl(e.target.value)}
              placeholder="https://..."
            />
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-sand px-3 py-2 text-xs font-medium text-espresso hover:bg-alabaster">
              <span>{uploading ? 'Uploading...' : 'Upload Cover Image'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploading}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImageUpload(file);
                }}
              />
            </label>
          </div>

          <Input
            label="Short Excerpt"
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="1-2 sentence summary for the blog card"
          />

          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-medium uppercase tracking-wider text-charcoal">
                Article Content
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-sand px-2.5 py-1 text-[11px] font-medium text-espresso hover:bg-alabaster">
                <span>{uploadingInline ? 'Uploading...' : '+ Insert Image in Content'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploadingInline}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleInlineImageUpload(file);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
            <textarea
              ref={contentTextareaRef}
              rows={8}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your full article here... Place cursor where you want an image and click '+ Insert Image in Content'."
              className="w-full rounded-lg border border-sand bg-white p-3 text-sm text-charcoal outline-none focus:border-espresso"
            />
            <p className="mt-1 text-[11px] text-stone">
              Tip: Place your cursor anywhere in the text and click &ldquo;+ Insert Image in Content&rdquo; to add a photo in the middle of the blog.
            </p>
          </div>

          <Input
            label="SEO Title (optional)"
            value={seoTitle}
            onChange={(e) => setSeoTitle(e.target.value)}
          />
          <Input
            label="SEO Description (optional)"
            value={seoDescription}
            onChange={(e) => setSeoDescription(e.target.value)}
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
              {editingId ? 'Update Post' : 'Publish Post'}
            </Button>
            {editingId && (
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>
            )}
          </div>
        </form>

        <div className="space-y-4 lg:col-span-2">
          {blogs.map((post) => (
            <div
              key={post.id}
              className="flex flex-col gap-4 rounded-xl border border-sand bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-4">
                {post.coverImageUrl && (
                  <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-alabaster">
                    <Image
                      src={post.coverImageUrl}
                      alt={post.title}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-lg font-medium text-espresso">{post.title}</h3>
                    <Badge variant={post.isPublished ? 'success' : 'danger'}>
                      {post.isPublished ? 'Published' : 'Draft'}
                    </Badge>
                  </div>
                  <p className="text-xs text-stone">
                    By {post.authorName} &bull; {formatDate(post.publishedAt)} &bull; /blog/{post.slug}
                  </p>
                  {post.excerpt && (
                    <p className="line-clamp-2 text-sm text-charcoal">{post.excerpt}</p>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap gap-2">
                {post.isPublished && (
                  <Link
                    href={`/blog/${post.slug}`}
                    target="_blank"
                    className={buttonClassName({ variant: 'ghost', size: 'sm' })}
                  >
                    View
                  </Link>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEditingId(post.id);
                    setTitle(post.title);
                    setSlug(post.slug);
                    setExcerpt(post.excerpt || '');
                    setContent(post.content);
                    setCoverImageUrl(post.coverImageUrl || '');
                    setAuthorName(post.authorName);
                    setSeoTitle(post.seoTitle || '');
                    setSeoDescription(post.seoDescription || '');
                    setIsPublished(post.isPublished);
                  }}
                >
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => handleDelete(post.id)}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}

          {blogs.length === 0 && (
            <div className="rounded-xl border border-sand bg-white p-10 text-center text-sm text-stone">
              No blog posts yet. Write your first boutique journal post on the left!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
