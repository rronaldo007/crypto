# Gas Tracker - Real-time Ethereum Gas Price Intelligence

A comprehensive gas price tracking and optimization platform that helps users minimize transaction costs on Ethereum and other blockchain networks.

## Features

### Real-time Gas Tracking
- Live Ethereum gas price monitoring (Safe, Standard, Fast tiers)
- 30-second data collection intervals
- Historical price data with 24-hour charts
- Network congestion analysis

### AI-Powered Predictions
- Machine learning-based gas price forecasting
- 1h, 4h, 12h, and 24h predictions with confidence levels
- Trend analysis and volatility calculations
- Market context recommendations

### Smart Transaction Recommendations
- Intelligent suggestions based on transaction type and urgency
- Cost analysis for different gas tiers
- Alternative blockchain recommendations for small transactions
- Time-sensitive trading advice

### Price Alert System
- Customizable price threshold alerts
- Support for all gas tiers (Safe, Standard, Fast)
- Email and webhook notifications
- Alert cooldown periods and usage limits

### Multi-Chain Support
- Ethereum mainnet (real-time data)
- Polygon, BSC, Arbitrum, Optimism (mock data - ready for integration)
- Cross-chain cost comparisons
- Network-specific recommendations

## Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **SQLite** - Lightweight database for data persistence
- **Uvicorn** - ASGI server
- **Etherscan API** - Real-time gas price data source

### Frontend
- **React 18** - User interface framework
- **Tailwind CSS** - Utility-first styling
- **Recharts** - Data visualization
- **Vite** - Build tool and dev server

### Infrastructure
- **Docker** - Containerized deployment
- **Docker Compose** - Multi-service orchestration
- **Nginx** - Reverse proxy and static file serving

## Quick Start

### Prerequisites
- Docker and Docker Compose
- Git

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd gas-tracker
```

2. Start the application:
```bash
chmod +x start.sh
./start.sh
```

3. Access the application:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/docs

## Development Setup

### Project Structure
```
gas-tracker/
├── backend/                 # Python FastAPI backend
│   ├── main.py             # Main application entry
│   ├── gas_service.py      # Gas price collection service
│   ├── database.py         # Database operations
│   ├── routers/            # API route handlers
│   │   ├── gas.py         # Gas price endpoints
│   │   ├── recommendations.py # Smart recommendations
│   │   └── alerts.py      # Alert management
│   └── auth/              # Authentication system
├── frontend/              # React frontend
│   ├── my-react-app/     # React application
│   ├── Dockerfile        # Frontend container config
│   └── nginx.conf        # Web server configuration
├── data/                 # Database and logs
├── docker-compose.yml    # Service orchestration
└── start.sh             # Startup script
```

### Environment Configuration

Create a `.env` file in the root directory:
```env
# Database
DATABASE_URL=sqlite:///app/data/gas_data.db
DB_PATH=/app/data/gas_data.db

# API Keys
ETHERSCAN_API_KEY=your_etherscan_api_key

# Security
SECRET_KEY=your-secret-key-here
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=720

# Environment
ENVIRONMENT=development
```

### API Endpoints

#### Gas Price Data
- `GET /api/gas` - Current gas prices
- `GET /api/gas/history` - Historical data (requires auth)
- `GET /api/gas/prediction` - AI predictions
- `GET /api/gas/stats` - Price statistics
- `GET /api/gas/multichain` - Multi-blockchain comparison

#### Recommendations
- `GET /api/recommendations` - Smart transaction advice
- `GET /api/recommendations/bulk` - Bulk scenario analysis

#### Alerts Management
- `GET /api/alerts` - List user alerts
- `POST /api/alerts` - Create new alert
- `PUT /api/alerts/{id}` - Update alert
- `DELETE /api/alerts/{id}` - Delete alert
- `GET /api/alerts/stats` - Alert statistics

#### User & System
- `POST /api/auth/login` - User authentication
- `GET /api/dashboard` - User dashboard data
- `GET /health` - System health check

## Usage Examples

### Create a Price Alert
```bash
curl -X POST http://localhost:8000/api/alerts \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "alert_type": "below",
    "threshold_gwei": 0.15,
    "gas_tier": "safe",
    "notification_method": "email"
  }'
```

### Get Transaction Recommendations
```bash
curl "http://localhost:8000/api/recommendations?tx_type=swap&urgency=medium&amount_usd=1000"
```

### Check Current Gas Prices
```bash
curl http://localhost:8000/api/gas
```

## Features in Development

### Planned Enhancements
- Real-time Telegram bot notifications
- Additional blockchain network support
- Advanced ML prediction models
- Transaction batching recommendations
- MEV protection suggestions

### API Integrations Ready
- Polygon Gas Station API
- BSC Gas Tracker
- Arbitrum RPC endpoints
- Optimism gas estimation
- Avalanche C-Chain data

## Deployment

### Production Deployment
1. Update environment variables for production
2. Configure SSL certificates for nginx
3. Set up proper database backup procedures
4. Configure monitoring and logging
5. Deploy using Docker Compose

### Scaling Considerations
- Database: Consider PostgreSQL for high-traffic scenarios
- Caching: Redis for improved API response times
- Load balancing: Multiple backend instances
- Monitoring: Application performance monitoring

## Contributing

### Development Workflow
1. Fork the repository
2. Create a feature branch
3. Make changes and test thoroughly
4. Submit a pull request

### Code Quality
- Follow PEP 8 for Python code
- Use TypeScript for complex frontend logic
- Add tests for new API endpoints
- Document API changes in OpenAPI spec

## License

This project is licensed under the MIT License.

## Support

For questions, issues, or feature requests:
- Open a GitHub issue
- Check the API documentation at `/docs`
- Review the application logs for troubleshooting

## Performance

### Current Metrics
- Gas price collection: Every 30 seconds
- API response time: < 100ms average
- Historical data: 24+ hours retained
- Prediction accuracy: ~75% within 1-hour timeframe

### Monitoring
The application includes built-in health checks and logging:
- `/health` endpoint for service monitoring
- Structured logging for debugging
- Database connection monitoring
- Background task status tracking