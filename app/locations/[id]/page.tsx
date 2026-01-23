import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import LocationPageClient from './LocationPageClient';

interface PageProps {
    params: Promise<{ id: string }>;
}

export default async function LocationPage({ params }: PageProps) {
    const { id } = await params;

    // Fetch location details on the server
    const location = await prisma.location.findUnique({
        where: { id },
    });

    if (!location) {
        notFound();
    }

    return <LocationPageClient locationId={id} location={location} />;
}
