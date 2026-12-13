import { create } from 'zustand';
import { clearToken, getMe, getStoredToken, loginRequest, saveToken } from '../api';
import type { LoginData, User } from '../types';

interface AuthStore {
    token: string | null; // JWT-токен, null если пользователь не вошёл
    user: User | null; // данные текущего пользователя
    login: (data: LoginData) => Promise<void>; // вход
    loadUser: () => Promise<void>; // догрузка пользователя по токену
    logout: () => void; // выход
}

export const useAuthStore = create<AuthStore>((set) => ({ // создаёт хранилище авторизации
    token: getStoredToken(), // токен берём из localStorage, поэтому вход сохраняется после перезагрузки
    user: null,

    login: async (data) => { // отправляет логин и пароль, сохраняет токен
        const { access_token } = await loginRequest(data);
        saveToken(access_token);
        set({ token: access_token });
        const user = await getMe();
        set({ user });
    },

    loadUser: async () => { // нужна после перезагрузки: токен есть, а пользователя ещё нет
        const user = await getMe();
        set({ user });
    },

    logout: () => { // выход: удаляем токен из localStorage и очищаем состояние
        clearToken();
        set({ token: null, user: null });
    },
}));