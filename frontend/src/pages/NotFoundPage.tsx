import { Link } from 'react-router-dom';
import styles from '../styles/app.module.css';

export function NotFoundPage() {
    return (
        <section className={styles.card}>
            <h1>404</h1>
            <p className={styles.description}>Такой страницы нет. Возможно, в адресе опечатка.</p>
            <Link to="/" className={styles.buttonPrimary}>
                На главную
            </Link>
        </section>
    );
}