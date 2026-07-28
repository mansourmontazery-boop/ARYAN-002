from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional

from backend.database import get_db
from backend.models import Tenant, User
from backend.schemas import TenantCreate, TenantUpdate
from backend.auth import get_current_active_user

router = APIRouter(prefix="/tenants", tags=["tenants"])

def serialize_tenant(t: Tenant, db: Session) -> dict:
    user_count = db.query(User).filter(User.tenant_id == t.id).count()
    return {
        "id": t.id, "name": t.name, "slug": t.slug, "domain": t.domain,
        "plan": t.plan, "is_active": t.is_active, "max_users": t.max_users,
        "created_at": t.created_at.isoformat() if t.created_at else None,
        "settings": t.settings or {}, "user_count": user_count,
    }

@router.get("/")
async def list_tenants(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    if not current_user.is_superadmin:
        if not current_user.tenant_id:
            return []
        t = db.query(Tenant).filter(Tenant.id == current_user.tenant_id).first()
        return [serialize_tenant(t, db)] if t else []

    tenants = db.query(Tenant).all()
    return [serialize_tenant(t, db) for t in tenants]

@router.post("/")
async def create_tenant(
    body: TenantCreate, db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    if not current_user.is_superadmin:
        raise HTTPException(status_code=403, detail="فقط سوپرادمین می‌تواند مستاجر ایجاد کند")
    if db.query(Tenant).filter(Tenant.slug == body.slug).first():
        raise HTTPException(status_code=400, detail="این slug قبلاً استفاده شده است")

    tenant = Tenant(
        name=body.name, slug=body.slug, domain=body.domain,
        plan=body.plan, max_users=body.max_users,
    )
    db.add(tenant)
    db.commit()
    db.refresh(tenant)
    return serialize_tenant(tenant, db)

@router.get("/{tenant_id}")
async def get_tenant(
    tenant_id: int, db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    tenant = db.query(Tenant).filter(Tenant.id == tenant_id).first()
    if not tenant:
        raise HTTPException(status_code=404, detail="مستاجر یافت نشد")
    return serialize_tenant(tenant, db)

@router.put("/{tenant_id}")
async def update_tenant(
    tenant_id: int, body: TenantUpdate, db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    tenant = db.query(Tenant).filter(Tenant.id == tenant_id).first()
    if not tenant:
        raise HTTPException(status_code=404, detail="مستاجر یافت نشد")

    if body.name is not None: tenant.name = body.name
    if body.domain is not None: tenant.domain = body.domain
    if body.plan is not None: tenant.plan = body.plan
    if body.is_active is not None: tenant.is_active = body.is_active
    if body.max_users is not None: tenant.max_users = body.max_users
    if body.settings is not None: tenant.settings = body.settings

    db.commit()
    db.refresh(tenant)
    return serialize_tenant(tenant, db)

@router.delete("/{tenant_id}")
async def delete_tenant(
    tenant_id: int, db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    if not current_user.is_superadmin:
        raise HTTPException(status_code=403, detail="فقط سوپرادمین می‌تواند مستاجر حذف کند")
    tenant = db.query(Tenant).filter(Tenant.id == tenant_id).first()
    if not tenant:
        raise HTTPException(status_code=404, detail="مستاجر یافت نشد")
    db.delete(tenant)
    db.commit()
    return {"message": "مستاجر حذف شد"}
