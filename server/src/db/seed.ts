import { connectDB, disconnectDB } from './connect';
import User from '../models/User';
import Package from '../models/Package';

const seedData = async (): Promise<void> => {
  try {
    console.log('🌱 Starting database seeding...');
    
    // Connect to database
    await connectDB();
    
    // Clear existing data
    console.log('🗑️ Clearing existing data...');
    await User.deleteMany({});
    await Package.deleteMany({});
    
    // Create admin user
    console.log('👑 Creating admin user...');
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@travel.com',
      password: 'Admin@12345',
      role: 'admin',
    });
    console.log(`✅ Admin user created: ${adminUser.email}`);
    
    // Create test user
    console.log('👤 Creating test user...');
    const testUser = await User.create({
      name: 'Test User',
      email: 'test@travel.com',
      password: 'Test@12345',
      role: 'user',
    });
    console.log(`✅ Test user created: ${testUser.email}`);
    
    // Create travel packages
    console.log('✈️ Creating travel packages...');
    
    const packages = [
      {
        title: 'Explore Goa - Beach Paradise',
        slug: 'explore-goa-beach-paradise',
        images: [
          'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800',
          'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800',
        ],
        description: 'Discover the vibrant beaches, Portuguese architecture, and laid-back lifestyle of Goa. Experience the perfect blend of Indian and Portuguese cultures.',
        destinations: ['Panaji', 'Calangute', 'Anjuna', 'Old Goa'],
        durationDays: 5,
        hotels: [
          { name: 'Goa Beach Resort', stars: 4, city: 'Calangute' },
          { name: 'Heritage Inn', stars: 3, city: 'Panaji' },
        ],
        mealsIncluded: true,
        transportOptions: ['bus', 'train', 'flight', 'private-car'],
        guideAvailable: true,
        basePrice: 8000,
      },
      {
        title: 'Royal Rajasthan - Jaipur & Udaipur',
        slug: 'royal-rajasthan-jaipur-udaipur',
        images: [
          'https://images.unsplash.com/photo-1565967511849-4a92ba30fc4f?w=800',
          'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800',
        ],
        description: 'Immerse yourself in the royal heritage of Rajasthan. Visit the Pink City of Jaipur and the romantic Lake City of Udaipur.',
        destinations: ['Jaipur', 'Udaipur', 'Amer Fort', 'City Palace'],
        durationDays: 7,
        hotels: [
          { name: 'Rajasthan Palace Hotel', stars: 5, city: 'Jaipur' },
          { name: 'Lake View Resort', stars: 4, city: 'Udaipur' },
        ],
        mealsIncluded: true,
        transportOptions: ['bus', 'train', 'flight', 'private-car'],
        guideAvailable: true,
        basePrice: 12000,
      },
      {
        title: 'Himalayan Getaway - Manali Adventure',
        slug: 'himalayan-getaway-manali-adventure',
        images: [
          'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
          'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800',
        ],
        description: 'Experience the breathtaking beauty of the Himalayas in Manali. Enjoy adventure sports, scenic views, and peaceful mountain retreats.',
        destinations: ['Manali', 'Solang Valley', 'Rohtang Pass', 'Hadimba Temple'],
        durationDays: 5,
        hotels: [
          { name: 'Mountain View Lodge', stars: 4, city: 'Manali' },
          { name: 'Alpine Resort', stars: 3, city: 'Solang Valley' },
        ],
        mealsIncluded: false,
        transportOptions: ['bus', 'train', 'flight', 'private-car'],
        guideAvailable: true,
        basePrice: 10000,
      },
      {
        title: 'Kerala Backwaters - Alleppey & Munnar',
        slug: 'kerala-backwaters-alleppey-munnar',
        images: [
          'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800',
          'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
        ],
        description: 'Cruise through the serene backwaters of Kerala and explore the tea plantations of Munnar. Experience the tranquility of God\'s Own Country.',
        destinations: ['Alleppey', 'Munnar', 'Kumarakom', 'Thekkady'],
        durationDays: 7,
        hotels: [
          { name: 'Backwater Houseboat', stars: 4, city: 'Alleppey' },
          { name: 'Tea Garden Resort', stars: 4, city: 'Munnar' },
        ],
        mealsIncluded: true,
        transportOptions: ['bus', 'train', 'flight', 'private-car'],
        guideAvailable: true,
        basePrice: 11000,
      },
      {
        title: 'Ladakh Adventure - Leh & Nubra Valley',
        slug: 'ladakh-adventure-leh-nubra-valley',
        images: [
          'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
          'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800',
        ],
        description: 'Embark on an epic journey to the high-altitude desert of Ladakh. Experience Buddhist culture, stunning landscapes, and adventure activities.',
        destinations: ['Leh', 'Nubra Valley', 'Pangong Lake', 'Khardungla Pass'],
        durationDays: 15,
        hotels: [
          { name: 'Ladakh Heights Hotel', stars: 3, city: 'Leh' },
          { name: 'Desert Camp', stars: 3, city: 'Nubra Valley' },
        ],
        mealsIncluded: true,
        transportOptions: ['bus', 'train', 'flight', 'private-car'],
        guideAvailable: true,
        basePrice: 25000,
      },
    ];
    
    const createdPackages = await Package.insertMany(packages);
    console.log(`✅ ${createdPackages.length} travel packages created`);
    
    console.log('\n🎉 Database seeding completed successfully!');
    console.log('\n📋 Test Accounts:');
    console.log('👑 Admin: admin@travel.com / Admin@12345');
    console.log('👤 User: test@travel.com / Test@12345');
    console.log('\n🚀 You can now start the application with: pnpm dev');
    
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  } finally {
    await disconnectDB();
  }
};

// Run seeding if this file is executed directly
if (require.main === module) {
  seedData();
}
