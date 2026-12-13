from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config import FRONTEND_URL
from routers.auth import router as auth_router
from routers.entries import router as entries_router

app = FastAPI(
    title="Дневник просмотров",
    description="Простое API для списка просмотренных фильмов и сериалов",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(auth_router)
app.include_router(entries_router)