import AdminBar from '@/components/AdminBar';
import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';
import { getNavItems } from '@/lib/navigation/queries';
import React, { Suspense } from 'react';

export default async function SiteLayout({
    children,
}: Readonly<{ children: React.ReactNode }>) {
    const navItems = await getNavItems();

    return (
        <div className="flex min-h-dvh flex-col overflow-x-hidden">
            <Suspense fallback={null}>
                <AdminBar />
            </Suspense>
            <Suspense fallback={<div aria-hidden className="h-[64px]" />}>
                <Navbar items={navItems} />
            </Suspense>
            <main className="flex flex-1 flex-col mt-[var(--admin-bar,0px)]">{children}</main>
            {/* <Footer /> */}
        </div>
    );
}
