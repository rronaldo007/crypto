# backend/services/solana_service.py
import requests
import time
from typing import Optional, Dict
import statistics

class SolanaService:
    def __init__(self):
        # Use public Solana RPC endpoints
        self.rpc_endpoints = [
            "https://api.mainnet-beta.solana.com",
            "https://solana-api.projectserum.com",
            "https://rpc.ankr.com/solana"
        ]
        self.current_endpoint = 0
    
    def get_next_rpc(self):
        """Rotate through RPC endpoints for better reliability"""
        endpoint = self.rpc_endpoints[self.current_endpoint]
        self.current_endpoint = (self.current_endpoint + 1) % len(self.rpc_endpoints)
        return endpoint
    
    def fetch_solana_fees(self) -> Optional[Dict]:
        """Fetch current Solana transaction fees and compute unit prices"""
        try:
            endpoint = self.get_next_rpc()
            
            # Get recent blockhash and fee calculator
            payload = {
                "jsonrpc": "2.0",
                "id": 1,
                "method": "getRecentBlockhash",
                "params": [{"commitment": "finalized"}]
            }
            
            response = requests.post(endpoint, json=payload, timeout=10)
            data = response.json()
            
            if "result" in data and data["result"]:
                # Get fee per signature (base fee)
                fee_calculator = data["result"]["value"]["feeCalculator"]
                base_fee_lamports = fee_calculator["lamportsPerSignature"]
                
                # Convert lamports to SOL (1 SOL = 1e9 lamports)
                base_fee_sol = base_fee_lamports / 1e9
                
                # Get compute unit prices (estimation based on recent transactions)
                compute_prices = self._estimate_compute_unit_prices(endpoint)
                
                return {
                    "base_fee_lamports": base_fee_lamports,
                    "base_fee_sol": base_fee_sol,
                    "compute_unit_prices": compute_prices,
                    "timestamp": int(time.time()),
                    "network": "solana"
                }
            
            return None
            
        except Exception as e:
            print(f"Error fetching Solana fees: {e}")
            return None
    
    def _estimate_compute_unit_prices(self, endpoint: str) -> Dict:
        """Estimate compute unit prices based on recent block data"""
        try:
            # Get recent performance samples
            payload = {
                "jsonrpc": "2.0",
                "id": 1,
                "method": "getRecentPerformanceSamples",
                "params": [10]  # Last 10 samples
            }
            
            response = requests.post(endpoint, json=payload, timeout=10)
            data = response.json()
            
            if "result" in data and data["result"]:
                samples = data["result"]
                
                # Calculate average compute units per slot
                total_compute_units = sum(sample.get("numTransactions", 0) * 200000 for sample in samples)  # Estimate 200k CU per tx
                total_slots = len(samples)
                
                if total_slots > 0:
                    avg_compute_units = total_compute_units / total_slots
                    
                    # Estimate pricing tiers (these are rough estimates)
                    return {
                        "low": 0.000001,    # 1 microlamport per CU (economy)
                        "medium": 0.000005, # 5 microlamports per CU (standard)
                        "high": 0.00001,    # 10 microlamports per CU (priority)
                        "avg_compute_units_per_slot": avg_compute_units
                    }
            
            # Fallback estimates if no data
            return {
                "low": 0.000001,
                "medium": 0.000005,
                "high": 0.00001,
                "avg_compute_units_per_slot": 12000000  # Rough estimate
            }
            
        except Exception as e:
            print(f"Error estimating compute unit prices: {e}")
            return {
                "low": 0.000001,
                "medium": 0.000005,
                "high": 0.00001,
                "avg_compute_units_per_slot": 12000000
            }
    
    def calculate_transaction_cost(self, compute_units: int = 200000) -> Dict:
        """Calculate estimated transaction cost for different priority levels"""
        fee_data = self.fetch_solana_fees()
        
        if not fee_data:
            return {"error": "Unable to fetch Solana fee data"}
        
        base_fee = fee_data["base_fee_sol"]
        compute_prices = fee_data["compute_unit_prices"]
        
        # Calculate total costs (base fee + compute units * price)
        costs = {}
        for tier, price_per_cu in compute_prices.items():
            if tier != "avg_compute_units_per_slot":
                compute_cost = compute_units * price_per_cu / 1e9  # Convert to SOL
                total_cost = base_fee + compute_cost
                
                costs[tier] = {
                    "total_cost_sol": total_cost,
                    "total_cost_usd": total_cost * 100,  # Approximate SOL price
                    "base_fee_sol": base_fee,
                    "compute_cost_sol": compute_cost,
                    "compute_units": compute_units,
                    "estimated_confirmation_time": self._get_confirmation_time(tier)
                }
        
        return {
            "costs": costs,
            "network": "solana",
            "timestamp": fee_data["timestamp"]
        }
    
    def _get_confirmation_time(self, tier: str) -> str:
        """Estimate confirmation time based on priority tier"""
        times = {
            "low": "10-30 seconds",
            "medium": "5-15 seconds", 
            "high": "1-5 seconds"
        }
        return times.get(tier, "5-15 seconds")
    
    def get_network_status(self) -> Dict:
        """Get current Solana network performance metrics"""
        try:
            endpoint = self.get_next_rpc()
            
            # Get cluster info
            payload = {
                "jsonrpc": "2.0",
                "id": 1,
                "method": "getClusterNodes"
            }
            
            response = requests.post(endpoint, json=payload, timeout=10)
            data = response.json()
            
            if "result" in data:
                validators = len(data["result"])
                
                return {
                    "active_validators": validators,
                    "network_status": "healthy" if validators > 1000 else "degraded",
                    "rpc_endpoint": endpoint,
                    "timestamp": int(time.time())
                }
        
        except Exception as e:
            print(f"Error getting Solana network status: {e}")
        
        return {
            "active_validators": 0,
            "network_status": "unknown",
            "rpc_endpoint": "unknown",
            "timestamp": int(time.time())
        }