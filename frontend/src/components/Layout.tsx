import { useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/useAuthStore';
import styles from '../styles/app.module.css';

const linkClass = ({ isActive }: { isActive: boolean }) => // подсвечивает ссылку текущей страницы
    isActive ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink;

export function Layout() { // место для текущей страницы
    const token = useAuthStore((s) => s.token);
    const user = useAuthStore((s) => s.user);
    const loadUser = useAuthStore((s) => s.loadUser);
    const logout = useAuthStore((s) => s.logout);
    const navigate = useNavigate();

    useEffect(() => { // после перезагрузки токен есть, а данных пользователя нет поэтому догружаем
        if (token && !user) {
            loadUser().catch(() => {

            });
        }
    }, [token, user, loadUser]);
    const handleLogout = () => {
        logout();
        navigate('/login');
    };
    return (
        <div className={styles.app}>
            <header className={styles.navbar}>
                <NavLink to="/" className={styles.brand}>Дневник просмотров</NavLink>
                <nav className={styles.navLinks}>
                    <NavLink to="/" end className={linkClass}>Главная</NavLink>
                    {token ? (
                        <>
                            <NavLink to="/entries" className={linkClass}>Просмотры</NavLink>
                            {user && <span className={styles.userName}>{user.full_name}</span>}
                            <button type="button" className={styles.buttonGhost} onClick={handleLogout}>Выйти</button>
                        </>
                    ) : (
                        <NavLink to="/login" className={linkClass}>Войти</NavLink>
                    )}
                </nav>
            </header>
            <main className={styles.container}>
                <Outlet />
            </main>
        </div>
    );
}