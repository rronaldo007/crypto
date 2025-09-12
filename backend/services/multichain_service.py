from typing import Dict, List
from database import get_latest_gas_price
import time

class MultiChainService:
    """Simple multi-chain gas price comparison service"""
    
    def __init__(self):
        pass
    
    async def get_all_chains_status(self) -> Dict:
        """Get status of all supported chains"""
        try:
            # Get Ethereum data
            eth_gas = get_latest_gas_price()
            current_time = int(time.time())
            
            if eth_gas:
                eth_data = {
                    "name": "Ethereum",
                    "symbol": "ETH",
                    "gas_price": eth_gas[2],  # standard price
                    "status": "active",
                    "last_update": eth_gas[4]
                }
            else:
                eth_data = {
                    "name": "Ethereum",
                    "symbol": "ETH",
                    "gas_price": 0,
                    "status": "offline",
                    "last_update": current_time
                }
            
            # Mock data for other chains (would be real API calls in production)
            solana_data = {
                "name": "Solana",
                "symbol": "SOL",
                "compute_units": 200000,
                "price_per_cu": 0.000001,
                "status": "active",
                "last_update": current_time
            }
            
            bnb_data = {
                "name": "BNB Chain",
                "symbol": "BNB",
                "gas_price": 5.0,
                "status": "active",
                "last_update": current_time
            }
            
            return {
                "ethereum": eth_data,
                "solana": solana_data,
                "bnb": bnb_data,
                "timestamp": current_time
            }
            
        except Exception as e:
            print(f"Multi-chain status error: {e}")
            return {"error": "Failed to fetch chain status", "timestamp": int(time.time())}
    
    async def compare_transaction_costs(self, transaction_type: str = "simple_transfer") -> Dict:
        """Compare transaction costs across different chains"""
        try:
            current_time = int(time.time())
            
            # Get Ethereum gas price
            eth_gas = get_latest_gas_price()
            eth_price_usd = 2300  # Simplified
            
            if eth_gas:
                eth_gas_price = eth_gas[2]  # standard price
                # Different gas limits for different transaction types
                if transaction_type == "simple_transfer":
                    gas_limit = 21000
                elif transaction_type == "token_swap":
                    gas_limit = 150000
                elif transaction_type == "nft_mint":
                    gas_limit = 100000
                else:
                    gas_limit = 50000
                
                eth_cost_usd = (eth_gas_price * gas_limit / 1e9) * eth_price_usd
            else:
                eth_cost_usd = 0
            
            # Mock costs for other chains
            if transaction_type == "simple_transfer":
                sol_cost_usd = 0.0003
                bnb_cost_usd = 0.15
            elif transaction_type == "token_swap":
                sol_cost_usd = 0.002
                bnb_cost_usd = 0.80
            else:
                sol_cost_usd = 0.001
                bnb_cost_usd = 0.40
            
            comparison = {
                "transaction_type": transaction_type,
                "costs": {
                    "ethereum": {
                        "cost_usd": round(eth_cost_usd, 4),
                        "gas_price": eth_gas[2] if eth_gas else 0,
                        "estimated_time": "3-5 minutes"
                    },
                    "solana": {
                        "cost_usd": sol_cost_usd,
                        "compute_units": 200000,
                        "estimated_time": "30 seconds"
                    },
                    "bnb": {
                        "cost_usd": bnb_cost_usd,
                        "gas_price": 5.0,
                        "estimated_time": "3 seconds"
                    }
                },
                "cheapest": "solana" if sol_cost_usd < min(eth_cost_usd, bnb_cost_usd) else ("bnb" if bnb_cost_usd < eth_cost_usd else "ethereum"),
                "timestamp": current_time
            }
            
            return comparison
            
        except Exception as e:
            print(f"Cost comparison error: {e}")
            return {"error": "Failed to compare costs", "timestamp": int(time.time())}
    
    async def get_recommendations(self) -> Dict:
        """Get intelligent chain recommendations"""
        try:
            comparison = await self.compare_transaction_costs("simple_transfer")
            current_time = int(time.time())
            
            if "error" in comparison:
                return {"error": "Unable to generate recommendations", "timestamp": current_time}
            
            costs = comparison["costs"]
            cheapest = comparison["cheapest"]
            
            recommendations = []
            
            # Generate recommendations based on costs
            if cheapest == "solana":
                recommendations.append({
                    "chain": "Solana",
                    "reason": f"Extremely low cost (${costs['solana']['cost_usd']})",
                    "confidence": "high"
                })
            elif cheapest == "bnb":
                recommendations.append({
                    "chain": "BNB Chain",
                    "reason": f"Low cost (${costs['bnb']['cost_usd']}) and fast",
                    "confidence": "high"
                })
            
            # Always comment on Ethereum
            eth_cost = costs['ethereum']['cost_usd']
            if eth_cost > 10:
                recommendations.append({
                    "chain": "Ethereum",
                    "reason": f"Very expensive (${eth_cost:.2f}) - avoid if possible",
                    "confidence": "high"
                })
            elif eth_cost < 2:
                recommendations.append({
                    "chain": "Ethereum",
                    "reason": f"Reasonable cost (${eth_cost:.2f}) for Ethereum",
                    "confidence": "medium"
                })
            
            return {
                "recommendations": recommendations,
                "summary": f"Best option: {cheapest.title()} (${costs[cheapest]['cost_usd']})",
                "timestamp": current_time
            }
            
        except Exception as e:
            print(f"Recommendations error: {e}")
            return {"error": "Failed to generate recommendations", "timestamp": int(time.time())}