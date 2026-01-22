'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';

const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: '📊' },
    { name: 'Calendar', href: '/calendar', icon: '📅' },
    { name: 'Bookings', href: '/bookings', icon: '📝' },
    { name: 'Staff', href: '/staff', icon: '👥' },
    { name: 'Calls', href: '/calls', icon: '📞' },
    { name: 'Locations', href: '/locations', icon: '📍' },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <div className="sidebar">
            <div className="px-6 mb-8">
                <h1 className="text-2xl font-bold" style={{ color: 'var(--primary)' }}>
                    HQ CRM
                </h1>
                <p className="text-xs text-gray-500 mt-1">Sydney Operations</p>
            </div>

            <nav className="space-y-1">
                {navigation.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={`sidebar-link ${isActive ? 'active' : ''}`}
                        >
                            <span className="mr-3">{item.icon}</span>
                            {item.name}
                        </Link>
                    );
                })}
            </nav>

            <div className="absolute bottom-8 left-0 right-0 px-6">
                <button
                    onClick={() => signOut({ callbackUrl: '/login' })}
                    className="w-full btn-secondary text-sm"
                >
                    Sign Out
                </button>
            </div>
        </div>
    );
}
