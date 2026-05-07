require('dotenv').config({ path: `${__dirname}/../../.env` });
require('dotenv').config();
const mongoose = require('mongoose');
const colors = require('colors');

const User     = require('../models/User');
const Business = require('../models/Business');
const Review   = require('../models/Review');

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.error('ERROR: MONGO_URI not set in .env file'.red.bold);
    process.exit(1);
  }
  console.log('Connecting to MongoDB...'.yellow);
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB Connected'.green);
};

const users = [
  { name: 'Vasu Trehan',  email: 'vasu@localbiz.com',    password: 'password123', role: 'customer', phone: '+91 8130230060' },
  { name: 'Sharma Ji',    email: 'sharma@dhabha.com',     password: 'password123', role: 'owner',    phone: '+91 9876543210' },
  { name: 'Dr. Mehta',    email: 'mehta@healthfirst.com', password: 'password123', role: 'owner',    phone: '+91 9988776655' },
  { name: 'Priya Singh',  email: 'priya@trendzone.com',   password: 'password123', role: 'owner',    phone: '+91 9123456789' },
  { name: 'Rahul Verma',  email: 'rahul@ironparadise.com',password: 'password123', role: 'owner',    phone: '+91 9654321098' },
  { name: 'Admin User',   email: 'admin@localbiz.com',    password: 'adminpass123',role: 'admin',    phone: '+91 9000000000' },
];

const getBusinesses = (ownerIds) => [
  {
    owner: ownerIds[1],
    name: 'Sharma Dhabha',
    description: 'Authentic North Indian home-style cooking. Famous for dal makhani and butter naan since 1987. A Faridabad institution loved by generations of families.',
    category: 'food', subcategory: 'Indian',
    address: '14, Sector 15 Market, NIT Faridabad', city: 'Faridabad', pincode: '121001',
    location: { type: 'Point', coordinates: [77.3178, 28.4089] },
    phone: '+91 9876543210', whatsapp: '919876543210',
    tags: ['dal makhani', 'butter naan', 'thali', 'north indian', 'affordable', 'vegetarian'],
    rating: 4.7, totalReviews: 312, isVerified: true, priceRange: 1,
    features: ['Dine-in', 'Takeaway', 'Parking'],
    openingHours: {
      monday: {open:true,from:'08:00',to:'22:00'}, tuesday: {open:true,from:'08:00',to:'22:00'},
      wednesday:{open:true,from:'08:00',to:'22:00'}, thursday:{open:true,from:'08:00',to:'22:00'},
      friday:  {open:true,from:'08:00',to:'23:00'}, saturday:{open:true,from:'08:00',to:'23:00'},
      sunday:  {open:true,from:'09:00',to:'21:00'},
    },
    coverImage: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800',
    images: ['https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800','https://images.unsplash.com/photo-1567337710282-00832b415979?w=800'],
  },
  {
    owner: ownerIds[2],
    name: 'HealthFirst Clinic',
    description: 'Multi-specialty clinic with experienced doctors across general medicine, pediatrics, and orthopedics. Modern diagnostic facilities.',
    category: 'health', subcategory: 'Clinic',
    address: 'Plot 8, Sector 21C, Faridabad', city: 'Faridabad', pincode: '121001',
    location: { type: 'Point', coordinates: [77.3120, 28.4150] },
    phone: '+91 9988776655', whatsapp: '919988776655',
    tags: ['doctor', 'clinic', 'general medicine', 'pediatrics', 'orthopedics'],
    rating: 4.5, totalReviews: 178, isVerified: true, priceRange: 2,
    features: ['Appointments', 'Lab Tests', 'Home Visits', 'Emergency'],
    openingHours: {
      monday:{open:true,from:'09:00',to:'20:00'}, tuesday:{open:true,from:'09:00',to:'20:00'},
      wednesday:{open:true,from:'09:00',to:'20:00'}, thursday:{open:true,from:'09:00',to:'20:00'},
      friday:{open:true,from:'09:00',to:'20:00'}, saturday:{open:true,from:'09:00',to:'18:00'},
      sunday:{open:false,from:'',to:''},
    },
    coverImage: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800',
    images: ['https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800'],
  },
  {
    owner: ownerIds[3],
    name: 'TrendZone Fashion',
    description: 'Latest trends in men\'s and women\'s fashion. Exclusive collections, in-house tailoring, and alterations. Premium brands at competitive prices.',
    category: 'shopping', subcategory: 'Fashion',
    address: 'Crown Interiorz Mall, Sector 35, Faridabad', city: 'Faridabad', pincode: '121003',
    location: { type: 'Point', coordinates: [77.3250, 28.3990] },
    phone: '+91 9123456789', whatsapp: '919123456789',
    tags: ['fashion', 'clothing', 'men', 'women', 'tailoring'],
    rating: 4.3, totalReviews: 95, isVerified: true, priceRange: 2,
    features: ['Tailoring', 'Trial Room', 'Exchange', 'Home Delivery'],
    openingHours: {
      monday:{open:true,from:'10:00',to:'21:00'}, tuesday:{open:true,from:'10:00',to:'21:00'},
      wednesday:{open:true,from:'10:00',to:'21:00'}, thursday:{open:true,from:'10:00',to:'21:00'},
      friday:{open:true,from:'10:00',to:'22:00'}, saturday:{open:true,from:'10:00',to:'22:00'},
      sunday:{open:true,from:'11:00',to:'21:00'},
    },
    coverImage: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=800',
    images: ['https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=800'],
  },
  {
    owner: ownerIds[4],
    name: 'Iron Paradise Gym',
    description: 'State-of-the-art fitness center with modern equipment, certified trainers, and specialized programs including Yoga, Zumba, and CrossFit.',
    category: 'sports', subcategory: 'Gym',
    address: 'Sector 29, Near DLF Square Mall, Faridabad', city: 'Faridabad', pincode: '121008',
    location: { type: 'Point', coordinates: [77.3180, 28.4120] },
    phone: '+91 9654321098', whatsapp: '919654321098',
    tags: ['gym', 'fitness', 'yoga', 'zumba', 'crossfit', 'trainer'],
    rating: 4.4, totalReviews: 287, isVerified: true, priceRange: 2,
    features: ['AC', 'Locker', 'Parking', 'Steam Room'],
    openingHours: {
      monday:{open:true,from:'05:00',to:'23:00'}, tuesday:{open:true,from:'05:00',to:'23:00'},
      wednesday:{open:true,from:'05:00',to:'23:00'}, thursday:{open:true,from:'05:00',to:'23:00'},
      friday:{open:true,from:'05:00',to:'23:00'}, saturday:{open:true,from:'06:00',to:'22:00'},
      sunday:{open:true,from:'06:00',to:'21:00'},
    },
    coverImage: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800',
    images: ['https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800'],
  },
  {
    owner: ownerIds[1],
    name: 'QuickFix Auto',
    description: 'Expert automobile repair for all car brands. AC repair, denting, painting, and regular maintenance. Quick turnaround guaranteed.',
    category: 'services', subcategory: 'Automobile',
    address: 'Old Faridabad Road, Near Delhi Border', city: 'Faridabad', pincode: '121002',
    location: { type: 'Point', coordinates: [77.3050, 28.4200] },
    phone: '+91 9012345678', whatsapp: '919012345678',
    tags: ['car repair', 'automobile', 'AC repair', 'denting', 'painting'],
    rating: 4.6, totalReviews: 224, isVerified: false, priceRange: 2,
    features: ['All Brands', 'Pickup/Drop', 'Insurance Claims', 'Warranty'],
    openingHours: {
      monday:{open:true,from:'08:00',to:'20:00'}, tuesday:{open:true,from:'08:00',to:'20:00'},
      wednesday:{open:true,from:'08:00',to:'20:00'}, thursday:{open:true,from:'08:00',to:'20:00'},
      friday:{open:true,from:'08:00',to:'20:00'}, saturday:{open:true,from:'08:00',to:'18:00'},
      sunday:{open:false,from:'',to:''},
    },
    coverImage: 'https://images.unsplash.com/photo-1625047509168-a7026f36de04?w=800',
    images: ['https://images.unsplash.com/photo-1625047509168-a7026f36de04?w=800'],
  },
  {
    owner: ownerIds[2],
    name: 'Bright Minds Academy',
    description: 'Coaching for Class 6-12 in Mathematics, Science, and English. Small batches, individual attention, proven track record of top results.',
    category: 'education', subcategory: 'Coaching',
    address: 'A-7, Palam Colony, Sector 7, Faridabad', city: 'Faridabad', pincode: '121006',
    location: { type: 'Point', coordinates: [77.3300, 28.4050] },
    phone: '+91 9765432109', whatsapp: '919765432109',
    tags: ['coaching', 'tuition', 'maths', 'science', 'class 10', 'class 12', 'cbse'],
    rating: 4.8, totalReviews: 143, isVerified: true, priceRange: 2,
    features: ['Online Classes', 'Test Series', 'Study Material', 'Doubt Sessions'],
    openingHours: {
      monday:{open:true,from:'07:00',to:'20:00'}, tuesday:{open:true,from:'07:00',to:'20:00'},
      wednesday:{open:true,from:'07:00',to:'20:00'}, thursday:{open:true,from:'07:00',to:'20:00'},
      friday:{open:true,from:'07:00',to:'20:00'}, saturday:{open:true,from:'08:00',to:'17:00'},
      sunday:{open:false,from:'',to:''},
    },
    coverImage: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800',
    images: ['https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800'],
  },
];

const getReviews = (userIds, bizIds) => [
  { business: bizIds[0], user: userIds[0], rating: 5, text: 'Best dal makhani in all of Faridabad! Been coming here for 10 years.', helpful: 24 },
  { business: bizIds[0], user: userIds[2], rating: 4, text: 'Great food, very affordable. Paneer dishes are outstanding.', ownerReply: 'Thank you! See you soon!', helpful: 11 },
  { business: bizIds[1], user: userIds[0], rating: 5, text: 'Very professional doctors, no waiting time. Highly recommend.', helpful: 18 },
  { business: bizIds[3], user: userIds[0], rating: 4, text: 'Great gym with modern equipment. Trainers are very helpful.', helpful: 15 },
];

const importData = async () => {
  try {
    await connectDB();
    await User.deleteMany();
    await Business.deleteMany();
    await Review.deleteMany();
    console.log('Cleared old data'.yellow);

    const createdUsers = await User.create(users);
    const ownerIds = createdUsers.map(u => u._id);
    console.log(`Created ${createdUsers.length} users`.green);

    const bizData = getBusinesses(ownerIds);
    const createdBiz = await Business.create(bizData);
    const bizIds = createdBiz.map(b => b._id);
    console.log(`Created ${createdBiz.length} businesses`.green);

    const reviewData = getReviews(ownerIds, bizIds);
    await Review.create(reviewData);
    console.log(`Created ${reviewData.length} reviews`.green);

    console.log('\n Data seeded successfully!'.green.bold);
    console.log('\n Test credentials:'.cyan);
    console.log('  Customer: vasu@localbiz.com / password123'.cyan);
    console.log('  Admin:    admin@localbiz.com / adminpass123'.cyan);
    process.exit(0);
  } catch (err) {
    console.error(`\nSeed Error: ${err.message}`.red.bold);
    if (err.message.includes('MONGO_URI')) {
      console.error('Make sure your .env file has MONGO_URI set correctly'.yellow);
    }
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await connectDB();
    await User.deleteMany();
    await Business.deleteMany();
    await Review.deleteMany();
    console.log('Data destroyed'.red.bold);
    process.exit(0);
  } catch (err) {
    console.error(err.message.red);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') destroyData();
else importData();
