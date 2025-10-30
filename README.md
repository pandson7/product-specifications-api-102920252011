# Product Specifications API

A serverless REST API built on AWS for managing and retrieving product specifications with flexible JSON schemas.

## Architecture

- **API Gateway**: REST API endpoints with CORS support
- **Lambda Functions**: Node.js 22.x runtime for business logic
- **DynamoDB**: NoSQL database with flexible schema support
- **CDK**: Infrastructure as Code for deployment

## API Endpoints

### Base URL
```
https://ycgegn2bo8.execute-api.us-east-1.amazonaws.com/prod
```

### GET /products
Retrieve all products with optional filtering.

**Query Parameters:**
- `category` (optional) - Filter by product category
- `brand` (optional) - Filter by product brand  
- `limit` (optional) - Maximum number of results (default: 50)

**Example Requests:**
```bash
# Get all products
curl "https://ycgegn2bo8.execute-api.us-east-1.amazonaws.com/prod/products"

# Filter by category
curl "https://ycgegn2bo8.execute-api.us-east-1.amazonaws.com/prod/products?category=Electronics"

# Filter by brand
curl "https://ycgegn2bo8.execute-api.us-east-1.amazonaws.com/prod/products?brand=Apple"

# Filter by both category and brand
curl "https://ycgegn2bo8.execute-api.us-east-1.amazonaws.com/prod/products?category=Electronics&brand=Apple"

# Limit results
curl "https://ycgegn2bo8.execute-api.us-east-1.amazonaws.com/prod/products?limit=5"
```

**Response Format:**
```json
{
  "products": [
    {
      "productId": "string",
      "name": "string",
      "category": "string", 
      "brand": "string",
      "specifications": {
        // Flexible JSON object with product-specific attributes
      },
      "createdAt": "ISO 8601 timestamp",
      "updatedAt": "ISO 8601 timestamp"
    }
  ],
  "count": "number"
}
```

### GET /products/{id}
Retrieve a specific product by ID.

**Path Parameters:**
- `id` - Product ID (UUID)

**Example Request:**
```bash
curl "https://ycgegn2bo8.execute-api.us-east-1.amazonaws.com/prod/products/5a8b4e93-49aa-4b77-b30a-4c79044a5e41"
```

**Response Format:**
```json
{
  "productId": "string",
  "name": "string", 
  "category": "string",
  "brand": "string",
  "specifications": {
    // Flexible JSON object
  },
  "createdAt": "ISO 8601 timestamp",
  "updatedAt": "ISO 8601 timestamp"
}
```

## Sample Data

The API includes 10 sample products across different categories:

### Electronics (3 products)
- iPhone 15 Pro (Apple)
- MacBook Pro 14-inch (Apple)  
- Galaxy S24 Ultra (Samsung)

### Clothing (2 products)
- Classic Cotton T-Shirt (Uniqlo)
- Air Jordan 1 Retro High (Nike)

### Home & Garden (3 products)
- Ergonomic Office Chair (Herman Miller)
- KitchenAid Stand Mixer (KitchenAid)
- Cordless Drill Set (DeWalt)

### Books (2 products)
- The Great Gatsby (Scribner)
- Introduction to Algorithms (MIT Press)

## Flexible Schema Examples

Each product category has different specification attributes:

**Electronics:**
```json
{
  "specifications": {
    "color": "Space Black",
    "storage": "256GB", 
    "display": "6.1-inch Super Retina XDR",
    "processor": "A17 Pro chip",
    "dimensions": {
      "length": 146.6,
      "width": 70.6,
      "height": 8.25
    }
  }
}
```

**Books:**
```json
{
  "specifications": {
    "author": "F. Scott Fitzgerald",
    "isbn": "978-0-7432-7356-5",
    "pages": 180,
    "genre": "Classic Literature",
    "publishedYear": 1925
  }
}
```

**Clothing:**
```json
{
  "specifications": {
    "material": "Leather and synthetic",
    "sizes": ["7", "7.5", "8", "8.5", "9"],
    "colorway": "Bred Toe",
    "technology": "Air-Sole unit"
  }
}
```

## Error Handling

### HTTP Status Codes
- `200 OK` - Successful request
- `400 Bad Request` - Invalid parameters
- `404 Not Found` - Product not found
- `500 Internal Server Error` - Server error

### Error Response Format
```json
{
  "error": {
    "code": "string",
    "message": "string", 
    "details": "string"
  }
}
```

## AWS Resources

### DynamoDB Table
- **Name**: `ProductSpecifications102920252011`
- **Primary Key**: `productId` (String)
- **Global Secondary Indexes**:
  - `CategoryIndex102920252011` - For category filtering
  - `BrandIndex102920252011` - For brand filtering
- **Billing**: Provisioned with auto-scaling (1-10 capacity units)

### Lambda Functions
- **GetProductsFunction102920252011** - Handles product listing and filtering
- **GetProductByIdFunction102920252011** - Handles individual product retrieval
- **Runtime**: Node.js 22.x
- **Memory**: 256 MB
- **Timeout**: 30 seconds

### API Gateway
- **Name**: `Product Specifications API 102920252011`
- **Type**: REST API
- **CORS**: Enabled for all origins
- **Stage**: prod

## Deployment

The infrastructure is deployed using AWS CDK:

```bash
cd cdk-app
npm install
npm run build
npx cdk deploy --require-approval never
```

## Testing

Run the comprehensive test suite:

```bash
cd cdk-app
node test-api.js
```

The test suite validates:
- ✅ Get all products
- ✅ Get product by ID
- ✅ Error handling for non-existent products
- ✅ Category filtering
- ✅ Brand filtering  
- ✅ Combined category and brand filtering
- ✅ Limit parameter
- ✅ Flexible schema validation

## Performance

- **Response Time**: < 2 seconds under normal load
- **Concurrent Requests**: Handled automatically by Lambda scaling
- **Database**: DynamoDB with auto-scaling for consistent performance

## Security

- **IAM Roles**: Minimal permissions for Lambda functions
- **API Gateway**: Request throttling and rate limiting
- **CORS**: Configured for cross-origin requests
- **No Authentication**: Public API as per requirements

## Monitoring

- **CloudWatch Logs**: Lambda function execution logs
- **CloudWatch Metrics**: API Gateway and Lambda performance metrics
- **X-Ray**: Request tracing (can be enabled)

## Project Structure

```
product-specifications-api-102920252011/
├── cdk-app/                          # CDK application
│   ├── lib/
│   │   └── cdk-app-stack.ts         # CDK stack definition
│   ├── lambda/
│   │   ├── get-products/            # Get all products Lambda
│   │   ├── get-product-by-id/       # Get product by ID Lambda
│   │   └── populate-data/           # Data population Lambda
│   ├── populate-sample-data.js      # Sample data population script
│   ├── test-api.js                  # API test suite
│   └── package.json                 # Dependencies
├── specs/                           # Requirements and design docs
├── tasks/                           # Development tasks
└── README.md                        # This file
```

## Next Steps

For production deployment, consider:
- Adding authentication (API Keys, Cognito, etc.)
- Implementing caching with CloudFront
- Adding monitoring dashboards
- Setting up CI/CD pipeline
- Adding data validation and sanitization
- Implementing pagination for large datasets
