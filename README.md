# Wallet Webhook Service

A lightweight Node.js webhook service for tracking cryptocurrency wallet activity. This service provides endpoints to receive, store, and retrieve wallet transaction data with support for filtering and pagination.

## Features

- 🔗 **Webhook Endpoint**: Receive wallet activity data via POST requests
- 📊 **Activity Storage**: In-memory storage with reverse chronological ordering
- 🔍 **Filtering & Search**: Filter activities by wallet address, network, and type
- 🏥 **Health Monitoring**: Built-in health check endpoint
- 📚 **API Documentation**: Interactive API docs via `/test` endpoint
- 🚀 **Production Ready**: Easy deployment to cloud platforms

## Quick Start

### Prerequisites

- Node.js 16+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd wallet-webhook-service
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The service will start on `http://localhost:3000`

### Production Start

```bash
npm start
```

## API Endpoints

### 1. POST `/webhook/wallet-activity`
Receive wallet activity data.

**Required Fields:**
- `walletAddress` - The wallet address
- `transactionHash` - Transaction hash

**Optional Fields:**
- `amount` - Transaction amount
- `token` - Token type (default: ETH)
- `from` - Sender address
- `to` - Recipient address
- `network` - Blockchain network (default: mainnet)
- `timestamp` - Activity timestamp (auto-generated if not provided)
- `type` - Activity type (default: transfer)

**Example Request:**
```bash
curl -X POST http://localhost:3000/webhook/wallet-activity \
  -H "Content-Type: application/json" \
  -d '{
    "walletAddress": "0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6",
    "transactionHash": "0x1234567890abcdef...",
    "amount": "0.1",
    "token": "ETH",
    "from": "0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6",
    "to": "0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b7",
    "network": "mainnet",
    "type": "transfer"
  }'
```

### 2. GET `/webhook/activities`
View all activities with optional filtering.

**Query Parameters:**
- `walletAddress` - Filter by wallet address
- `network` - Filter by network
- `type` - Filter by activity type
- `limit` - Limit results (default: 50)

**Example:**
```bash
curl "http://localhost:3000/webhook/activities?walletAddress=0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6&limit=10"
```

### 3. GET `/webhook/activities/:walletAddress`
View activities for a specific wallet address.

**Example:**
```bash
curl "http://localhost:3000/webhook/activities/0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6?limit=10"
```

### 4. GET `/health`
Health check endpoint.

**Example:**
```bash
curl http://localhost:3000/health
```

### 5. GET `/test`
Interactive API documentation.

**Example:**
```bash
curl http://localhost:3000/test
```

## Integration Examples

### Browser Extension Integration

```javascript
// Send wallet activity from browser extension
const sendWalletActivity = async (activityData) => {
    try {
        const response = await fetch('https://your-webhook-service.onrender.com/webhook/wallet-activity', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                walletAddress: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
                transactionHash: '0x1234567890abcdef...',
                amount: '0.1',
                token: 'ETH',
                from: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
                to: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b7',
                network: 'mainnet',
                type: 'transfer'
            })
        });
        
        const result = await response.json();
        console.log('Activity sent successfully:', result);
        return result;
    } catch (error) {
        console.error('Error sending activity:', error);
    }
};
```

### Web Application Integration

```javascript
// React/Vue/Angular component example
const WalletActivityTracker = () => {
    const trackActivity = async (transaction) => {
        const activityData = {
            walletAddress: transaction.from,
            transactionHash: transaction.hash,
            amount: transaction.value,
            token: transaction.token || 'ETH',
            from: transaction.from,
            to: transaction.to,
            network: transaction.network || 'mainnet',
            type: transaction.type || 'transfer'
        };
        
        await sendWalletActivity(activityData);
    };
    
    return (
        <button onClick={() => trackActivity(sampleTransaction)}>
            Track Transaction
        </button>
    );
};
```

## Deployment

### Render.com Deployment

1. Fork this repository to your GitHub account
2. Sign up for [Render.com](https://render.com)
3. Create a new Web Service
4. Connect your GitHub repository
5. Configure the service:
   - **Name**: `wallet-webhook-service`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Port**: `3000`

### Environment Variables

- `PORT` - Server port (default: 3000)

### Other Platforms

This service can be easily deployed to:
- **Heroku**: Add `Procfile` with `web: npm start`
- **Vercel**: Add `vercel.json` configuration
- **Railway**: Direct deployment from GitHub
- **DigitalOcean App Platform**: Container deployment

## Data Structure

Each wallet activity is stored with the following structure:

```json
{
  "id": "activity_1703123456789_abc123def",
  "walletAddress": "0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6",
  "transactionHash": "0x1234567890abcdef...",
  "amount": "0.1",
  "token": "ETH",
  "from": "0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6",
  "to": "0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b7",
  "network": "mainnet",
  "timestamp": "2023-12-21T10:30:45.123Z",
  "type": "transfer",
  "createdAt": "2023-12-21T10:30:45.123Z"
}
```

## Development

### Project Structure

```
wallet-webhook-service/
├── webhook-service.js    # Main application file
├── package.json          # Dependencies and scripts
├── README.md            # Documentation
└── .gitignore           # Git ignore file
```

### Available Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run tests (placeholder)

### Extending the Service

#### Adding Database Support

Replace in-memory storage with a database:

```javascript
// Example with MongoDB
const mongoose = require('mongoose');

const ActivitySchema = new mongoose.Schema({
    walletAddress: String,
    transactionHash: String,
    amount: String,
    token: String,
    from: String,
    to: String,
    network: String,
    timestamp: Date,
    type: String,
    createdAt: { type: Date, default: Date.now }
});

const Activity = mongoose.model('Activity', ActivitySchema);
```

#### Adding Authentication

```javascript
// Example with API key authentication
const authenticateApiKey = (req, res, next) => {
    const apiKey = req.headers['x-api-key'];
    if (!apiKey || apiKey !== process.env.API_KEY) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    next();
};

app.post('/webhook/wallet-activity', authenticateApiKey, (req, res) => {
    // ... existing code
});
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For questions or issues, please open a GitHub issue or contact the maintainers.
