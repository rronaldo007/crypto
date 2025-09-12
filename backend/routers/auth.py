from fastapi import APIRouter, HTTPException, status, Depends
from datetime import timedelta
from models import UserCreate, UserLogin, UserResponse, User, Token
from auth.user_db import create_user, authenticate_user, get_current_user
from auth.auth_utils import create_access_token, verify_token, ACCESS_TOKEN_EXPIRE_MINUTES

router = APIRouter(prefix="/api/auth", tags=["authentication"])

@router.post("/register", response_model=UserResponse)
async def register_user(user: UserCreate):
    """Register a new user"""
    try:
        # Create user in database
        db_user = create_user(user)
        
        # Create access token
        access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": db_user.email}, expires_delta=access_token_expires
        )
        
        # Return user data and token
        user_data = User(
            id=db_user.id,
            email=db_user.email,
            full_name=db_user.full_name,
            is_active=db_user.is_active,
            created_at=db_user.created_at,
            subscription_tier=db_user.subscription_tier
        )
        
        return UserResponse(
            user=user_data,
            access_token=access_token,
            token_type="bearer"
        )
        
    except ValueError as e:
        if "already exists" in str(e):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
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

@router.post("/login", response_model=UserResponse)
async def login_user(user_credentials: UserLogin):
    """Login user and return access token"""
    # Authenticate user
    user = authenticate_user(user_credentials.email, user_credentials.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Account is inactive"
        )
    
    # Create access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    
    # Return user data and token
    user_data = User(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        is_active=user.is_active,
        created_at=user.created_at,
        subscription_tier=user.subscription_tier
    )
    
    return UserResponse(
        user=user_data,
        access_token=access_token,
        token_type="bearer"
    )

@router.get("/me", response_model=User)
async def get_current_user_profile(token_data: dict = Depends(verify_token)):
    """Get current user profile"""
    try:
        user = get_current_user(token_data)
        return User(
            id=user.id,
            email=user.email,
            full_name=user.full_name,
            is_active=user.is_active,
            created_at=user.created_at,
            subscription_tier=user.subscription_tier
        )
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

@router.post("/logout")
async def logout_user(token_data: dict = Depends(verify_token)):
    """Logout user (client should discard token)"""
    return {"message": "Successfully logged out"}

@router.get("/verify-token")
async def verify_user_token(token_data: dict = Depends(verify_token)):
    """Verify if token is valid"""
    return {"valid": True, "email": token_data["email"]}