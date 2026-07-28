from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional

from backend.database import get_db
from backend.models import Role, UserRole, User
from backend.schemas import RoleCreate, RoleUpdate
from backend.auth import get_current_active_user

router = APIRouter(prefix="/roles", tags=["roles"])

SYSTEM_PERMISSIONS = [
    "users:read", "users:create", "users:update", "users:delete",
    "roles:read", "roles:create", "roles:update", "roles:delete",
    "tenants:read", "tenants:create", "tenants:update", "tenants:delete",
    "reports:read", "reports:create",
    "notifications:read", "notifications:manage",
    "analytics:read",
    "settings:manage",
]

@router.get("/permissions")
async def get_permissions(current_user: User = Depends(get_current_active_user)):
    return {"permissions": SYSTEM_PERMISSIONS}

@router.get("/")
async def list_roles(
    tenant_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    query = db.query(Role)
    if not current_user.is_superadmin:
        query = query.filter(
            (Role.tenant_id == current_user.tenant_id) | (Role.is_system == True)
        )
    elif tenant_id is not None:
        query = query.filter(
            (Role.tenant_id == tenant_id) | (Role.is_system == True)
        )

    roles = query.all()
    result = []
    for r in roles:
        user_count = db.query(UserRole).filter(UserRole.role_id == r.id).count()
        result.append({
            "id": r.id, "name": r.name, "description": r.description,
            "permissions": r.permissions or [], "is_system": r.is_system,
            "tenant_id": r.tenant_id,
            "created_at": r.created_at.isoformat() if r.created_at else None,
            "user_count": user_count,
        })
    return result

@router.post("/")
async def create_role(
    body: RoleCreate, db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    role = Role(
        name=body.name,
        description=body.description,
        permissions=body.permissions,
        tenant_id=body.tenant_id or current_user.tenant_id,
    )
    db.add(role)
    db.commit()
    db.refresh(role)
    return {"id": role.id, "name": role.name, "description": role.description,
            "permissions": role.permissions, "is_system": role.is_system,
            "tenant_id": role.tenant_id,
            "created_at": role.created_at.isoformat() if role.created_at else None,
            "user_count": 0}

@router.put("/{role_id}")
async def update_role(
    role_id: int, body: RoleUpdate, db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    role = db.query(Role).filter(Role.id == role_id).first()
    if not role:
        raise HTTPException(status_code=404, detail="نقش یافت نشد")
    if role.is_system and not current_user.is_superadmin:
        raise HTTPException(status_code=403, detail="نقش‌های سیستمی قابل ویرایش نیستند")

    if body.name is not None: role.name = body.name
    if body.description is not None: role.description = body.description
    if body.permissions is not None: role.permissions = body.permissions

    db.commit()
    db.refresh(role)
    return {"id": role.id, "name": role.name, "description": role.description,
            "permissions": role.permissions, "is_system": role.is_system,
            "tenant_id": role.tenant_id}

@router.delete("/{role_id}")
async def delete_role(
    role_id: int, db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    role = db.query(Role).filter(Role.id == role_id).first()
    if not role:
        raise HTTPException(status_code=404, detail="نقش یافت نشد")
    if role.is_system:
        raise HTTPException(status_code=400, detail="نقش‌های سیستمی قابل حذف نیستند")
    db.query(UserRole).filter(UserRole.role_id == role_id).delete()
    db.delete(role)
    db.commit()
    return {"message": "نقش حذف شد"}
