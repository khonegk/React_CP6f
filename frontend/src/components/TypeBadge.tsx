import styles from '../styles/app.module.css';
import type { MediaType } from '../types';
import { MEDIA_LABELS } from '../utils';

interface TypeBadgeProps {
    mediaType: MediaType;
}

export function TypeBadge({ mediaType }: TypeBadgeProps) { // метка "Фильм" или "Сериал"
    return (
        <span className={mediaType === 'movie' ? styles.typeMovie : styles.typeSeries}>
            {MEDIA_LABELS[mediaType]}
        </span>
    );
}