from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from datetime import datetime

from backend.database import get_db
from backend.models import User, AuditLog
from backend.schemas import LoginRequest, TokenResponse
from backend.auth import verify_password, create_access_token, get_current_active_user

router = APIRouter(prefix="/auth", tags=["auth"])

def user_to_dict(user: User, db: Session) -> dict:
    roles = [ur.role.name for ur in user.roles if ur.role]
    permissions = set()
    for ur in user.roles:
        if ur.role and ur.role.permissions:
            permissions.update(ur.role.permissions)
    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "full_name": user.full_name,
        "is_active": user.is_active,
        "is_superadmin": user.is_superadmin,
        "tenant_id": user.tenant_id,
        "tenant_name": user.tenant.name if user.tenant else None,
        "avatar_url": user.avatar_url,
        "roles": roles,
        "permissions": list(permissions),
    }

@router.post("/login", response_model=TokenResponse)
async def login(request: Request, body: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(
        (User.username == body.username) | (User.email == body.username)
    ).first()

    if not user or not user.hashed_password:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="نام کاربری یا رمز عبور اشتباه است"
        )
    if not verify_password(body.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="نام کاربری یا رمز عبور اشتباه است"
        )
    if not user.is_active:
        raise HTTPException(status_code=400, detail="حساب کاربری غیرفعال است")

    user.last_login = datetime.utcnow()
    log = AuditLog(user_id=user.id, action="login", resource="auth",
                   ip_address=request.client.host if request.client else None)
    db.add(log)
    db.commit()

    token = create_access_token({"sub": str(user.id)})
    return TokenResponse(access_token=token, user=user_to_dict(user, db))

@router.get("/me")
async def get_me(current_user: User = Depends(get_current_active_user), db: Session = Depends(get_db)):
    return user_to_dict(current_user, db)

@router.post("/logout")
async def logout(request: Request, current_user: User = Depends(get_current_active_user), db: Session = Depends(get_db)):
    log = AuditLog(user_id=current_user.id, action="logout", resource="auth",
                   ip_address=request.client.host if request.client else None)
    db.add(log)
    db.commit()
    return {"message": "خروج موفق"}
