import AdminBar from '@/components/AdminBar';
import React, { Suspense } from 'react';

export default function SiteLayout({
    children,
}: Readonly<{ children: React.ReactNode }>) {
    return (
        <div className="flex min-h-dvh flex-col overflow-x-hidden">
            <Suspense fallback={null}>
                <AdminBar />
            </Suspense>
            <div className="mt-[var(--admin-bar,0px)] flex flex-1 flex-col">
                {children}
            </div>
        </div>
    );
}
