import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    ETHERSCAN_API_KEY = os.getenv("ETHERSCAN_API_KEY", "")
    DATABASE_PATH = "../data/gas_data.db"
    COLLECTION_INTERVAL_SECONDS = 30
    API_HOST = "0.0.0.0"
    API_PORT = 8000
    CORS_ORIGINS = [
        "http://localhost:3000",
        "http://localhost:5173",
    ]
    MAX_HISTORY_HOURS = 168
    
    @classmethod
    def validate(cls):
        if not cls.ETHERSCAN_API_KEY:
            print("WARNING: ETHERSCAN_API_KEY not set")
            return False
        return True