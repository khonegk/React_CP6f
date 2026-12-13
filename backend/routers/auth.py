from fastapi import APIRouter, Depends, HTTPException
from models.user import LoginData, Token, UserOut
from security import USERS, create_access_token, get_current_user

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/login", response_model=Token)
def login(data: LoginData):
    user = USERS.get(data.username)
    if user is None or user["password"] != data.password:
        raise HTTPException(status_code=401, detail="Неверный логин или пароль")
    return Token(access_token=create_access_token(data.username))

@router.get("/me", response_model=UserOut)
def me(current_user: UserOut = Depends(get_current_user)):
    return current_user