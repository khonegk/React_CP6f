import type { MediaType } from '../types';

export const MEDIA_LABELS: Record<MediaType, string> = {
    movie: 'Фильм',
    series: 'Сериал',
};

export function todayISO(): string {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${now.getFullYear()}-${month}-${day}`;
}

export function formatDate(iso: string): string {
    const [year, month, day] = iso.split('-');
    return `${day}.${month}.${year}`;
}