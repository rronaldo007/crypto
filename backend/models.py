from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

# Gas tracking models
class GasPrice(BaseModel):
    safe: float
    standard: float
    fast: float
    timestamp: int

class GasHistoryPoint(BaseModel):
    safe: float
    standard: float
    fast: float
    timestamp: int

class GasStats(BaseModel):
    safe_min: float
    safe_max: float
    safe_avg: float
    standard_min: float
    standard_max: float
    standard_avg: float
    fast_min: float
    fast_max: float
    fast_avg: float
    data_points: int

class HealthCheck(BaseModel):
    status: str
    timestamp: int
    api_key_configured: bool
    database_accessible: bool

class GasAlert(BaseModel):
    id: str
    type: str
    severity: str
    message: str
    recommendation: str
    gas_price: float
    threshold: float
    timestamp: int

class GasAlertResponse(BaseModel):
    alerts: List[GasAlert]
    alert_count: int
    timestamp: int

# Authentication models
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(BaseModel):
    id: int
    email: str
    full_name: str
    is_active: bool
    created_at: datetime
    subscription_tier: str = "free"

class UserInDB(User):
    hashed_password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

class UserResponse(BaseModel):
    user: User
    access_token: str
    token_type: str = "bearer"