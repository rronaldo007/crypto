from fastapi import APIRouter, HTTPException, Depends
from services.multichain_service import MultiChainService
from auth.auth_utils import verify_token

router = APIRouter(prefix="/api/multichain", tags=["multichain"])

# Initialize multichain service
multichain_service = MultiChainService()

@router.get("/all")
async def get_all_chains_status(current_user: dict = Depends(verify_token)):
    """Get status of all supported chains - requires authentication"""
    try:
        status = await multichain_service.get_all_chains_status()
        return status
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch multi-chain status: {str(e)}")

@router.get("/compare")
async def compare_transaction_costs(
    transaction_type: str = "simple_transfer",
    current_user: dict = Depends(verify_token)
):
    """Compare transaction costs across chains - requires authentication"""
    try:
        comparison = await multichain_service.compare_transaction_costs(transaction_type)
        return comparison
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to compare costs: {str(e)}")

@router.get("/recommendations")
async def get_chain_recommendations(current_user: dict = Depends(verify_token)):
    """Get intelligent chain recommendations - requires authentication"""
    try:
        recommendations = await multichain_service.get_recommendations()
        return recommendations
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get recommendations: {str(e)}")

@router.get("/solana/status")
async def get_solana_status(current_user: dict = Depends(verify_token)):
    """Get Solana network status and gas prices"""
    try:
        from services.solana_service import SolanaService
        solana_service = SolanaService()
        status = await solana_service.get_network_status()
        return status
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch Solana status: {str(e)}")

@router.get("/bnb/status")
async def get_bnb_status(current_user: dict = Depends(verify_token)):
    """Get BNB Chain network status and gas prices"""
    try:
        from services.bnb_service import BNBService
        bnb_service = BNBService()
        status = await bnb_service.get_network_status()
        return status
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch BNB status: {str(e)}")