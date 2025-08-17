// Test example for Wallet Webhook Service
// Run this file to test the webhook endpoints

const fetch = require('node-fetch'); // You'll need to install this: npm install node-fetch

const BASE_URL = 'http://localhost:3000';

// Test data
const testActivities = [
    {
        walletAddress: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
        transactionHash: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
        amount: '0.1',
        token: 'ETH',
        from: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
        to: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b7',
        network: 'mainnet',
        type: 'transfer'
    },
    {
        walletAddress: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
        transactionHash: '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
        amount: '100',
        token: 'USDC',
        from: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
        to: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b8',
        network: 'mainnet',
        type: 'swap'
    },
    {
        walletAddress: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b7',
        transactionHash: '0x9876543210fedcba9876543210fedcba9876543210fedcba9876543210fedcba',
        amount: '1.5',
        token: 'ETH',
        from: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b7',
        to: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b9',
        network: 'sepolia',
        type: 'transfer'
    }
];

// Helper function to make API calls
const makeRequest = async (endpoint, options = {}) => {
    try {
        const response = await fetch(`${BASE_URL}${endpoint}`, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });
        
        const data = await response.json();
        return { status: response.status, data };
    } catch (error) {
        console.error(`Error making request to ${endpoint}:`, error.message);
        return { status: 500, data: { error: error.message } };
    }
};

// Test functions
const testHealthCheck = async () => {
    console.log('\n🏥 Testing Health Check...');
    const result = await makeRequest('/health');
    console.log('Health Check Result:', result);
};

const testApiDocs = async () => {
    console.log('\n📚 Testing API Documentation...');
    const result = await makeRequest('/test');
    console.log('API Docs Result:', result.data.message);
};

const testWebhookEndpoint = async (activity) => {
    console.log(`\n🔗 Testing Webhook Endpoint with activity:`, activity.walletAddress);
    const result = await makeRequest('/webhook/wallet-activity', {
        method: 'POST',
        body: JSON.stringify(activity)
    });
    console.log('Webhook Result:', result);
    return result;
};

const testGetActivities = async () => {
    console.log('\n📊 Testing Get All Activities...');
    const result = await makeRequest('/webhook/activities');
    console.log('Get Activities Result:', result);
};

const testGetActivitiesByWallet = async (walletAddress) => {
    console.log(`\n🔍 Testing Get Activities for Wallet: ${walletAddress}`);
    const result = await makeRequest(`/webhook/activities/${walletAddress}`);
    console.log('Get Wallet Activities Result:', result);
};

const testFilteredActivities = async () => {
    console.log('\n🔍 Testing Filtered Activities...');
    const result = await makeRequest('/webhook/activities?network=mainnet&limit=5');
    console.log('Filtered Activities Result:', result);
};

// Main test function
const runTests = async () => {
    console.log('🚀 Starting Wallet Webhook Service Tests...\n');
    
    // Test health check
    await testHealthCheck();
    
    // Test API docs
    await testApiDocs();
    
    // Test webhook endpoint with multiple activities
    for (const activity of testActivities) {
        await testWebhookEndpoint(activity);
    }
    
    // Test getting all activities
    await testGetActivities();
    
    // Test getting activities for specific wallet
    await testGetActivitiesByWallet('0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6');
    
    // Test filtered activities
    await testFilteredActivities();
    
    console.log('\n✅ All tests completed!');
};

// Run tests if this file is executed directly
if (require.main === module) {
    runTests().catch(console.error);
}

module.exports = {
    testHealthCheck,
    testApiDocs,
    testWebhookEndpoint,
    testGetActivities,
    testGetActivitiesByWallet,
    testFilteredActivities,
    runTests
};
