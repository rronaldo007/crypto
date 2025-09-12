from fastapi import APIRouter, HTTPException, Depends
from models import GasPrice, GasStats
from database import get_latest_gas_price, get_gas_history, get_gas_stats
from gas_service import fetch_gas_prices
from auth.auth_utils import verify_token
import time

router = APIRouter(prefix="/api/gas", tags=["gas"])

@router.get("/current", response_model=GasPrice)
async def get_current_gas(current_user: dict = Depends(verify_token)):
    """Get current gas prices - requires authentication"""
    try:
        gas_data = get_latest_gas_price()
        if gas_data:
            return GasPrice(
                safe=gas_data[1],
                standard=gas_data[2],
                fast=gas_data[3],
                timestamp=gas_data[4]
            )
        else:
            # Fallback to live fetch if no data
            prices = await fetch_gas_prices()
            return GasPrice(**prices, timestamp=int(time.time()))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch gas prices: {str(e)}")

@router.get("/history")
async def get_gas_history_endpoint(
    hours: int = 24,
    current_user: dict = Depends(verify_token)
):
    """Get historical gas prices - requires authentication"""
    try:
        history = get_gas_history(hours)
        return {"history": history, "hours": hours}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch history: {str(e)}")

@router.get("/stats", response_model=GasStats)
async def get_gas_statistics(current_user: dict = Depends(verify_token)):
    """Get gas price statistics - requires authentication"""
    try:
        stats = get_gas_stats()
        if stats:
            return GasStats(**stats)
        else:
            raise HTTPException(status_code=404, detail="No statistical data available")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch stats: {str(e)}")