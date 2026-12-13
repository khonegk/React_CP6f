from datetime import datetime, timedelta, timezone

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from config import ACCESS_TOKEN_EXPIRE_MINUTES, ALGORITHM, SECRET_KEY
from models.user import UserOut

USERS = {
    "khabib": {"id": 1, "full_name": "Хабиб", "password": "123456"},
    "magomed": {"id": 2, "full_name": "Магомед", "password": "123456"},
    "ali": {"id": 3, "full_name": "Али", "password": "123456"},
    "vagid": {"id": 4, "full_name": "Вагид", "password": "123456"},
    "abakar": {"id": 5, "full_name": "Абакар", "password": "123456"},
}

bearer = HTTPBearer(auto_error=False)

def create_access_token(username: str) -> str:
    expires = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    return jwt.encode({"sub": username, "exp": expires}, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user(credentials: HTTPAuthorizationCredentials | None = Depends(bearer)) -> UserOut:
    unauthorized = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Требуется авторизация",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if credentials is None:
        raise unauthorized
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
    except jwt.PyJWTError:
        raise unauthorized
    username = payload.get("sub")
    user = USERS.get(username) if isinstance(username, str) else None
    if user is None:
        raise unauthorized
    return UserOut(id=user["id"], username=username, full_name=user["full_name"])