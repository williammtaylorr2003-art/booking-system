'use client';

import Sidebar from '@/components/Sidebar';
import { useState } from 'react';

export default function CalendarPage() {
    const [view, setView] = useState<'month' | 'week' | 'day'>('week');

    return (
        <div className="flex">
            <Sidebar />

            <main className="flex-1 ml-[260px] p-8">
                <div className="fade-in">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h1 className="text-3xl font-bold">Calendar</h1>
                            <p className="text-gray-400 mt-1">Visual booking schedule</p>
                        </div>
                        <div className="flex gap-2">
                            {(['month', 'week', 'day'] as const).map((v) => (
                                <button
                                    key={v}
                                    onClick={() => setView(v)}
                                    className={view === v ? 'btn-primary' : 'btn-secondary'}
                                >
                                    {v.charAt(0).toUpperCase() + v.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="card">
                        <div className="text-center py-20">
                            <p className="text-gray-400 text-lg">
                                Calendar view with drag-drop functionality
                            </p>
                            <p className="text-gray-500 text-sm mt-2">
                                FullCalendar integration coming next
                            </p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
