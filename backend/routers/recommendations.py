from fastapi import APIRouter, Depends, HTTPException, Query
from typing import Optional, List, Dict, Any
from datetime import datetime, timedelta
from enum import Enum
import statistics
from auth.auth_handler import get_current_user
from database import get_latest_gas_price, get_gas_history_db

router = APIRouter()

class TransactionType(str, Enum):
    TRANSFER = "transfer"
    SWAP = "swap"
    NFT = "nft"
    DEFI = "defi"
    CONTRACT = "contract"

class Urgency(str, Enum):
    LOW = "low"
    MEDIUM = "medium"  
    HIGH = "high"

@router.get("/recommendations")
async def get_transaction_recommendations(
    tx_type: Optional[TransactionType] = Query(None, description="Type of transaction"),
    urgency: Optional[Urgency] = Query(Urgency.MEDIUM, description="Transaction urgency"),
    amount_usd: Optional[float] = Query(None, description="Transaction amount in USD")
):
    """Generate smart transaction recommendations based on current gas prices and market conditions"""
    try:
        # Get current gas data
        latest = get_latest_gas_price()
        if not latest:
            raise HTTPException(status_code=404, detail="No gas price data available")
        
        current_safe, current_std, current_fast = latest[1], latest[2], latest[3]
        
        # Get historical context
        history = get_gas_history_db(hours=6)
        
        # Calculate average gas prices over last 6 hours for comparison
        if len(history) > 0:
            recent_avg = statistics.mean([row[1] for row in history])
            price_trend = "increasing" if current_safe > recent_avg * 1.1 else \
                         "decreasing" if current_safe < recent_avg * 0.9 else "stable"
        else:
            recent_avg = current_safe
            price_trend = "stable"
        
        # Define gas limits for different transaction types
        gas_limits = {
            TransactionType.TRANSFER: 21000,
            TransactionType.SWAP: 150000,
            TransactionType.NFT: 100000,
            TransactionType.DEFI: 200000,
            TransactionType.CONTRACT: 500000
        }
        
        gas_limit = gas_limits.get(tx_type, 100000)
        eth_price = 2500  # Mock ETH price - could be fetched from price API
        
        # Calculate costs for each tier
        def calculate_cost(gas_price_gwei, gas_limit, eth_price):
            gas_price_eth = gas_price_gwei * 0.000000001
            cost_eth = gas_price_eth * gas_limit
            cost_usd = cost_eth * eth_price
            return {
                "eth": round(cost_eth, 6),
                "usd": round(cost_usd, 2),
                "gwei": gas_price_gwei
            }
        
        costs = {
            "safe": calculate_cost(current_safe, gas_limit, eth_price),
            "standard": calculate_cost(current_std, gas_limit, eth_price),
            "fast": calculate_cost(current_fast, gas_limit, eth_price)
        }
        
        # Time estimates (mock - could be enhanced with real block time data)
        time_estimates = {
            "safe": "3-5 minutes",
            "standard": "1-2 minutes", 
            "fast": "30-60 seconds"
        }
        
        # Generate recommendations based on multiple factors
        recommendations = []
        
        # Base recommendation based on current prices
        if current_safe < 0.1:
            base_rec = {
                "tier": "safe",
                "priority": "high",
                "reasoning": "Gas prices are extremely low - excellent time for any transaction",
                "action": "Execute immediately with safe gas price",
                "savings_potential": "High - current prices are 50%+ below average"
            }
        elif current_safe < 0.15:
            base_rec = {
                "tier": "safe", 
                "priority": "medium",
                "reasoning": "Gas prices are favorable for transactions",
                "action": "Good time to transact with safe gas price",
                "savings_potential": "Medium - current prices are below average"
            }
        elif current_safe < 0.25:
            base_rec = {
                "tier": "standard",
                "priority": "medium", 
                "reasoning": "Gas prices are moderate",
                "action": "Standard gas price recommended for normal urgency",
                "savings_potential": "Low - prices near average"
            }
        else:
            base_rec = {
                "tier": "safe" if urgency == Urgency.LOW else "standard",
                "priority": "low",
                "reasoning": "Gas prices are elevated - consider waiting if not urgent",
                "action": "Wait for lower prices or use minimum safe gas",
                "savings_potential": "High potential if you wait"
            }
        
        recommendations.append(base_rec)
        
        # Urgency-based recommendations
        if urgency == Urgency.HIGH:
            recommendations.append({
                "tier": "fast",
                "priority": "high", 
                "reasoning": "High urgency requires fast confirmation",
                "action": "Use fast gas price to ensure quick execution",
                "savings_potential": "N/A - prioritizing speed over cost"
            })
        elif urgency == Urgency.LOW and price_trend == "decreasing":
            recommendations.append({
                "tier": "wait",
                "priority": "high",
                "reasoning": "Prices are falling and you have low urgency",
                "action": "Wait 30-60 minutes for better gas prices", 
                "savings_potential": "Very high - could save 20-30% by waiting"
            })
        
        # Amount-based recommendations
        if amount_usd and amount_usd > 10000:
            recommendations.append({
                "tier": "standard",
                "priority": "high",
                "reasoning": "Large transaction amount warrants reliable confirmation",
                "action": "Use standard gas for good balance of speed and cost",
                "savings_potential": "Medium - balance security with reasonable cost"
            })
        elif amount_usd and amount_usd < 100:
            gas_cost_percentage = (costs["safe"]["usd"] / amount_usd) * 100
            if gas_cost_percentage > 10:
                recommendations.append({
                    "tier": "alternative_chain",
                    "priority": "high", 
                    "reasoning": f"Gas cost is {gas_cost_percentage:.1f}% of transaction amount",
                    "action": "Consider using Polygon or Arbitrum for small transactions",
                    "savings_potential": "Very high - could save 90%+ on fees"
                })
        
        # Market condition recommendations
        if price_trend == "increasing":
            recommendations.append({
                "tier": "immediate",
                "priority": "medium",
                "reasoning": "Gas prices are trending upward",
                "action": "Complete transaction soon before prices rise further",
                "savings_potential": "Medium - avoid higher future costs"
            })
        elif price_trend == "decreasing":
            recommendations.append({
                "tier": "wait", 
                "priority": "medium",
                "reasoning": "Gas prices are trending downward",
                "action": "Consider waiting 15-30 minutes for better prices",
                "savings_potential": "High - prices likely to decrease further"
            })
        
        # Generate specific transaction type advice
        tx_specific_advice = {
            TransactionType.TRANSFER: "Simple transfers are flexible timing-wise unless urgent",
            TransactionType.SWAP: "DEX swaps can be time-sensitive due to price slippage",
            TransactionType.NFT: "NFT transactions often compete with others - consider standard gas",
            TransactionType.DEFI: "DeFi interactions may be time-sensitive for yield opportunities", 
            TransactionType.CONTRACT: "Contract deployments are one-time - safe gas is usually fine"
        }
        
        return {
            "transaction_analysis": {
                "type": tx_type,
                "urgency": urgency,
                "amount_usd": amount_usd,
                "gas_limit": gas_limit
            },
            "current_prices": {
                "safe": current_safe,
                "standard": current_std,
                "fast": current_fast,
                "trend": price_trend
            },
            "cost_analysis": costs,
            "time_estimates": time_estimates,
            "recommendations": recommendations,
            "specific_advice": tx_specific_advice.get(tx_type, "General transaction guidelines apply"),
            "market_context": {
                "current_vs_6h_avg": f"{((current_safe / recent_avg - 1) * 100):+.1f}%" if recent_avg > 0 else "N/A",
                "network_congestion": "low" if current_safe < 0.15 else "medium" if current_safe < 0.25 else "high",
                "best_time_estimate": "Now" if current_safe < 0.15 else "Wait 30-60 min" if price_trend == "decreasing" else "Within next hour"
            },
            "generated_at": datetime.now().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Recommendations error: {str(e)}")

@router.get("/recommendations/bulk")
async def get_bulk_recommendations(current_user: dict = Depends(get_current_user)):
    """Get recommendations for multiple common transaction scenarios"""
    try:
        scenarios = [
            {"type": TransactionType.TRANSFER, "urgency": Urgency.LOW, "amount": 500},
            {"type": TransactionType.SWAP, "urgency": Urgency.MEDIUM, "amount": 2000},
            {"type": TransactionType.NFT, "urgency": Urgency.HIGH, "amount": 1000},
            {"type": TransactionType.DEFI, "urgency": Urgency.MEDIUM, "amount": 5000},
        ]
        
        bulk_recommendations = []
        
        for scenario in scenarios:
            # Get recommendations for this scenario (simplified version)
            latest = get_latest_gas_price()
            if latest:
                current_safe = latest[1]
                
                if current_safe < 0.15:
                    recommendation = "Execute now - favorable gas prices"
                    tier = "safe"
                elif current_safe < 0.25:
                    recommendation = "Standard gas recommended"
                    tier = "standard"
                else:
                    recommendation = "Consider waiting or use alternative chain"
                    tier = "wait"
                
                bulk_recommendations.append({
                    "scenario": f"{scenario['type'].value} - ${scenario['amount']} - {scenario['urgency'].value} urgency",
                    "recommended_tier": tier,
                    "recommendation": recommendation,
                    "estimated_cost": f"${round(current_safe * 21000 * 0.000000001 * 2500, 2)}"
                })
        
        return {
            "bulk_recommendations": bulk_recommendations,
            "generated_at": datetime.now().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Bulk recommendations error: {str(e)}")