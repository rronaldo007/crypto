from datetime import timedelta
from fastapi import APIRouter, HTTPException, status, Depends
from fastapi.security import HTTPBearer
from pydantic import BaseModel, EmailStr
from typing import Optional
from .auth_handler import (
    authenticate_user, 
    create_access_token, 
    create_user, 
    get_current_user,
    ACCESS_TOKEN_EXPIRE_MINUTES
)

router = APIRouter()

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserRegister(BaseModel):
    email: EmailStr
    password: str
    full_name: Optional[str] = None

class Token(BaseModel):
    access_token: str
    token_type: str
    user: dict

@router.post("/login", response_model=Token)
async def login(user_credentials: UserLogin):
    """Authenticate user and return JWT token"""
    user = authenticate_user(user_credentials.email, user_credentials.password)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user["email"]}, 
        expires_delta=access_token_expires
    )
    
    return {
        "user": {
            "id": user["id"],
            "email": user["email"],
            "full_name": user["full_name"],
            "is_active": user["is_active"],
            "subscription_tier": user["subscription_tier"],
            "created_at": user["created_at"]
        },
        "access_token": access_token,
        "token_type": "bearer"
    }

@router.post("/register", response_model=Token)
async def register(user_data: UserRegister):
    """Register new user and return JWT token"""
    try:
        # Create the user
        new_user = create_user(
            email=user_data.email,
            password=user_data.password,
            full_name=user_data.full_name
        )
        
        # Generate access token
        access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": new_user["email"]}, 
            expires_delta=access_token_expires
        )
        
        return {
            "user": {
                "id": new_user["id"],
                "email": new_user["email"],
                "full_name": new_user["full_name"],
                "is_active": True,
                "subscription_tier": new_user["subscription_tier"],
                "created_at": "2025-01-01T00:00:00"  # Will be updated by actual creation time
            },
            "access_token": access_token,
            "token_type": "bearer"
        }
        
    except ValueError as e:
        if "already exists" in str(e):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="User with this email already exists"
            )
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create user"
        )

@router.get("/me")
async def get_current_user_info(current_user: dict = Depends(get_current_user)):
    """Get current user information"""
    return {
        "user": current_user,
        "message": "User information retrieved successfully"
    }

@router.post("/logout")
async def logout(current_user: dict = Depends(get_current_user)):
    """Logout user (token invalidation would need to be implemented)"""
    # Note: JWT tokens are stateless, so true logout requires token blacklisting
    # For now, just return success - client should discard the token
    return {
        "message": "Logged out successfully",
        "user_id": current_user["user_id"]
    }

@router.get("/verify-token")
async def verify_token_endpoint(current_user: dict = Depends(get_current_user)):
    """Verify if current token is valid"""
    return {
        "valid": True,
        "user": current_user,
        "message": "Token is valid"
    }