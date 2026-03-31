const mongoose = require('mongoose');
const Category = require('./models/Category');
require('dotenv').config();

// Categories extracted from the homepage
const homepageCategories = [
  // Men's Collection - Main
  { name: 'sherwani', displayName: 'Sherwani', type: 'mens', section: 'main', description: 'Traditional Indian men\'s formal wear' },
  { name: 'indo-western', displayName: 'Indo Western', type: 'mens', section: 'main', description: 'Fusion of Indian and Western styles' },
  { name: 'tuxedo', displayName: 'Tuxedo', type: 'mens', section: 'main', description: 'Formal Western wear for special occasions' },
  
  // Men's Collection - More Collection
  { name: 'shirts', displayName: 'Shirts', type: 'mens', section: 'more-collection', description: 'Formal and casual shirts' },
  { name: 'blazers', displayName: 'Blazers', type: 'mens', section: 'more-collection', description: 'Formal blazers and jackets' },
  { name: 'jackets', displayName: 'Jackets', type: 'mens', section: 'more-collection', description: 'Casual and formal jackets' },
  { name: 'coats', displayName: 'Coats', type: 'mens', section: 'more-collection', description: 'Winter coats and overcoats' },
  { name: 'pants', displayName: 'Pants', type: 'mens', section: 'more-collection', description: 'Formal and casual pants' },
  { name: 'sweaters', displayName: 'Sweaters', type: 'mens', section: 'more-collection', description: 'Warm sweaters and cardigans' },
  
  // Women's Collection - Main
  { name: 'lehenga', displayName: 'Lehenga', type: 'womens', section: 'main', description: 'Traditional Indian women\'s ethnic wear' },
  { name: 'anarkali', displayName: 'Anarkali', type: 'womens', section: 'main', description: 'Elegant long kurta style dress' },
  { name: 'gown', displayName: 'Gown', type: 'womens', section: 'main', description: 'Formal gowns for special occasions' },
  
  // Women's Collection - More Collection
  { name: 'weightless-lehengas', displayName: 'Weightless Lehengas', type: 'womens', section: 'more-collection', description: 'Light and comfortable lehengas' },
  { name: 'kitty-special', displayName: 'Kitty Special', type: 'womens', section: 'more-collection', description: 'Special collection for kitty parties' },
  { name: 'festive-special', displayName: 'Festive Special', type: 'womens', section: 'more-collection', description: 'Special collection for festivals' },
  { name: 'kurtis', displayName: 'Kurtis', type: 'womens', section: 'more-collection', description: 'Casual and formal kurtis' },
  { name: 'haldi-special', displayName: 'Haldi Special', type: 'womens', section: 'more-collection', description: 'Special collection for haldi ceremony' },
  
  // Traditional Categories (existing)
  { name: 'bridal', displayName: 'Bridal', type: 'traditional', section: 'traditional', description: 'Bridal wear collection' },
  
  // Additional categories that might be useful
  { name: 'saree', displayName: 'Saree', type: 'womens', section: 'more-collection', description: 'Traditional Indian sarees' },
  { name: 'salwar-kameez', displayName: 'Salwar Kameez', type: 'womens', section: 'more-collection', description: 'Traditional salwar kameez sets' },
  { name: 'dhoti-kurta', displayName: 'Dhoti Kurta', type: 'mens', section: 'more-collection', description: 'Traditional dhoti kurta sets' },
  { name: 'kurta-pyjama', displayName: 'Kurta Pyjama', type: 'mens', section: 'more-collection', description: 'Traditional kurta pyjama sets' },
  { name: 'palazzo-suits', displayName: 'Palazzo Suits', type: 'womens', section: 'more-collection', description: 'Modern palazzo suit sets' },
  { name: 'crop-top-lehenga', displayName: 'Crop Top Lehenga', type: 'womens', section: 'more-collection', description: 'Modern crop top lehenga sets' },
  { name: 'dress-material', displayName: 'Dress Material', type: 'womens', section: 'more-collection', description: 'Dress material for custom stitching' },
  { name: 'ethnic-sets', displayName: 'Ethnic Sets', type: 'unisex', section: 'more-collection', description: 'Complete ethnic wear sets' }
];

async function setupCategories() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing categories (optional - comment out if you want to keep existing ones)
    // await Category.deleteMany({});
    // console.log('Cleared existing categories');

    // Insert categories
    for (const categoryData of homepageCategories) {
      try {
        // Check if category already exists
        const existingCategory = await Category.findOne({ name: categoryData.name });
        
        if (existingCategory) {
          console.log(`Category '${categoryData.name}' already exists, updating...`);
          await Category.updateOne(
            { name: categoryData.name },
            { 
              ...categoryData,
              updatedAt: new Date()
            }
          );
        } else {
          console.log(`Creating new category: ${categoryData.name}`);
          const category = new Category(categoryData);
          await category.save();
        }
      } catch (error) {
        console.error(`Error processing category ${categoryData.name}:`, error.message);
      }
    }

    // Display all categories
    const allCategories = await Category.find({ isActive: true }).sort({ type: 1, sortOrder: 1, name: 1 });
    console.log('\n=== All Active Categories ===');
    
    const groupedCategories = allCategories.reduce((acc, cat) => {
      if (!acc[cat.type]) acc[cat.type] = [];
      acc[cat.type].push(cat);
      return acc;
    }, {});

    Object.keys(groupedCategories).forEach(type => {
      console.log(`\n${type.toUpperCase()} COLLECTION:`);
      groupedCategories[type].forEach(cat => {
        console.log(`  - ${cat.displayName} (${cat.name}) - ${cat.section}`);
      });
    });

    console.log(`\nTotal categories: ${allCategories.length}`);
    console.log('Categories setup completed successfully!');

  } catch (error) {
    console.error('Error setting up categories:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Run the setup
setupCategories();
