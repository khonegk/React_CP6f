# КТ6. Финальный проект: Fullstack React + TypeScript + FastAPI

Трекер задач. Фронтенд: Vite + React + TypeScript, React Router, Axios, Zustand, CSS Modules.
Бэкенд: FastAPI + JWT (данные хранятся в памяти).

## Запуск

Бэкенд (терминал 1):

    cd backend
    pip install -r requirements.txt
    uvicorn main:app --reload --port 8000

Фронтенд (терминал 2):

    cd frontend
    npm install
    npm run dev

Приложение: http://localhost:5173. Документация API: http://localhost:8000/docs.
Тестовый вход: khabib / 123456
