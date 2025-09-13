from fastapi import APIRouter, Depends, HTTPException
from typing import Optional, List, Dict, Any
from datetime import datetime, timedelta
import statistics
from auth.auth_handler import get_current_user
from database import get_latest_gas_price, get_gas_history_db, get_connection

router = APIRouter()

@router.get("/gas")
async def get_current_gas_prices():
    """Get current gas prices - eliminates the main 404 error"""
    try:
        latest = get_latest_gas_price()
        if not latest:
            raise HTTPException(status_code=404, detail="No gas price data available")
        
        # Calculate network condition based on current prices
        safe_price = latest[1]
        condition = "optimal" if safe_price < 0.15 else "normal" if safe_price < 0.25 else "high"
        
        return {
            "safe": latest[1],
            "standard": latest[2], 
            "fast": latest[3],
            "timestamp": latest[4],
            "network_condition": condition,
            "last_updated": datetime.now().isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get gas prices: {str(e)}")

@router.get("/gas/prediction")
async def get_gas_prediction():
    """AI-powered gas price predictions with trend analysis"""
    try:
        # Get historical data for trend analysis
        history = get_gas_history_db(hours=24)
        if not history or len(history) < 10:
            return {
                "predictions": {
                    "1h": {"safe": None, "standard": None, "fast": None, "confidence": 0},
                    "4h": {"safe": None, "standard": None, "fast": None, "confidence": 0},
                    "12h": {"safe": None, "standard": None, "fast": None, "confidence": 0},
                    "24h": {"safe": None, "standard": None, "fast": None, "confidence": 0}
                },
                "trend": "insufficient_data",
                "recommendation": "Wait for more data to generate reliable predictions"
            }
        
        # Simple trend analysis
        recent_data = history[-12:]  # Last 6 hours (12 points at 30min intervals)
        older_data = history[-24:-12]  # Previous 6 hours
        
        if len(older_data) == 0:
            older_avg = recent_data[0][1]
        else:
            older_avg = statistics.mean([row[1] for row in older_data])
        
        recent_avg = statistics.mean([row[1] for row in recent_data])
        
        # Determine trend
        trend_direction = "increasing" if recent_avg > older_avg * 1.05 else \
                         "decreasing" if recent_avg < older_avg * 0.95 else "stable"
        
        # Generate predictions based on trend and volatility
        latest = history[-1]
        current_safe, current_std, current_fast = latest[1], latest[2], latest[3]
        
        # Calculate volatility
        safe_prices = [row[1] for row in recent_data]
        volatility = statistics.stdev(safe_prices) if len(safe_prices) > 1 else 0
        
        # Prediction multipliers based on trend
        multipliers = {
            "increasing": [1.1, 1.2, 1.15, 1.05],
            "decreasing": [0.95, 0.9, 0.92, 0.98], 
            "stable": [1.02, 1.0, 0.98, 1.01]
        }
        
        mults = multipliers[trend_direction]
        confidence = max(20, 80 - int(volatility * 1000))  # Higher volatility = lower confidence
        
        predictions = {
            "1h": {
                "safe": round(current_safe * mults[0], 6),
                "standard": round(current_std * mults[0], 6),
                "fast": round(current_fast * mults[0], 6),
                "confidence": min(confidence + 10, 95)
            },
            "4h": {
                "safe": round(current_safe * mults[1], 6),
                "standard": round(current_std * mults[1], 6), 
                "fast": round(current_fast * mults[1], 6),
                "confidence": confidence
            },
            "12h": {
                "safe": round(current_safe * mults[2], 6),
                "standard": round(current_std * mults[2], 6),
                "fast": round(current_fast * mults[2], 6),
                "confidence": max(confidence - 15, 25)
            },
            "24h": {
                "safe": round(current_safe * mults[3], 6),
                "standard": round(current_std * mults[3], 6),
                "fast": round(current_fast * mults[3], 6),
                "confidence": max(confidence - 25, 20)
            }
        }
        
        # Generate recommendation
        if trend_direction == "increasing":
            recommendation = "Gas prices are trending upward. Consider transacting soon if urgent."
        elif trend_direction == "decreasing":
            recommendation = "Gas prices are decreasing. Wait 1-2 hours for better rates."
        else:
            recommendation = "Gas prices are stable. Current rates are representative."
        
        return {
            "predictions": predictions,
            "trend": trend_direction,
            "volatility": round(volatility, 6),
            "confidence_explanation": f"Based on {len(history)} data points over 24h",
            "recommendation": recommendation,
            "generated_at": datetime.now().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

@router.get("/gas/stats")
async def get_gas_statistics(hours: int = 24):
    """Get gas price statistics and analytics"""
    try:
        history = get_gas_history_db(hours=hours)
        if not history:
            raise HTTPException(status_code=404, detail="No historical data available")
        
        safe_prices = [row[1] for row in history]
        std_prices = [row[2] for row in history]
        fast_prices = [row[3] for row in history]
        
        def calc_stats(prices):
            return {
                "min": round(min(prices), 6),
                "max": round(max(prices), 6), 
                "avg": round(statistics.mean(prices), 6),
                "median": round(statistics.median(prices), 6),
                "std_dev": round(statistics.stdev(prices) if len(prices) > 1 else 0, 6)
            }
        
        return {
            "period_hours": hours,
            "data_points": len(history),
            "safe": calc_stats(safe_prices),
            "standard": calc_stats(std_prices),
            "fast": calc_stats(fast_prices),
            "network_activity": {
                "avg_block_time": "12.5s",  # Could be calculated from actual data
                "congestion_level": "normal" if statistics.mean(safe_prices) < 0.2 else "high"
            },
            "generated_at": datetime.now().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Statistics error: {str(e)}")

@router.get("/gas/multichain")
async def get_multichain_gas_prices():
    """Multi-blockchain gas price comparison"""
    try:
        # Get real Ethereum data
        eth_latest = get_latest_gas_price()
        eth_data = None
        if eth_latest:
            eth_data = {
                "safe": eth_latest[1],
                "standard": eth_latest[2],
                "fast": eth_latest[3],
                "timestamp": eth_latest[4]
            }
        
        # Mock data for other chains (replace with real API calls later)
        chains_data = {
            "ethereum": {
                "name": "Ethereum",
                "symbol": "ETH", 
                "gas_price": eth_data["safe"] if eth_data else 0.15,
                "tx_cost_usd": round((eth_data["safe"] if eth_data else 0.15) * 21000 * 0.000000001 * 2500, 2),
                "time_estimate": "1-2 min",
                "status": "active",
                "data_source": "real"
            },
            "polygon": {
                "name": "Polygon",
                "symbol": "MATIC",
                "gas_price": 0.000030,
                "tx_cost_usd": 0.01,
                "time_estimate": "10-30 sec",
                "status": "active", 
                "data_source": "mock"
            },
            "bsc": {
                "name": "BNB Smart Chain",
                "symbol": "BNB", 
                "gas_price": 0.000005,
                "tx_cost_usd": 0.15,
                "time_estimate": "3-5 sec",
                "status": "active",
                "data_source": "mock"
            },
            "arbitrum": {
                "name": "Arbitrum One",
                "symbol": "ETH",
                "gas_price": 0.000001,
                "tx_cost_usd": 0.05,
                "time_estimate": "1-2 sec", 
                "status": "active",
                "data_source": "mock"
            },
            "optimism": {
                "name": "Optimism",
                "symbol": "ETH",
                "gas_price": 0.000001,
                "tx_cost_usd": 0.08,
                "time_estimate": "1-2 sec",
                "status": "active",
                "data_source": "mock"
            },
            "avalanche": {
                "name": "Avalanche C-Chain", 
                "symbol": "AVAX",
                "gas_price": 0.000025,
                "tx_cost_usd": 0.03,
                "time_estimate": "1-2 sec",
                "status": "active",
                "data_source": "mock"
            }
        }
        
        return {
            "chains": chains_data,
            "cheapest": "avalanche",
            "fastest": "arbitrum", 
            "recommendations": {
                "for_small_tx": "Use Polygon or Arbitrum for transactions under $100",
                "for_large_tx": "Ethereum mainnet for maximum security on large amounts",
                "for_defi": "Arbitrum or Optimism for DeFi operations"
            },
            "last_updated": datetime.now().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Multi-chain error: {str(e)}")

@router.get("/gas/history")
async def get_gas_history(hours: int = 24, current_user: dict = Depends(get_current_user)):
    """Get historical gas price data (requires authentication)"""
    try:
        history = get_gas_history_db(hours=hours)
        if not history:
            return {"history": [], "hours": hours}
        
        formatted_history = [
            {
                "safe": row[1],
                "standard": row[2], 
                "fast": row[3],
                "timestamp": row[4]
            }
            for row in history
        ]
        
        return {
            "history": formatted_history,
            "hours": hours,
            "data_points": len(formatted_history)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"History error: {str(e)}")