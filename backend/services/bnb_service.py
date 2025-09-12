# backend/services/bnb_service.py
import requests
import time
from typing import Optional, Dict

class BNBService:
    def __init__(self, api_key: str = ""):
        self.api_key = api_key
        self.base_url = "https://api.bscscan.com/api"
        
        # Backup RPC endpoints for gas price estimation
        self.rpc_endpoints = [
            "https://bsc-dataseed1.binance.org/",
            "https://bsc-dataseed2.binance.org/",
            "https://bsc-dataseed.binance.org/"
        ]
        self.current_rpc = 0
    
    def get_next_rpc(self):
        """Rotate through RPC endpoints"""
        endpoint = self.rpc_endpoints[self.current_rpc]
        self.current_rpc = (self.current_rpc + 1) % len(self.rpc_endpoints)
        return endpoint
    
    def fetch_bnb_gas_prices(self) -> Optional[Dict]:
        """Fetch current BNB Chain gas prices"""
        try:
            # Method 1: Try BscScan API if we have API key
            if self.api_key:
                gas_data = self._fetch_from_bscscan()
                if gas_data:
                    return gas_data
            
            # Method 2: Fallback to RPC endpoint
            return self._fetch_from_rpc()
            
        except Exception as e:
            print(f"Error fetching BNB gas prices: {e}")
            return None
    
    def _fetch_from_bscscan(self) -> Optional[Dict]:
        """Fetch gas prices from BscScan API"""
        try:
            url = f"{self.base_url}"
            params = {
                "module": "gastracker",
                "action": "gasoracle",
                "apikey": self.api_key
            }
            
            response = requests.get(url, params=params, timeout=10)
            data = response.json()
            
            if data.get("status") == "1" and "result" in data:
                result = data["result"]
                return {
                    "safe": float(result.get("SafeGasPrice", 3)),
                    "standard": float(result.get("ProposeGasPrice", 5)),
                    "fast": float(result.get("FastGasPrice", 8)),
                    "timestamp": int(time.time()),
                    "network": "bnb",
                    "source": "bscscan"
                }
            
            return None
            
        except Exception as e:
            print(f"BscScan API error: {e}")
            return None
    
    def _fetch_from_rpc(self) -> Optional[Dict]:
        """Fetch gas prices from RPC endpoint"""
        try:
            endpoint = self.get_next_rpc()
            
            # Get current gas price via RPC
            payload = {
                "jsonrpc": "2.0",
                "method": "eth_gasPrice",
                "params": [],
                "id": 1
            }
            
            response = requests.post(endpoint, json=payload, timeout=10)
            data = response.json()
            
            if "result" in data:
                # Convert from wei to gwei
                gas_price_wei = int(data["result"], 16)
                gas_price_gwei = gas_price_wei / 1e9
                
                # BNB Chain typically has more stable gas prices
                # Create safe/standard/fast tiers based on the base price
                return {
                    "safe": max(gas_price_gwei * 0.8, 3.0),     # 20% below network price, min 3 gwei
                    "standard": gas_price_gwei,                  # Network price
                    "fast": gas_price_gwei * 1.2,              # 20% above network price
                    "timestamp": int(time.time()),
                    "network": "bnb",
                    "source": "rpc"
                }
            
            return None
            
        except Exception as e:
            print(f"BNB RPC error: {e}")
            return None
    
    def calculate_transaction_cost(self, gas_limit: int = 21000) -> Dict:
        """Calculate BNB transaction costs for different gas levels"""
        gas_data = self.fetch_bnb_gas_prices()
        
        if not gas_data:
            return {"error": "Unable to fetch BNB gas prices"}
        
        # BNB price approximation (should be fetched from price API in production)
        bnb_price_usd = 300.0  # Rough estimate
        
        costs = {}
        for tier in ["safe", "standard", "fast"]:
            if tier in gas_data:
                gas_price_gwei = gas_data[tier]
                gas_cost_bnb = (gas_price_gwei * gas_limit) / 1e9
                gas_cost_usd = gas_cost_bnb * bnb_price_usd
                
                costs[tier] = {
                    "gas_price_gwei": gas_price_gwei,
                    "gas_cost_bnb": gas_cost_bnb,
                    "gas_cost_usd": gas_cost_usd,
                    "gas_limit": gas_limit,
                    "estimated_time": self._get_confirmation_time(tier)
                }
        
        return {
            "costs": costs,
            "network": "bnb",
            "bnb_price_usd": bnb_price_usd,
            "timestamp": gas_data["timestamp"]
        }
    
    def _get_confirmation_time(self, tier: str) -> str:
        """Estimate confirmation time for BNB Chain"""
        times = {
            "safe": "9-15 seconds",   # BNB Chain ~3 second blocks
            "standard": "6-9 seconds",
            "fast": "3-6 seconds"
        }
        return times.get(tier, "6-9 seconds")
    
    def get_network_status(self) -> Dict:
        """Get BNB Chain network status"""
        try:
            endpoint = self.get_next_rpc()
            
            # Get latest block number
            payload = {
                "jsonrpc": "2.0",
                "method": "eth_blockNumber",
                "params": [],
                "id": 1
            }
            
            response = requests.post(endpoint, json=payload, timeout=10)
            data = response.json()
            
            if "result" in data:
                block_number = int(data["result"], 16)
                
                return {
                    "latest_block": block_number,
                    "network_status": "healthy",
                    "average_block_time": "~3 seconds",
                    "rpc_endpoint": endpoint,
                    "timestamp": int(time.time())
                }
        
        except Exception as e:
            print(f"Error getting BNB network status: {e}")
        
        return {
            "latest_block": 0,
            "network_status": "unknown",
            "average_block_time": "unknown",
            "rpc_endpoint": "unknown",
            "timestamp": int(time.time())
        }
    
    def get_gas_trend_analysis(self, hours: int = 24) -> Dict:
        """Analyze BNB gas price trends (simplified since we don't store historical data yet)"""
        current_data = self.fetch_bnb_gas_prices()
        
        if not current_data:
            return {"error": "Unable to fetch current gas data"}
        
        # For now, return current state with basic analysis
        # In a full implementation, this would analyze historical data
        current_price = current_data["standard"]
        
        return {
            "current_price_gwei": current_price,
            "trend": "stable",  # Would be calculated from historical data
            "recommendation": "normal_timing" if current_price < 10 else "consider_waiting",
            "analysis": f"Current BNB gas price is {current_price:.1f} gwei",
            "network": "bnb",
            "timestamp": current_data["timestamp"]
        }