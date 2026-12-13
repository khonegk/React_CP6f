import styles from '../styles/app.module.css';

interface RatingPickerProps {
    value: number; // выбранная оценка, 0 если ещё не выбрана
    onChange: (rating: number) => void;
    disabled?: boolean;
}
const RATINGS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]; // доступные оценки

export function RatingPicker({ value, onChange, disabled = false }: RatingPickerProps) { // выбор оценки кнопками
    return (
        <div className={styles.ratingPicker} role="group" aria-label="Оценка">
            {RATINGS.map((rating) => (
                <button
                    key={rating}
                    type="button"
                    className={rating === value ? styles.ratingButtonActive : styles.ratingButton}
                    aria-pressed={rating === value}
                    aria-label={`Оценка ${rating}`}
                    disabled={disabled}
                    onClick={() => onChange(rating)}
                >
                    {rating}
                </button>
            ))}
        </div>
    );
}