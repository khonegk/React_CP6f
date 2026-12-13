import { Link } from 'react-router-dom';
import { useAuthStore } from '../stores/useAuthStore';
import styles from '../styles/app.module.css';

export function HomePage() {
    const token = useAuthStore((s) => s.token);

    return (
        <section className={styles.hero}>
            <h1>Что вы уже посмотрели</h1>
            <p className={styles.heroText}>
                Записывайте фильмы и сериалы с датой просмотра и оценкой от 1 до 10 и смотрите свою историю.
                Данные хранятся на сервере, доступ только после входа.
            </p>
            <Link to={token ? '/entries' : '/login'} className={styles.buttonPrimary}>
                {token ? 'Открыть мои просмотры' : 'Войти в аккаунт'}
            </Link>
        </section>
    );
}