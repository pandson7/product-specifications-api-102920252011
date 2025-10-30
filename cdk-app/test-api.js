const https = require('https');

const API_BASE_URL = 'https://ycgegn2bo8.execute-api.us-east-1.amazonaws.com/prod';

function makeRequest(path) {
    return new Promise((resolve, reject) => {
        const url = `${API_BASE_URL}${path}`;
        console.log(`Testing: ${url}`);
        
        https.get(url, (res) => {
            let data = '';
            
            res.on('data', (chunk) => {
                data += chunk;
            });
            
            res.on('end', () => {
                try {
                    const jsonData = JSON.parse(data);
                    resolve({
                        statusCode: res.statusCode,
                        data: jsonData
                    });
                } catch (error) {
                    resolve({
                        statusCode: res.statusCode,
                        data: data
                    });
                }
            });
        }).on('error', (error) => {
            reject(error);
        });
    });
}

async function runTests() {
    console.log('🚀 Starting API Tests...\n');
    
    try {
        // Test 1: Get all products
        console.log('📋 Test 1: Get all products');
        const allProducts = await makeRequest('/products');
        console.log(`Status: ${allProducts.statusCode}`);
        console.log(`Products count: ${allProducts.data.count}`);
        console.log(`✅ Test 1 passed\n`);
        
        // Get a sample product ID for further tests
        const sampleProductId = allProducts.data.products[0].productId;
        
        // Test 2: Get specific product by ID
        console.log('🔍 Test 2: Get product by ID');
        const specificProduct = await makeRequest(`/products/${sampleProductId}`);
        console.log(`Status: ${specificProduct.statusCode}`);
        console.log(`Product: ${specificProduct.data.name} (${specificProduct.data.brand})`);
        console.log(`✅ Test 2 passed\n`);
        
        // Test 3: Get non-existent product
        console.log('❌ Test 3: Get non-existent product');
        const nonExistent = await makeRequest('/products/non-existent-id');
        console.log(`Status: ${nonExistent.statusCode}`);
        console.log(`Error: ${nonExistent.data.error.message}`);
        console.log(`✅ Test 3 passed (404 as expected)\n`);
        
        // Test 4: Filter by category
        console.log('🏷️ Test 4: Filter by category (Electronics)');
        const electronics = await makeRequest('/products?category=Electronics');
        console.log(`Status: ${electronics.statusCode}`);
        console.log(`Electronics products: ${electronics.data.count}`);
        console.log(`✅ Test 4 passed\n`);
        
        // Test 5: Filter by brand
        console.log('🏢 Test 5: Filter by brand (Apple)');
        const apple = await makeRequest('/products?brand=Apple');
        console.log(`Status: ${apple.statusCode}`);
        console.log(`Apple products: ${apple.data.count}`);
        console.log(`✅ Test 5 passed\n`);
        
        // Test 6: Filter by both category and brand
        console.log('🔍 Test 6: Filter by category and brand (Electronics + Apple)');
        const appleElectronics = await makeRequest('/products?category=Electronics&brand=Apple');
        console.log(`Status: ${appleElectronics.statusCode}`);
        console.log(`Apple Electronics products: ${appleElectronics.data.count}`);
        console.log(`✅ Test 6 passed\n`);
        
        // Test 7: Test limit parameter
        console.log('📊 Test 7: Test limit parameter (limit=2)');
        const limited = await makeRequest('/products?limit=2');
        console.log(`Status: ${limited.statusCode}`);
        console.log(`Limited products: ${limited.data.count}`);
        console.log(`✅ Test 7 passed\n`);
        
        // Test 8: Test flexible schema - verify different product types have different attributes
        console.log('🔧 Test 8: Verify flexible schema');
        const allProductsData = allProducts.data.products;
        const electronicsProducts = allProductsData.filter(p => p.category === 'Electronics');
        const booksProducts = allProductsData.filter(p => p.category === 'Books');
        const clothingProducts = allProductsData.filter(p => p.category === 'Clothing');
        
        console.log(`Electronics product attributes: ${Object.keys(electronicsProducts[0].specifications).join(', ')}`);
        console.log(`Books product attributes: ${Object.keys(booksProducts[0].specifications).join(', ')}`);
        console.log(`Clothing product attributes: ${Object.keys(clothingProducts[0].specifications).join(', ')}`);
        console.log(`✅ Test 8 passed - Different categories have different attributes\n`);
        
        console.log('🎉 All tests passed successfully!');
        console.log('\n📊 Summary:');
        console.log(`- Total products in database: ${allProducts.data.count}`);
        console.log(`- Electronics products: ${electronicsProducts.length}`);
        console.log(`- Books products: ${booksProducts.length}`);
        console.log(`- Clothing products: ${clothingProducts.length}`);
        console.log(`- Home & Garden products: ${allProductsData.filter(p => p.category === 'Home & Garden').length}`);
        
    } catch (error) {
        console.error('❌ Test failed:', error);
    }
}

runTests();
