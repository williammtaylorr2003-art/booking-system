'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';

export default function AuthProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    const { data: session, status } = useSession();
    const pathname = usePathname();
    const router = useRouter();

    useEffect(() => {
        // Allow login page and API routes
        if (pathname === '/login' || pathname?.startsWith('/api/')) {
            return;
        }

        // Redirect to login if not authenticated
        if (status === 'unauthenticated') {
            router.push('/login');
        }
    }, [status, pathname, router]);

    // Show nothing while loading
    if (status === 'loading') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-black">
                <div className="spinner"></div>
            </div>
        );
    }

    // Allow login page to render
    if (pathname === '/login') {
        return <>{children}</>;
    }

    // Only render protected pages if authenticated
    if (status === 'authenticated' || pathname?.startsWith('/api/')) {
        return <>{children}</>;
    }

    // Loading state
    return (
        <div className="min-h-screen flex items-center justify-center bg-black">
            <div className="spinner"></div>
        </div>
    );
}
