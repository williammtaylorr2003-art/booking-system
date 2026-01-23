'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { useState, useEffect } from 'react';

const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: '📊' },
    { name: 'Calendar', href: '/calendar', icon: '📅' },
    { name: 'Bookings', href: '/bookings', icon: '📝' },
    { name: 'Staff', href: '/staff', icon: '👥' },
    { name: 'Calls', href: '/calls', icon: '📞' },
];

interface Location {
    id: string;
    name: string;
    suburb: string;
}

export default function Sidebar() {
    const pathname = usePathname();
    const [locationsOpen, setLocationsOpen] = useState(false);
    const [locations, setLocations] = useState<Location[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchLocations();
    }, []);

    const fetchLocations = async () => {
        try {
            const res = await fetch('/api/locations');
            const data = await res.json();
            if (data.success) {
                setLocations(data.locations);
            }
        } catch (error) {
            console.error('Error fetching locations:', error);
        } finally {
            setLoading(false);
        }
    };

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

                {/* Locations Dropdown */}
                <div>
                    <button
                        onClick={() => setLocationsOpen(!locationsOpen)}
                        className="sidebar-link w-full text-left flex items-center justify-between"
                    >
                        <span>
                            <span className="mr-3">📍</span>
                            Locations
                        </span>
                        <span className="text-xs transition-transform" style={{
                            transform: locationsOpen ? 'rotate(90deg)' : 'rotate(0deg)'
                        }}>
                            ▶
                        </span>
                    </button>

                    {locationsOpen && (
                        <div className="ml-6 mt-1 space-y-1">
                            {loading ? (
                                <div className="text-xs text-gray-500 px-4 py-2">Loading...</div>
                            ) : (
                                locations.map((location) => {
                                    const isActive = pathname === `/locations/${location.id}`;
                                    return (
                                        <Link
                                            key={location.id}
                                            href={`/locations/${location.id}`}
                                            className={`block text-sm px-4 py-2 rounded transition-colors ${isActive
                                                    ? 'bg-purple-600/20 text-purple-400'
                                                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                                                }`}
                                        >
                                            {location.name}
                                        </Link>
                                    );
                                })
                            )}
                        </div>
                    )}
                </div>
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
