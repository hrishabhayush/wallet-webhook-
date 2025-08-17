const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory storage for wallet activities
let walletActivities = [];

// Helper function to generate unique activity ID
const generateActivityId = () => {
    return `activity_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Helper function to validate wallet activity data
const validateWalletActivity = (data) => {
    const errors = [];
    
    if (!data.walletAddress) {
        errors.push('walletAddress is required');
    }
    
    if (!data.transactionHash) {
        errors.push('transactionHash is required');
    }
    
    return errors;
};

// POST /webhook/wallet-activity - Receive wallet activity data
app.post('/webhook/wallet-activity', (req, res) => {
    try {
        console.log('Received wallet activity webhook:', req.body);
        
        const validationErrors = validateWalletActivity(req.body);
        if (validationErrors.length > 0) {
            return res.status(400).json({
                success: false,
                errors: validationErrors
            });
        }
        
        const activity = {
            id: generateActivityId(),
            walletAddress: req.body.walletAddress,
            transactionHash: req.body.transactionHash,
            amount: req.body.amount || null,
            token: req.body.token || 'ETH',
            from: req.body.from || null,
            to: req.body.to || null,
            network: req.body.network || 'mainnet',
            timestamp: req.body.timestamp || new Date().toISOString(),
            type: req.body.type || 'transfer',
            createdAt: new Date().toISOString()
        };
        
        walletActivities.unshift(activity); // Add to beginning for reverse chronological order
        
        console.log('Activity stored successfully:', activity.id);
        
        res.status(200).json({
            success: true,
            message: 'Wallet activity received and stored successfully',
            activityId: activity.id,
            activity: activity
        });
        
    } catch (error) {
        console.error('Error processing webhook:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
});

// GET /webhook/activities - View all activities with optional filtering
app.get('/webhook/activities', (req, res) => {
    try {
        const { walletAddress, network, type, limit = 50 } = req.query;
        
        let filteredActivities = [...walletActivities];
        
        // Filter by wallet address
        if (walletAddress) {
            filteredActivities = filteredActivities.filter(
                activity => activity.walletAddress.toLowerCase() === walletAddress.toLowerCase()
            );
        }
        
        // Filter by network
        if (network) {
            filteredActivities = filteredActivities.filter(
                activity => activity.network.toLowerCase() === network.toLowerCase()
            );
        }
        
        // Filter by type
        if (type) {
            filteredActivities = filteredActivities.filter(
                activity => activity.type.toLowerCase() === type.toLowerCase()
            );
        }
        
        // Apply limit
        const limitedActivities = filteredActivities.slice(0, parseInt(limit));
        
        res.json({
            success: true,
            count: limitedActivities.length,
            total: filteredActivities.length,
            activities: limitedActivities
        });
        
    } catch (error) {
        console.error('Error retrieving activities:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
});

// GET /webhook/activities/:walletAddress - View activities for specific wallet
app.get('/webhook/activities/:walletAddress', (req, res) => {
    try {
        const { walletAddress } = req.params;
        const { limit = 50 } = req.query;
        
        const walletActivities = walletActivities.filter(
            activity => activity.walletAddress.toLowerCase() === walletAddress.toLowerCase()
        );
        
        const limitedActivities = walletActivities.slice(0, parseInt(limit));
        
        res.json({
            success: true,
            walletAddress: walletAddress,
            count: limitedActivities.length,
            total: walletActivities.length,
            activities: limitedActivities
        });
        
    } catch (error) {
        console.error('Error retrieving wallet activities:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
});

// GET /health - Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        totalActivities: walletActivities.length
    });
});

// GET /test - Test endpoint with API documentation
app.get('/test', (req, res) => {
    res.json({
        message: 'Wallet Webhook Service is running!',
        version: '1.0.0',
        endpoints: {
            'POST /webhook/wallet-activity': {
                description: 'Receive wallet activity data',
                requiredFields: ['walletAddress', 'transactionHash'],
                optionalFields: ['amount', 'token', 'from', 'to', 'network', 'timestamp', 'type'],
                example: {
                    walletAddress: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
                    transactionHash: '0x1234567890abcdef...',
                    amount: '0.1',
                    token: 'ETH',
                    from: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
                    to: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b7',
                    network: 'mainnet',
                    type: 'transfer'
                }
            },
            'GET /webhook/activities': {
                description: 'View all activities with optional filtering',
                queryParams: ['walletAddress', 'network', 'type', 'limit'],
                example: '/webhook/activities?walletAddress=0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6&limit=10'
            },
            'GET /webhook/activities/:walletAddress': {
                description: 'View activities for specific wallet',
                pathParams: ['walletAddress'],
                queryParams: ['limit'],
                example: '/webhook/activities/0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6?limit=10'
            },
            'GET /health': {
                description: 'Health check endpoint'
            },
            'GET /test': {
                description: 'This endpoint - shows API documentation'
            }
        },
        integrationExample: {
            description: 'JavaScript code to send wallet activity to webhook',
            code: `
// Example: Send wallet activity from browser extension or web app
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
            `
        }
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Wallet Webhook Service running on port ${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/health`);
    console.log(`📚 API docs: http://localhost:${PORT}/test`);
    console.log(`🔗 Webhook endpoint: http://localhost:${PORT}/webhook/wallet-activity`);
});

module.exports = app;
