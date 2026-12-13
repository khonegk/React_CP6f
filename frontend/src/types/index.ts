export type MediaType = 'movie' | 'series';

export interface Entry {
    id: number;
    title: string;
    media_type: MediaType;
    watched_at: string;
    rating: number;
}

export interface EntryCreate {
    title: string;
    media_type: MediaType;
    watched_at: string;
    rating: number;
}

export interface EntryUpdate {
    title?: string;
    media_type?: MediaType;
    watched_at?: string;
    rating?: number;
}

export interface User {
    id: number;
    username: string;
    full_name: string;
}

export interface LoginData {
    username: string;
    password: string;
}

export interface Token {
    access_token: string;
    token_type: string;
}

export type RequestState<T> =
    | { status: 'idle' }
    | { status: 'loading' }
    | { status: 'error'; message: string }
    | { status: 'success'; data: T };

export type ActionState =
    | { status: 'idle' }
    | { status: 'loading' }
    | { status: 'error'; message: string };