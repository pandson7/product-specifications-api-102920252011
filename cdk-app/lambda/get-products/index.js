const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, ScanCommand, QueryCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.TABLE_NAME;
const CATEGORY_INDEX = process.env.CATEGORY_INDEX;
const BRAND_INDEX = process.env.BRAND_INDEX;

exports.handler = async (event) => {
    console.log('Event:', JSON.stringify(event, null, 2));
    
    try {
        const queryParams = event.queryStringParameters || {};
        const { category, brand, limit } = queryParams;
        const limitValue = limit ? parseInt(limit) : 50;
        
        let command;
        let params = {
            TableName: TABLE_NAME,
            Limit: limitValue
        };
        
        // Filter by category using GSI
        if (category && !brand) {
            params.IndexName = CATEGORY_INDEX;
            params.KeyConditionExpression = 'category = :category';
            params.ExpressionAttributeValues = {
                ':category': category
            };
            command = new QueryCommand(params);
        }
        // Filter by brand using GSI
        else if (brand && !category) {
            params.IndexName = BRAND_INDEX;
            params.KeyConditionExpression = 'brand = :brand';
            params.ExpressionAttributeValues = {
                ':brand': brand
            };
            command = new QueryCommand(params);
        }
        // Filter by both category and brand (scan with filter)
        else if (category && brand) {
            params.FilterExpression = 'category = :category AND brand = :brand';
            params.ExpressionAttributeValues = {
                ':category': category,
                ':brand': brand
            };
            command = new ScanCommand(params);
        }
        // No filters - scan all
        else {
            command = new ScanCommand(params);
        }
        
        const result = await docClient.send(command);
        
        return {
            statusCode: 200,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
                'Access-Control-Allow-Headers': 'Content-Type, X-Amz-Date, Authorization, X-Api-Key'
            },
            body: JSON.stringify({
                products: result.Items || [],
                count: result.Items ? result.Items.length : 0
            })
        };
        
    } catch (error) {
        console.error('Error:', error);
        
        return {
            statusCode: 500,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            },
            body: JSON.stringify({
                error: {
                    code: 'INTERNAL_ERROR',
                    message: 'Internal server error',
                    details: error.message
                }
            })
        };
    }
};
