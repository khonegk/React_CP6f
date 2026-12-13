import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ErrorMessage } from '../components/ErrorMessage';
import { Loader } from '../components/Loader';
import { RatingPicker } from '../components/RatingPicker';
import { TypeBadge } from '../components/TypeBadge';
import { useEntriesStore } from '../stores/useEntriesStore';
import styles from '../styles/app.module.css';
import type { Entry, MediaType } from '../types';
import { MEDIA_LABELS, formatDate, todayISO } from '../utils';

type Filter = 'all' | MediaType;

const FILTERS: { value: Filter; label: string }[] = [ // кнопки фильтра списка
    { value: 'all', label: 'Все' },
    { value: 'movie', label: 'Фильмы' },
    { value: 'series', label: 'Сериалы' },
];
interface FormErrors { // ошибки отдельных полей формы
    title?: string;
    watchedAt?: string;
    rating?: string;
}

function validate(title: string, watchedAt: string, rating: number): FormErrors { // проверка до отправки
    const errors: FormErrors = {};
    if (title.trim().length < 2) { // то же правило, что и на бэкенде
        errors.title = 'Название: минимум 2 символа';
    }
    if (!watchedAt) {
        errors.watchedAt = 'Укажите дату просмотра';
    } else if (watchedAt > todayISO()) { // строки вида ГГГГ-ММ-ДД можно сравнивать как текст
        errors.watchedAt = 'Дата не может быть в будущем';
    }
    if (rating < 1) {
        errors.rating = 'Поставьте оценку от 1 до 10';
    }
    return errors;
}

export function EntriesPage() { // список просмотренного и форма добавления
    const state = useEntriesStore((s) => s.state);
    const action = useEntriesStore((s) => s.action);
    const fetchEntries = useEntriesStore((s) => s.fetchEntries);
    const addEntry = useEntriesStore((s) => s.addEntry);
    const removeEntry = useEntriesStore((s) => s.removeEntry);

    const [title, setTitle] = useState('');
    const [mediaType, setMediaType] = useState<MediaType>('movie');
    const [watchedAt, setWatchedAt] = useState(todayISO());
    const [rating, setRating] = useState(0);
    const [errors, setErrors] = useState<FormErrors>({});
    const [filter, setFilter] = useState<Filter>('all');

    useEffect(() => { // загружает записи при первом показе страницы
        fetchEntries();
    }, [fetchEntries]);

    const isBusy = action.status === 'loading'; // пока идёт действие, кнопки заблокированы
    const handleSubmit = async (event: FormEvent) => { // создание записи
        event.preventDefault();
        const found = validate(title, watchedAt, rating);
        setErrors(found);
        if (found.title || found.watchedAt || found.rating) {
            return;
        }
        const created = await addEntry({
            title: title.trim(),
            media_type: mediaType,
            watched_at: watchedAt,
            rating,
        });
        if (created) {
            setTitle('');
            setRating(0);
        }
    };
    return (
        <>
            <section className={styles.card}>
                <h2>Что вы посмотрели</h2>
                <form className={styles.form} onSubmit={handleSubmit} noValidate>
                    <div className={styles.field}>
                        <label htmlFor="title">Название</label>
                        <input
                            id="title"
                            className={styles.input}
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                        {errors.title && <span className={styles.fieldError}>{errors.title}</span>}
                    </div>

                    <fieldset className={styles.fieldset}>
                        <legend>Тип</legend>
                        <div className={styles.radioRow}>
                            {(Object.keys(MEDIA_LABELS) as MediaType[]).map((type) => (
                                <label key={type} className={styles.radio}>
                                    <input
                                        type="radio"
                                        name="media_type"
                                        value={type}
                                        checked={mediaType === type}
                                        onChange={() => setMediaType(type)}
                                    />
                                    {MEDIA_LABELS[type]}
                                </label>
                            ))}
                        </div>
                    </fieldset>
                    <div className={styles.field}>
                        <label htmlFor="watched_at">Дата просмотра</label>
                        <input
                            id="watched_at"
                            type="date"
                            className={styles.input}
                            value={watchedAt}
                            max={todayISO()}
                            onChange={(e) => setWatchedAt(e.target.value)}
                        />
                        {errors.watchedAt && <span className={styles.fieldError}>{errors.watchedAt}</span>}
                    </div>
                    <div className={styles.field}>
                        <span className={styles.fieldLabel}>Оценка</span>
                        <RatingPicker value={rating} onChange={setRating} />
                        {errors.rating && <span className={styles.fieldError}>{errors.rating}</span>}
                    </div>
                    <button type="submit" className={styles.buttonPrimary} disabled={isBusy}>
                        {isBusy ? 'Сохраняем...' : 'Добавить в список'}
                    </button>
                </form>
                {action.status === 'error' && <ErrorMessage message={action.message} />}
            </section>

            <section className={styles.card}>
                <div className={styles.listHeader}>
                    <h2>Моя история</h2>
                    <div className={styles.filters}>
                        {FILTERS.map((item) => (
                            <button
                                key={item.value}
                                type="button"
                                className={filter === item.value ? styles.filterActive : styles.filter}
                                onClick={() => setFilter(item.value)}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                </div>
                {(state.status === 'idle' || state.status === 'loading') && <Loader text="Загружаем список..." />}
                {state.status === 'error' && <ErrorMessage message={state.message} onRetry={fetchEntries} />}
                {state.status === 'success' && (
                    <>
                        <Stats entries={state.data} />
                        <EntryList
                            entries={state.data
                                .filter((entry) => filter === 'all' || entry.media_type === filter)
                                .sort((a, b) => b.watched_at.localeCompare(a.watched_at) || b.id - a.id)}
                            isBusy={isBusy}
                            onRemove={removeEntry}
                        />
                    </>
                )}
            </section>
        </>
    );
}
function Stats({ entries }: { entries: Entry[] }) {
    const movies = entries.filter((entry) => entry.media_type === 'movie').length;
    const series = entries.filter((entry) => entry.media_type === 'series').length;
    return (
        <p className={styles.stats}>Всего фильмов: {movies}. Всего сериалов: {series}</p>
    );
}
interface EntryListProps {
    entries: Entry[];
    isBusy: boolean;
    onRemove: (id: number) => void;
}
function EntryList({ entries, isBusy, onRemove }: EntryListProps) {
    if (entries.length === 0) {
        return <p className={styles.empty}>Здесь пока пусто. Добавьте первый фильм или сериал с помощью формы выше.</p>;
    }
    return (
        <ul className={styles.entryList}>
            {entries.map((entry) => (
                <li key={entry.id} className={styles.entryItem}>
                    <div className={styles.entryMain}>
                        <Link to={`/entries/${entry.id}`} className={styles.entryTitle}>
                            {entry.title}
                        </Link>
                        <div className={styles.entryMeta}>
                            <TypeBadge mediaType={entry.media_type} />
                            <span>{formatDate(entry.watched_at)}</span>
                        </div>
                    </div>
                    <span className={styles.rating} aria-label={`Оценка ${entry.rating} из 10`}>
                        ★ {entry.rating}
                    </span>
                    <button type="button" className={styles.buttonDanger} disabled={isBusy} onClick={() => onRemove(entry.id)}>Удалить</button>
                </li>
            ))}
        </ul>
    );
}