from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
import bcrypt
from fastapi import Depends, HTTPException, status, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
import os

from backend.database import get_db
from backend.models import User

SECRET_KEY = os.getenv("SESSION_SECRET", "enterprise-platform-secret-key-2024")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours

security = HTTPBearer(auto_error=False)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))
    except Exception:
        return False

def get_password_hash(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def decode_token(token: str) -> dict:
    return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])

async def get_current_user(
    request: Request,
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
    db: Session = Depends(get_db)
) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    # Check Replit Auth headers first
    replit_user_id = request.headers.get("X-Replit-User-Id")
    replit_user_name = request.headers.get("X-Replit-User-Name")

    if replit_user_id:
        user = db.query(User).filter(User.replit_user_id == replit_user_id).first()
        if not user:
            # Auto-create user from Replit Auth
            from backend.models import Tenant
            default_tenant = db.query(Tenant).first()
            user = User(
                username=replit_user_name or f"replit_{replit_user_id}",
                email=f"{replit_user_name or replit_user_id}@replit.user",
                full_name=replit_user_name,
                replit_user_id=replit_user_id,
                tenant_id=default_tenant.id if default_tenant else None,
            )
            db.add(user)
            db.commit()
            db.refresh(user)
        user.last_login = datetime.utcnow()
        db.commit()
        return user

    # JWT Auth
    if not credentials:
        raise credentials_exception

    try:
        payload = decode_token(credentials.credentials)
        user_id: int = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    user = db.query(User).filter(User.id == int(user_id)).first()
    if user is None or not user.is_active:
        raise credentials_exception

    return user

async def get_current_active_user(current_user: User = Depends(get_current_user)) -> User:
    if not current_user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
    return current_user

def require_permissions(*permissions: str):
    async def permission_checker(current_user: User = Depends(get_current_active_user)):
        if current_user.is_superadmin:
            return current_user
        user_permissions = set()
        for user_role in current_user.roles:
            user_permissions.update(user_role.role.permissions or [])
        for perm in permissions:
            if perm not in user_permissions:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=f"Permission '{perm}' required"
                )
        return current_user
    return permission_checker
