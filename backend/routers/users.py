from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from backend.database import get_db
from backend.models import User, UserRole, Role, Notification
from backend.schemas import UserCreate, UserUpdate, UserOut
from backend.auth import get_current_active_user, get_password_hash

router = APIRouter(prefix="/users", tags=["users"])

def serialize_user(user: User) -> dict:
    roles = [ur.role.name for ur in user.roles if ur.role]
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
        "last_login": user.last_login.isoformat() if user.last_login else None,
        "created_at": user.created_at.isoformat() if user.created_at else None,
        "roles": roles,
    }

@router.get("/")
async def list_users(
    skip: int = 0, limit: int = 50,
    search: Optional[str] = None,
    tenant_id: Optional[int] = None,
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    query = db.query(User)
    if not current_user.is_superadmin and current_user.tenant_id:
        query = query.filter(User.tenant_id == current_user.tenant_id)
    if search:
        query = query.filter(
            (User.username.ilike(f"%{search}%")) |
            (User.email.ilike(f"%{search}%")) |
            (User.full_name.ilike(f"%{search}%"))
        )
    if tenant_id is not None:
        query = query.filter(User.tenant_id == tenant_id)
    if is_active is not None:
        query = query.filter(User.is_active == is_active)

    total = query.count()
    users = query.offset(skip).limit(limit).all()
    return {"total": total, "users": [serialize_user(u) for u in users]}

@router.post("/")
async def create_user(
    body: UserCreate, db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    if db.query(User).filter(User.username == body.username).first():
        raise HTTPException(status_code=400, detail="نام کاربری قبلاً ثبت شده است")
    if db.query(User).filter(User.email == body.email).first():
        raise HTTPException(status_code=400, detail="ایمیل قبلاً ثبت شده است")

    user = User(
        username=body.username,
        email=body.email,
        full_name=body.full_name,
        hashed_password=get_password_hash(body.password),
        tenant_id=body.tenant_id or current_user.tenant_id,
    )
    db.add(user)
    db.flush()

    for role_id in body.role_ids:
        role = db.query(Role).filter(Role.id == role_id).first()
        if role:
            db.add(UserRole(user_id=user.id, role_id=role_id))

    notif = Notification(
        user_id=user.id, title="خوش آمدید",
        message=f"حساب کاربری شما با موفقیت ایجاد شد",
        type="success"
    )
    db.add(notif)
    db.commit()
    db.refresh(user)
    return serialize_user(user)

@router.get("/{user_id}")
async def get_user(
    user_id: int, db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="کاربر یافت نشد")
    return serialize_user(user)

@router.put("/{user_id}")
async def update_user(
    user_id: int, body: UserUpdate, db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="کاربر یافت نشد")

    if body.full_name is not None: user.full_name = body.full_name
    if body.email is not None: user.email = body.email
    if body.is_active is not None: user.is_active = body.is_active
    if body.tenant_id is not None: user.tenant_id = body.tenant_id

    if body.role_ids is not None:
        db.query(UserRole).filter(UserRole.user_id == user_id).delete()
        for role_id in body.role_ids:
            db.add(UserRole(user_id=user_id, role_id=role_id))

    db.commit()
    db.refresh(user)
    return serialize_user(user)

@router.delete("/{user_id}")
async def delete_user(
    user_id: int, db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    if user_id == current_user.id:
        raise HTTPException(status_code=400, detail="نمی‌توانید حساب خودتان را حذف کنید")
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="کاربر یافت نشد")
    db.delete(user)
    db.commit()
    return {"message": "کاربر حذف شد"}
