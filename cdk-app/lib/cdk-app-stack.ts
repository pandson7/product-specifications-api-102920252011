import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';
import * as path from 'path';

export class ProductSpecificationsApiStack102920252011 extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const suffix = '102920252011';

    // DynamoDB Table
    const productsTable = new dynamodb.Table(this, `ProductsTable${suffix}`, {
      tableName: `ProductSpecifications${suffix}`,
      partitionKey: { name: 'productId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // Enable auto scaling
    productsTable.autoScaleReadCapacity({
      minCapacity: 1,
      maxCapacity: 10,
    });

    productsTable.autoScaleWriteCapacity({
      minCapacity: 1,
      maxCapacity: 10,
    });

    // GSI for category filtering
    productsTable.addGlobalSecondaryIndex({
      indexName: `CategoryIndex${suffix}`,
      partitionKey: { name: 'category', type: dynamodb.AttributeType.STRING },
      readCapacity: 5,
      writeCapacity: 5,
    });

    // GSI for brand filtering
    productsTable.addGlobalSecondaryIndex({
      indexName: `BrandIndex${suffix}`,
      partitionKey: { name: 'brand', type: dynamodb.AttributeType.STRING },
      readCapacity: 5,
      writeCapacity: 5,
    });

    // Lambda execution role
    const lambdaRole = new iam.Role(this, `LambdaRole${suffix}`, {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole'),
      ],
    });

    // Grant DynamoDB permissions
    productsTable.grantReadWriteData(lambdaRole);

    // Get Products Lambda Function
    const getProductsFunction = new lambda.Function(this, `GetProductsFunction${suffix}`, {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../lambda/get-products')),
      role: lambdaRole,
      environment: {
        TABLE_NAME: productsTable.tableName,
        CATEGORY_INDEX: `CategoryIndex${suffix}`,
        BRAND_INDEX: `BrandIndex${suffix}`,
      },
      timeout: cdk.Duration.seconds(30),
    });

    // Get Product By ID Lambda Function
    const getProductByIdFunction = new lambda.Function(this, `GetProductByIdFunction${suffix}`, {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../lambda/get-product-by-id')),
      role: lambdaRole,
      environment: {
        TABLE_NAME: productsTable.tableName,
      },
      timeout: cdk.Duration.seconds(30),
    });

    // API Gateway
    const api = new apigateway.RestApi(this, `ProductSpecificationsApi${suffix}`, {
      restApiName: `Product Specifications API ${suffix}`,
      description: 'API for accessing product specifications',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'X-Amz-Date', 'Authorization', 'X-Api-Key'],
      },
    });

    // Products resource
    const productsResource = api.root.addResource('products');
    
    // GET /products
    productsResource.addMethod('GET', new apigateway.LambdaIntegration(getProductsFunction), {
      requestParameters: {
        'method.request.querystring.category': false,
        'method.request.querystring.brand': false,
        'method.request.querystring.limit': false,
      },
    });

    // GET /products/{id}
    const productResource = productsResource.addResource('{id}');
    productResource.addMethod('GET', new apigateway.LambdaIntegration(getProductByIdFunction));

    // Output API Gateway URL
    new cdk.CfnOutput(this, `ApiUrl${suffix}`, {
      value: api.url,
      description: 'API Gateway URL',
    });

    // Output DynamoDB Table Name
    new cdk.CfnOutput(this, `TableName${suffix}`, {
      value: productsTable.tableName,
      description: 'DynamoDB Table Name',
    });
  }
}
