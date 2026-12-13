import axios from 'axios';
import type { AxiosError } from 'axios';
import type { Entry, EntryCreate, EntryUpdate, LoginData, Token, User } from '../types';

const TOKEN_KEY = 'token'; // ключ под которым токен лежит в localStorage

// работа с токеном вынесена сюда, чтобы api не зависел от хранилищ (подругому получился бы циклический импорт)
export const getStoredToken = (): string | null => localStorage.getItem(TOKEN_KEY); // читает токен
export const saveToken = (token: string): void => localStorage.setItem(TOKEN_KEY, token); // сохраняет токен
export const clearToken = (): void => localStorage.removeItem(TOKEN_KEY); // удаляет токен
export const apiClient = axios.create({
    baseURL: 'http://localhost:8000',
    timeout: 5000,
});
// перед каждым запросом добавляет токен в заголовок Authorization
apiClient.interceptors.request.use((config) => {
    const token = getStoredToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});
// если сервер ответил 401, токен недействителен, поэтому его удаляем и отправляем на вход
// сам запрос входа пропускаем: для него 401 означает "неверный логин или пароль"
apiClient.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
        const isLoginRequest = error.config?.url === '/auth/login';
        if (error.response?.status === 401 && !isLoginRequest) {
            clearToken();
            window.location.href = '/login';
        }
        return Promise.reject(error);
    },
);
// превращает любую ошибку запроса в понятный текст для пользователя
export function getErrorMessage(error: unknown): string {
    if (!axios.isAxiosError(error)) {
        return 'Неизвестная ошибка';
    }
    if (!error.response) { // ответа нет: сервер выключен или недоступен
        return 'Не удалось подключиться к серверу. Проверьте, что бэкенд запущен.';
    }
    const detail = (error.response.data as { detail?: unknown } | undefined)?.detail;
    if (typeof detail === 'string') { // обычная ошибка FastAPI
        return detail;
    }
    if (Array.isArray(detail)) { // ошибка валидации Pydantic
        const messages = detail
            .map((item) => String((item as { msg?: unknown }).msg ?? '').replace('Value error, ', ''))
            .filter(Boolean);
        if (messages.length > 0) {
            return messages.join('. ');
        }
    }
    return `Ошибка сервера (${error.response.status})`;
}

// авторизация
export const loginRequest = async (data: LoginData): Promise<Token> => {
    const response = await apiClient.post<Token>('/auth/login', data);
    return response.data;
};
export const getMe = async (): Promise<User> => {
    const response = await apiClient.get<User>('/auth/me');
    return response.data;
};
export const getEntries = async (): Promise<Entry[]> => {
    const response = await apiClient.get<Entry[]>('/entries/');
    return response.data;
};
export const getEntry = async (id: number): Promise<Entry> => {
    const response = await apiClient.get<Entry>(`/entries/${id}`);
    return response.data;
};
export const createEntry = async (data: EntryCreate): Promise<Entry> => {
    const response = await apiClient.post<Entry>('/entries/', data);
    return response.data;
};
export const updateEntry = async (id: number, data: EntryUpdate): Promise<Entry> => {
    const response = await apiClient.patch<Entry>(`/entries/${id}`, data);
    return response.data;
};
export const deleteEntry = async (id: number): Promise<void> => {
    await apiClient.delete(`/entries/${id}`);
};