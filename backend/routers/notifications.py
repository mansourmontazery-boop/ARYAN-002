from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional

from backend.database import get_db
from backend.models import Notification, User
from backend.schemas import NotificationCreate
from backend.auth import get_current_active_user

router = APIRouter(prefix="/notifications", tags=["notifications"])

@router.get("/")
async def list_notifications(
    unread_only: bool = False,
    skip: int = 0, limit: int = 50,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    query = db.query(Notification).filter(Notification.user_id == current_user.id)
    if unread_only:
        query = query.filter(Notification.is_read == False)
    total = query.count()
    notifications = query.order_by(Notification.created_at.desc()).offset(skip).limit(limit).all()
    return {
        "total": total,
        "unread": db.query(Notification).filter(
            Notification.user_id == current_user.id,
            Notification.is_read == False
        ).count(),
        "notifications": [
            {
                "id": n.id, "title": n.title, "message": n.message,
                "type": n.type, "is_read": n.is_read, "link": n.link,
                "created_at": n.created_at.isoformat() if n.created_at else None,
            }
            for n in notifications
        ]
    }

@router.post("/")
async def create_notification(
    body: NotificationCreate, db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    notif = Notification(
        user_id=body.user_id, title=body.title,
        message=body.message, type=body.type, link=body.link,
    )
    db.add(notif)
    db.commit()
    db.refresh(notif)
    return {"id": notif.id, "title": notif.title, "message": notif.message,
            "type": notif.type, "is_read": notif.is_read,
            "created_at": notif.created_at.isoformat()}

@router.post("/broadcast")
async def broadcast_notification(
    body: dict, db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    if not current_user.is_superadmin:
        raise HTTPException(status_code=403, detail="فقط سوپرادمین می‌تواند پیام عمومی ارسال کند")
    users = db.query(User).filter(User.is_active == True).all()
    for user in users:
        notif = Notification(
            user_id=user.id,
            title=body.get("title", "اطلاعیه"),
            message=body.get("message", ""),
            type=body.get("type", "info"),
        )
        db.add(notif)
    db.commit()
    return {"message": f"اطلاعیه برای {len(users)} کاربر ارسال شد"}

@router.put("/{notif_id}/read")
async def mark_read(
    notif_id: int, db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    notif = db.query(Notification).filter(
        Notification.id == notif_id,
        Notification.user_id == current_user.id
    ).first()
    if not notif:
        raise HTTPException(status_code=404, detail="اعلان یافت نشد")
    notif.is_read = True
    db.commit()
    return {"message": "خوانده شد"}

@router.put("/read-all")
async def mark_all_read(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    db.query(Notification).filter(
        Notification.user_id == current_user.id,
        Notification.is_read == False
    ).update({"is_read": True})
    db.commit()
    return {"message": "همه اعلان‌ها خوانده شدند"}

@router.delete("/{notif_id}")
async def delete_notification(
    notif_id: int, db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    notif = db.query(Notification).filter(
        Notification.id == notif_id,
        Notification.user_id == current_user.id
    ).first()
    if not notif:
        raise HTTPException(status_code=404, detail="اعلان یافت نشد")
    db.delete(notif)
    db.commit()
    return {"message": "اعلان حذف شد"}
