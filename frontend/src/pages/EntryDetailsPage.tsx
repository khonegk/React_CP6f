import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteEntry, getEntry, getErrorMessage, updateEntry } from '../api';
import { ErrorMessage } from '../components/ErrorMessage';
import { Loader } from '../components/Loader';
import { RatingPicker } from '../components/RatingPicker';
import { TypeBadge } from '../components/TypeBadge';
import styles from '../styles/app.module.css';
import type { ActionState, Entry, RequestState } from '../types';
import { formatDate } from '../utils';

export function EntryDetailsPage() {
    const { id } = useParams<{ id: string }>();
    const entryId = Number(id);
    const navigate = useNavigate();
    const isValidId = Number.isInteger(entryId) && entryId > 0;

    const [loaded, setLoaded] = useState<RequestState<Entry>>({ status: 'loading' });
    const [action, setAction] = useState<ActionState>({ status: 'idle' });
    const [reloadKey, setReloadKey] = useState(0);

    const state: RequestState<Entry> = isValidId
        ? loaded
        : { status: 'error', message: 'Некорректный номер записи в адресе' };

    useEffect(() => {
        if (!isValidId) {
            return;
        }
        let cancelled = false;
        getEntry(entryId)
            .then((data) => {
                if (!cancelled) setLoaded({ status: 'success', data });
            })
            .catch((error: unknown) => {
                if (!cancelled) setLoaded({ status: 'error', message: getErrorMessage(error) });
            });
        return () => {
            cancelled = true;
        };
    }, [isValidId, entryId, reloadKey]);

    const handleRetry = () => {
        setLoaded({ status: 'loading' });
        setReloadKey((key) => key + 1);
    };

    const handleRate = async (entry: Entry, rating: number) => {
        setAction({ status: 'loading' });
        try {
            const updated = await updateEntry(entry.id, { rating });
            setLoaded({ status: 'success', data: updated });
            setAction({ status: 'idle' });
        } catch (error) {
            setAction({ status: 'error', message: getErrorMessage(error) });
        }
    };

    const handleDelete = async (entry: Entry) => {
        setAction({ status: 'loading' });
        try {
            await deleteEntry(entry.id);
            navigate('/entries');
        } catch (error) {
            setAction({ status: 'error', message: getErrorMessage(error) });
        }
    };

    return (
        <section className={styles.card}>
            <Link to="/entries" className={styles.back}>
                К списку
            </Link>
            {state.status === 'loading' && <Loader text="Загружаем запись..." />}
            {state.status === 'error' && <ErrorMessage message={state.message} onRetry={handleRetry} />}
            {state.status === 'success' && (
                <div className={styles.details}>
                    <h1>{state.data.title}</h1>
                    <div className={styles.meta}>
                        <TypeBadge mediaType={state.data.media_type} />
                        <span className={styles.description}>Просмотрено: {formatDate(state.data.watched_at)}</span>
                    </div>
                    <div className={styles.field}>
                        <span className={styles.fieldLabel}>Оценка: {state.data.rating} из 10</span>
                        <RatingPicker
                            value={state.data.rating}
                            disabled={action.status === 'loading'}
                            onChange={(rating) => handleRate(state.data, rating)}
                        />
                    </div>
                    {action.status === 'error' && <ErrorMessage message={action.message} />}
                    <div className={styles.actions}>
                        <button type="button" className={styles.buttonDanger} disabled={action.status === 'loading'} onClick={() => handleDelete(state.data)}>Удалить запись</button>
                    </div>
                </div>
            )}
        </section>
    );
}