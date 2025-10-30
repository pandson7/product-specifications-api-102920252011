const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, BatchWriteCommand } = require('@aws-sdk/lib-dynamodb');
const { v4: uuidv4 } = require('uuid');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.TABLE_NAME;

const sampleProducts = [
    {
        productId: uuidv4(),
        name: 'iPhone 15 Pro',
        category: 'Electronics',
        brand: 'Apple',
        specifications: {
            color: 'Space Black',
            storage: '256GB',
            display: '6.1-inch Super Retina XDR',
            camera: '48MP Main, 12MP Ultra Wide, 12MP Telephoto',
            processor: 'A17 Pro chip',
            weight: '187g',
            dimensions: {
                length: 146.6,
                width: 70.6,
                height: 8.25
            }
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    },
    {
        productId: uuidv4(),
        name: 'MacBook Pro 14-inch',
        category: 'Electronics',
        brand: 'Apple',
        specifications: {
            color: 'Space Gray',
            processor: 'M3 Pro chip',
            memory: '18GB unified memory',
            storage: '512GB SSD',
            display: '14.2-inch Liquid Retina XDR',
            weight: '1.6kg',
            batteryLife: 'Up to 18 hours',
            ports: ['3x Thunderbolt 4', 'HDMI', 'SDXC', 'MagSafe 3']
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    },
    {
        productId: uuidv4(),
        name: 'Galaxy S24 Ultra',
        category: 'Electronics',
        brand: 'Samsung',
        specifications: {
            color: 'Titanium Black',
            storage: '512GB',
            display: '6.8-inch Dynamic AMOLED 2X',
            camera: '200MP Main, 50MP Periscope Telephoto, 10MP Telephoto, 12MP Ultra Wide',
            processor: 'Snapdragon 8 Gen 3',
            memory: '12GB RAM',
            weight: '232g',
            spen: true
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    },
    {
        productId: uuidv4(),
        name: 'Classic Cotton T-Shirt',
        category: 'Clothing',
        brand: 'Uniqlo',
        specifications: {
            material: '100% Cotton',
            fit: 'Regular',
            colors: ['White', 'Black', 'Navy', 'Gray'],
            sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
            care: 'Machine wash cold',
            origin: 'Made in Vietnam'
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    },
    {
        productId: uuidv4(),
        name: 'Air Jordan 1 Retro High',
        category: 'Clothing',
        brand: 'Nike',
        specifications: {
            type: 'Basketball Shoes',
            material: 'Leather and synthetic',
            colorway: 'Bred Toe',
            sizes: ['7', '7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11', '11.5', '12'],
            technology: 'Air-Sole unit',
            releaseYear: 2018,
            style: 'Retro'
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    },
    {
        productId: uuidv4(),
        name: 'Ergonomic Office Chair',
        category: 'Home & Garden',
        brand: 'Herman Miller',
        specifications: {
            type: 'Task Chair',
            material: 'Mesh back, fabric seat',
            adjustments: ['Height', 'Tilt', 'Armrests', 'Lumbar support'],
            weightCapacity: '350 lbs',
            warranty: '12 years',
            dimensions: {
                width: 27,
                depth: 27,
                height: '38-42'
            },
            colors: ['Black', 'Gray', 'Blue']
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    },
    {
        productId: uuidv4(),
        name: 'KitchenAid Stand Mixer',
        category: 'Home & Garden',
        brand: 'KitchenAid',
        specifications: {
            model: 'Artisan Series',
            capacity: '5 quart',
            power: '325 watts',
            speeds: 10,
            attachments: ['Flat beater', 'Dough hook', 'Wire whip'],
            colors: ['Empire Red', 'Onyx Black', 'White', 'Silver'],
            weight: '22 lbs',
            warranty: '1 year'
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    },
    {
        productId: uuidv4(),
        name: 'The Great Gatsby',
        category: 'Books',
        brand: 'Scribner',
        specifications: {
            author: 'F. Scott Fitzgerald',
            isbn: '978-0-7432-7356-5',
            pages: 180,
            language: 'English',
            format: 'Paperback',
            genre: 'Classic Literature',
            publishedYear: 1925,
            dimensions: {
                length: 8,
                width: 5.2,
                height: 0.5
            }
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    },
    {
        productId: uuidv4(),
        name: 'Introduction to Algorithms',
        category: 'Books',
        brand: 'MIT Press',
        specifications: {
            authors: ['Thomas H. Cormen', 'Charles E. Leiserson', 'Ronald L. Rivest', 'Clifford Stein'],
            isbn: '978-0-262-03384-8',
            pages: 1312,
            edition: '3rd Edition',
            language: 'English',
            format: 'Hardcover',
            genre: 'Computer Science',
            publishedYear: 2009,
            weight: '2.3 kg'
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    },
    {
        productId: uuidv4(),
        name: 'Cordless Drill Set',
        category: 'Home & Garden',
        brand: 'DeWalt',
        specifications: {
            voltage: '20V MAX',
            battery: 'Lithium Ion',
            chuckSize: '1/2 inch',
            torqueSettings: 15,
            maxTorque: '300 unit watts out',
            includes: ['Drill', '2 batteries', 'Charger', 'Carrying case', '100+ accessories'],
            weight: '2.8 lbs',
            warranty: '3 years'
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    }
];

exports.handler = async (event) => {
    console.log('Starting data population...');
    
    try {
        // Split products into batches of 25 (DynamoDB batch write limit)
        const batchSize = 25;
        const batches = [];
        
        for (let i = 0; i < sampleProducts.length; i += batchSize) {
            batches.push(sampleProducts.slice(i, i + batchSize));
        }
        
        for (const batch of batches) {
            const putRequests = batch.map(product => ({
                PutRequest: {
                    Item: product
                }
            }));
            
            const command = new BatchWriteCommand({
                RequestItems: {
                    [TABLE_NAME]: putRequests
                }
            });
            
            await docClient.send(command);
            console.log(`Inserted batch of ${batch.length} products`);
        }
        
        console.log(`Successfully populated ${sampleProducts.length} products`);
        
        return {
            statusCode: 200,
            body: JSON.stringify({
                message: `Successfully populated ${sampleProducts.length} products`,
                products: sampleProducts.map(p => ({ id: p.productId, name: p.name, category: p.category, brand: p.brand }))
            })
        };
        
    } catch (error) {
        console.error('Error populating data:', error);
        
        return {
            statusCode: 500,
            body: JSON.stringify({
                error: 'Failed to populate data',
                details: error.message
            })
        };
    }
};
