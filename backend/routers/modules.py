from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from backend.auth import get_current_active_user, require_permissions
from backend.database import get_db
from backend.models import PlatformModule, User

router = APIRouter(prefix="/modules", tags=["modules"])


class ModuleStatusUpdate(BaseModel):
    is_active: bool


def serialize_module(module: PlatformModule) -> dict:
    return {
        "id": module.id,
        "key": module.key,
        "name": module.name,
        "name_en": module.name_en,
        "description": module.description,
        "route": module.route,
        "chapter": module.chapter,
        "color": module.color,
        "is_active": module.is_active,
        "sort_order": module.sort_order,
        "updated_at": module.updated_at.isoformat() if module.updated_at else None,
    }


@router.get("/")
async def list_modules(db: Session = Depends(get_db)):
    modules = db.query(PlatformModule).order_by(PlatformModule.sort_order.asc()).all()
    return [serialize_module(module) for module in modules]


@router.patch("/{module_key}")
async def update_module_status(
    module_key: str,
    body: ModuleStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_permissions("settings:manage")),
):
    module = db.query(PlatformModule).filter(PlatformModule.key == module_key).first()
    if not module:
        raise HTTPException(status_code=404, detail="ماژول یافت نشد")

    module.is_active = body.is_active
    db.commit()
    db.refresh(module)
    return serialize_module(module)