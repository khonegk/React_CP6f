import styles from '../styles/app.module.css';

interface ErrorMessageProps {
    message: string;
    onRetry?: () => void; // если передана, показывается кнопка повтора
}
export function ErrorMessage({ message, onRetry }: ErrorMessageProps) { // блок с текстом ошибки
    return (
        <div className={styles.errorBox} role="alert">
            <p>{message}</p>
            {onRetry && (
                <button type="button" className={styles.buttonGhost} onClick={onRetry}>
                    Повторить
                </button>
            )}
        </div>
    );
}