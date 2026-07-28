from pydantic import BaseModel, EmailStr
from typing import Optional, List, Any
from datetime import datetime

# Auth
class LoginRequest(BaseModel):
    username: str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict

# Tenant
class TenantCreate(BaseModel):
    name: str
    slug: str
    domain: Optional[str] = None
    plan: str = "starter"
    max_users: int = 10

class TenantUpdate(BaseModel):
    name: Optional[str] = None
    domain: Optional[str] = None
    plan: Optional[str] = None
    is_active: Optional[bool] = None
    max_users: Optional[int] = None
    settings: Optional[dict] = None

class TenantOut(BaseModel):
    id: int
    name: str
    slug: str
    domain: Optional[str]
    plan: str
    is_active: bool
    max_users: int
    created_at: datetime
    user_count: Optional[int] = 0

    class Config:
        from_attributes = True

# Role
class RoleCreate(BaseModel):
    name: str
    description: Optional[str] = None
    permissions: List[str] = []
    tenant_id: Optional[int] = None

class RoleUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    permissions: Optional[List[str]] = None

class RoleOut(BaseModel):
    id: int
    name: str
    description: Optional[str]
    permissions: List[str]
    is_system: bool
    tenant_id: Optional[int]
    created_at: datetime

    class Config:
        from_attributes = True

# User
class UserCreate(BaseModel):
    username: str
    email: str
    full_name: Optional[str] = None
    password: str
    tenant_id: Optional[int] = None
    role_ids: List[int] = []

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[str] = None
    is_active: Optional[bool] = None
    tenant_id: Optional[int] = None
    role_ids: Optional[List[int]] = None

class UserOut(BaseModel):
    id: int
    username: str
    email: str
    full_name: Optional[str]
    is_active: bool
    is_superadmin: bool
    tenant_id: Optional[int]
    tenant_name: Optional[str] = None
    avatar_url: Optional[str]
    last_login: Optional[datetime]
    created_at: datetime
    roles: List[str] = []

    class Config:
        from_attributes = True

# Notification
class NotificationCreate(BaseModel):
    user_id: int
    title: str
    message: str
    type: str = "info"
    link: Optional[str] = None

class NotificationOut(BaseModel):
    id: int
    title: str
    message: str
    type: str
    is_read: bool
    link: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True

# Report
class ReportCreate(BaseModel):
    title: str
    description: Optional[str] = None
    type: str
    tenant_id: Optional[int] = None

class ReportOut(BaseModel):
    id: int
    title: str
    description: Optional[str]
    type: str
    status: str
    data: dict
    created_at: datetime

    class Config:
        from_attributes = True
