'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BookOpen,
  Boxes,
  CreditCard,
  FileText,
  FolderTree,
  Globe,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Package,
  PlusCircle,
  Search,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/components/providers/AppProviders';

const SIDEBAR_ITEMS = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, superAdminOnly: false },
  { href: '/admin/products', label: 'Products', icon: Package, superAdminOnly: false },
  { href: '/admin/products/new', label: 'Add Product', icon: PlusCircle, superAdminOnly: false },
  { href: '/admin/categories', label: 'Categories', icon: FolderTree, superAdminOnly: false },
  { href: '/admin/collections', label: 'Collections', icon: Layers, superAdminOnly: false },
  { href: '/admin/banners', label: 'Banners', icon: ImageIcon, superAdminOnly: false },
  { href: '/admin/inventory', label: 'Inventory', icon: Boxes, superAdminOnly: false },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingCart, superAdminOnly: false },
  { href: '/admin/customers', label: 'Customers', icon: Users, superAdminOnly: false },
  { href: '/admin/payments', label: 'Payments', icon: CreditCard, superAdminOnly: false },
  { href: '/admin/delivery', label: 'Delivery Settings', icon: Truck, superAdminOnly: false },
  { href: '/admin/email-settings', label: 'Email Settings', icon: Mail, superAdminOnly: false },
  { href: '/admin/settings', label: 'Website Settings', icon: Globe, superAdminOnly: true },
  { href: '/admin/seo', label: 'SEO Settings', icon: Search, superAdminOnly: true },
  { href: '/admin/faqs', label: 'FAQs', icon: HelpCircle, superAdminOnly: true },
  { href: '/admin/reviews', label: 'Google Reviews', icon: Star, superAdminOnly: true },
  { href: '/admin/blogs', label: 'Blog Posts', icon: BookOpen, superAdminOnly: true },
  { href: '/admin/policies/privacy-policy', label: 'Privacy Policy', icon: FileText, superAdminOnly: true },
  { href: '/admin/policies/terms-and-conditions', label: 'Terms & Conditions', icon: FileText, superAdminOnly: true },
  { href: '/admin/policies/shipping-policy', label: 'Shipping Policy', icon: FileText, superAdminOnly: true },
  { href: '/admin/policies/return-and-refund-policy', label: 'Return & Refund Policy', icon: FileText, superAdminOnly: true },
  { href: '/admin/users', label: 'Admin Users', icon: ShieldCheck, superAdminOnly: true },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, logout, refreshSession } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isLoginRoute = pathname === '/admin/login';
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';
  const isRestrictedRoute = SIDEBAR_ITEMS.some(
    (item) => item.superAdminOnly && pathname.startsWith(item.href)
  );

  useEffect(() => {
    if (isLoginRoute) return;
    const handlePageShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        if (!sessionStorage.getItem('btq_access_token')) {
          window.location.replace('/admin/login');
        } else {
          refreshSession();
        }
      }
    };
    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, [isLoginRoute, refreshSession]);

  useEffect(() => {
    if (isLoginRoute || isLoading) return;
    if (!user || !['ADMIN', 'SUPER_ADMIN', 'STAFF'].includes(user.role)) {
      router.replace('/admin/login');
      return;
    }
    if (!isSuperAdmin && isRestrictedRoute) {
      router.replace('/admin/dashboard');
    }
  }, [user, isLoading, isLoginRoute, isSuperAdmin, isRestrictedRoute, router]);

  if (isLoginRoute) {
    return <>{children}</>;
  }

  if (isLoading || !user || !['ADMIN', 'SUPER_ADMIN', 'STAFF'].includes(user.role)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-stone">
        Verifying admin session...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory">
      <aside className="w-full border-b border-sand bg-white lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:w-64 lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between border-b border-sand px-5 py-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-dark">
              Admin Console
            </p>
            <p className="mt-0.5 text-sm font-medium text-espresso">{user.fullName}</p>
            <p className="text-[11px] text-stone">{user.role}</p>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle admin menu"
            className="rounded-md border border-sand p-2 text-espresso lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <nav className={`${mobileMenuOpen ? 'flex' : 'hidden'} flex-col gap-1 p-3 lg:flex`}>
          {SIDEBAR_ITEMS.filter((item) => !item.superAdminOnly || isSuperAdmin).map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-espresso text-ivory shadow-sm'
                    : 'text-charcoal hover:bg-alabaster hover:text-espresso'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={async () => {
              await logout();
              window.location.replace('/admin/login');
            }}
            className="mt-2 flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-red-700 transition-colors hover:bg-red-50"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>Logout</span>
          </button>
        </nav>
      </aside>

      <div className="min-w-0 flex-1 p-4 sm:p-6 lg:ml-64 lg:p-8">{children}</div>
    </div>
  );
}
