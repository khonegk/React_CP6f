import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '../stores/useAuthStore';

// защищённый маршрут: если токена нет, любой переход по адресу (в том числе вручную) ведёт на /login
export function PrivateRoute() {
    const token = useAuthStore((s) => s.token);
    const location = useLocation();
    if (!token) { // from запоминает, куда хотел попасть пользователь, чтобы вернуть его после входа
        return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    }
    return <Outlet />; // показывает вложенные маршруты
}