require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('./models/User');
const Expo = require('./models/Expo');
const Exhibitor = require('./models/Exhibitor');
const ExhibitorApplication = require('./models/ExhibitorApplication');
const Booth = require('./models/Booth');
const BoothReservation = require('./models/BoothReservation');
const AttendeeRegistration = require('./models/AttendeeRegistration');
const Session = require('./models/Session');
const SessionRegistration = require('./models/SessionRegistration');
const Product = require('./models/Product');
const Staff = require('./models/Staff');
const Notification = require('./models/Notification');
const Conversation = require('./models/Conversation');
const Message = require('./models/Message');
const Feedback = require('./models/Feedback');
const LoginLog = require('./models/LoginLog');

// 22 Comprehensive Pakistani & International Exhibitions
const EXPO_DEFINITIONS = [
  {
    title: 'Pakistan International IT & AI Expo 2026',
    description: 'Premier national tech exhibition convening 500+ global and local IT companies, AI startups, software exporters, and cloud architects showcasing generative AI, ERP, and SaaS.',
    category: 'Technology & AI',
    theme: 'AI Automation, Cloud Transformation, and Pakistan IT Exports',
    city: 'Lahore',
    venue: 'Expo Centre Lahore (Hall 1 & 2)',
    country: 'Pakistan',
    daysFromNow: 12,
    durationDays: 4,
    maxAttendees: 5000,
    bannerImage: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80'
  },
  {
    title: 'Karachi Auto & EV Future Show 2026',
    description: 'The largest automotive extravaganza in South Asia featuring hybrid vehicles, electric bikes, commercial fleet automation, battery infrastructure, and autonomous driving.',
    category: 'Automobile & Mobility',
    theme: 'Green Mobility, Electric Transition, and Next-Gen Engineering',
    city: 'Karachi',
    venue: 'Karachi Expo Centre, University Road',
    country: 'Pakistan',
    daysFromNow: 18,
    durationDays: 3,
    maxAttendees: 4500,
    bannerImage: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80'
  },
  {
    title: 'Islamabad HealthTech & Pharma Summit 2026',
    description: 'Connecting leading hospital networks, pharmaceutical manufacturers, AI diagnostics pioneers, robotic surgeons, and digital health startups.',
    category: 'Healthcare & Medical',
    theme: 'Precision Medicine, Telehealth, and Modern Therapeutics',
    city: 'Islamabad',
    venue: 'Pak-China Friendship Centre',
    country: 'Pakistan',
    daysFromNow: 25,
    durationDays: 3,
    maxAttendees: 3000,
    bannerImage: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80'
  },
  {
    title: 'Pakistan Mega Textile & Garment Machinery Expo',
    description: 'Asia premier textile technology show exhibiting high-speed weaving, digital fabric printing, sustainable dyes, garment accessories, and fiber testing equipment.',
    category: 'Fashion & Retail',
    theme: 'Sustainable Textiles, Smart Weaving, and Global Value Addition',
    city: 'Faisalabad',
    venue: 'Faisalabad Expo Complex, Sargodha Road',
    country: 'Pakistan',
    daysFromNow: 30,
    durationDays: 4,
    maxAttendees: 6000,
    bannerImage: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1200&q=80'
  },
  {
    title: 'Pakistan Clean Energy & Solar Power Summit 2026',
    description: 'Spotlighting megawatt-scale solar parks, commercial energy storage, industrial net-metering, and wind energy developments accelerating the zero-carbon roadmap.',
    category: 'Green Energy & Environment',
    theme: 'Clean Power, Microgrids, and Green Industrial Revolution',
    city: 'Lahore',
    venue: 'Expo Centre Lahore (Hall 3)',
    country: 'Pakistan',
    daysFromNow: 35,
    durationDays: 3,
    maxAttendees: 3500,
    bannerImage: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=1200&q=80'
  },
  {
    title: 'Peshawar Digital Youth & Freelance Summit',
    description: 'Empowering young Pakistani digital creators, freelance developers, animation artists, and remote tech engineers with global clients and venture funding.',
    category: 'Education & EdTech',
    theme: 'Digital Economy, Freelance Growth, and Remote Engineering',
    city: 'Peshawar',
    venue: 'Khyber Pakhtunkhwa International Expo Center',
    country: 'Pakistan',
    daysFromNow: 40,
    durationDays: 2,
    maxAttendees: 2800,
    bannerImage: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80'
  },
  {
    title: 'National Fintech & Digital Banking Conclave',
    description: 'Gathering top fintech founders, State Bank leaders, payment gateways, micro-lenders, and digital wallets revolutionizing financial inclusion.',
    category: 'Technology & AI',
    theme: 'Cashless Economy, Open Banking APIs, and Payment Innovation',
    city: 'Karachi',
    venue: 'Karachi Expo Centre (Hall 4)',
    country: 'Pakistan',
    daysFromNow: 45,
    durationDays: 2,
    maxAttendees: 3200,
    bannerImage: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=1200&q=80'
  },
  {
    title: 'Pakistan Real Estate, Architecture & Build Expo',
    description: 'South Asia most prestigious construction trade show showcasing sustainable cement, pre-fab modular structures, smart home automation, and luxury developments.',
    category: 'Real Estate & Construction',
    theme: 'Smart Urbanism, Earthquake Resilience, and Modern Architecture',
    city: 'Islamabad',
    venue: 'Jinnah Convention Centre',
    country: 'Pakistan',
    daysFromNow: 50,
    durationDays: 3,
    maxAttendees: 4000,
    bannerImage: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80'
  },
  {
    title: 'Sialkot International Sports Goods & Surgical Expo',
    description: 'Global trade forum displaying FIFA-grade match soccer balls, composite hockey gear, martial arts uniforms, and precision titanium surgical tools.',
    category: 'General Business',
    theme: 'Export Supremacy, Precision Craftsmanship, and Global Sports',
    city: 'Sialkot',
    venue: 'Sialkot Business & Convention Hall',
    country: 'Pakistan',
    daysFromNow: 55,
    durationDays: 3,
    maxAttendees: 2500,
    bannerImage: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80'
  },
  {
    title: 'Multan AgroTech & Food Processing Festival 2026',
    description: 'Featuring drone pesticide sprayers, smart drip irrigation, solar tube wells, hybrid seed genetics, cold chain storage, and fruit pulp export machinery.',
    category: 'Food & Beverage',
    theme: 'Precision Agriculture, Post-Harvest Innovation, and Food Security',
    city: 'Multan',
    venue: 'Multan Trade & Exhibition Centre',
    country: 'Pakistan',
    daysFromNow: 60,
    durationDays: 3,
    maxAttendees: 3800,
    bannerImage: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1200&q=80'
  },
  {
    title: 'Pakistan CyberSecurity & Cloud Defense Summit',
    description: 'National defensive technology summit focused on critical banking infrastructure protection, national SOC governance, and zero-trust perimeter architectures.',
    category: 'Technology & AI',
    theme: 'National Cyber Sovereignty, Zero Trust, and Cloud Hardening',
    city: 'Islamabad',
    venue: 'Serena Business Complex',
    country: 'Pakistan',
    daysFromNow: 65,
    durationDays: 2,
    maxAttendees: 2000,
    bannerImage: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1200&q=80'
  },
  {
    title: 'E-Commerce & Digital Retail Pakistan Conclave',
    description: 'Connecting top D2C retail brands, courier logistics giants, social commerce aggregators, and digital advertising platforms.',
    category: 'Fashion & Retail',
    theme: 'Next-Day Delivery, Live Commerce, and Omni-Channel Retailing',
    city: 'Lahore',
    venue: 'Expo Centre Lahore (Hall 4)',
    country: 'Pakistan',
    daysFromNow: 70,
    durationDays: 2,
    maxAttendees: 3500,
    bannerImage: 'https://images.unsplash.com/photo-1556742049-0a67c5574f73?auto=format&fit=crop&w=1200&q=80'
  },
  {
    title: 'Pakistan Higher Education & EdTech Summit 2026',
    description: 'Bringing together 80+ universities, AI adaptive learning platforms, STEM laboratory vendors, and international scholarship delegates.',
    category: 'Education & EdTech',
    theme: 'AI in Higher Ed, Global Scholarships, and Skills of the Future',
    city: 'Islamabad',
    venue: 'Pak-China Friendship Centre',
    country: 'Pakistan',
    daysFromNow: 75,
    durationDays: 3,
    maxAttendees: 4200,
    bannerImage: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80'
  },
  {
    title: 'Pak-China CPEC Industrial & Logistics Expo',
    description: 'B2B matchmaking forum for special economic zones, deep-sea port handling, heavy rail freight, and cross-border trade corridors.',
    category: 'General Business',
    theme: 'Cross-Border Supply Chains, SEZ Joint Ventures, and Maritime Trade',
    city: 'Gwadar',
    venue: 'Gwadar Free Zone Expo Arena',
    country: 'Pakistan',
    daysFromNow: 80,
    durationDays: 4,
    maxAttendees: 2200,
    bannerImage: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80'
  },
  {
    title: 'Pakistan Gaming, Animation & VFX Conclave',
    description: 'Pakistan premier convention for AAA game studios, indie developers, 3D character artists, game music composers, and esports tournaments.',
    category: 'Technology & AI',
    theme: 'Unreal Engine 5, Indie Publishing, and Esports Leagues',
    city: 'Lahore',
    venue: 'Alhamra Cultural Complex',
    country: 'Pakistan',
    daysFromNow: 85,
    durationDays: 3,
    maxAttendees: 3600,
    bannerImage: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=80'
  },
  {
    title: 'Karachi International Food & Hospitality Expo',
    description: 'Exhibiting commercial baking equipment, industrial espresso roasting, automated packaging lines, and premium gourmet exports.',
    category: 'Food & Beverage',
    theme: 'Culinary Excellence, Cold Chain Logistics, and Halal Food Exports',
    city: 'Karachi',
    venue: 'Karachi Expo Centre (Hall 5 & 6)',
    country: 'Pakistan',
    daysFromNow: 90,
    durationDays: 3,
    maxAttendees: 4800,
    bannerImage: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80'
  },
  {
    title: 'Pakistan Telecom & 5G Connectivity Summit',
    description: 'Leading telecom carriers, fiber optic cable vendors, satellite internet providers, and 5G network equipment innovators.',
    category: 'Technology & AI',
    theme: 'Fiber-to-the-Home, 5G Rollout, and Rural Broadband',
    city: 'Islamabad',
    venue: 'Jinnah Convention Centre',
    country: 'Pakistan',
    daysFromNow: 95,
    durationDays: 2,
    maxAttendees: 2600,
    bannerImage: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80'
  },
  {
    title: 'Rawalpindi Automobile & Spare Parts Trade Show',
    description: 'Connecting certified auto parts manufacturers, hydraulic brake specialists, high-performance tuning workshops, and wholesale dealers.',
    category: 'Automobile & Mobility',
    theme: 'Precision Machining, Aftermarket Parts, and Local Assembly',
    city: 'Rawalpindi',
    venue: 'Rawalpindi Chamber Exhibition Grounds',
    country: 'Pakistan',
    daysFromNow: 100,
    durationDays: 3,
    maxAttendees: 3100,
    bannerImage: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=1200&q=80'
  },
  {
    title: 'Gujranwala Metal, Ceramics & Industrial Goods Expo',
    description: 'Spotlighting sanitary ware, aluminum extrusion profiles, copper wiring, domestic fans, and induction motors for export.',
    category: 'General Business',
    theme: 'Engineering Hardware, Quality Ceramics, and Industrial Power',
    city: 'Gujranwala',
    venue: 'Gujranwala Chamber of Commerce Expo Hall',
    country: 'Pakistan',
    daysFromNow: 105,
    durationDays: 3,
    maxAttendees: 2900,
    bannerImage: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80'
  },
  {
    title: 'Pakistan Women Entrepreneurs Trade Fair 2026',
    description: 'Celebrating 200+ women-led businesses in handloom textiles, organic skincare, artisanal jewelry, edtech, and specialized catering.',
    category: 'Fashion & Retail',
    theme: 'Female Leadership, Digital Marketing, and Financial Independence',
    city: 'Lahore',
    venue: 'Royal Palm Convention Hall',
    country: 'Pakistan',
    daysFromNow: 110,
    durationDays: 2,
    maxAttendees: 3000,
    bannerImage: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1200&q=80'
  },
  {
    title: 'Pak-Gulf Trade & Investment Expo 2026',
    description: 'High-level bilateral convention uniting investors from UAE, Saudi Arabia, Qatar, and Pakistan across energy, tech, and ports.',
    category: 'General Business',
    theme: 'GCC Strategic Investments, Sovereign Wealth, and Joint Ventures',
    city: 'Karachi',
    venue: 'Karachi Expo Centre (Main Hall)',
    country: 'Pakistan',
    daysFromNow: 115,
    durationDays: 3,
    maxAttendees: 4000,
    bannerImage: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80'
  },
  {
    title: 'Biotech & Regenerative Medicine Symposium',
    description: 'Academic and commercial forum focused on stem cell research, biologics production, mRNA delivery vectors, and clinical diagnostics.',
    category: 'Healthcare & Medical',
    theme: 'Translational Biotechnology, Gene Editing, and Life Sciences',
    city: 'Lahore',
    venue: 'Pearl Continental Grand Ballroom',
    country: 'Pakistan',
    daysFromNow: 120,
    durationDays: 2,
    maxAttendees: 2400,
    bannerImage: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=1200&q=80'
  }
];

// 220 Authentic Pakistani First & Last Names
const PAK_FIRST_NAMES = [
  'Muhammad', 'Ahmed', 'Ali', 'Usman', 'Bilal', 'Hamza', 'Fatima', 'Ayesha', 'Zainab', 'Sana',
  'Omar', 'Haris', 'Hira', 'Taha', 'Mariam', 'Daniyal', 'Saad', 'Nida', 'Zeeshan', 'Rabia',
  'Fahad', 'Iqra', 'Asad', 'Mehwish', 'Kamran', 'Nimra', 'Shahzaib', 'Sadia', 'Arsalan', 'Bushra',
  'Farhan', 'Marium', 'Kashif', 'Saman', 'Rizwan', 'Sidra', 'Adnan', 'Javeria', 'Babar', 'Saba',
  'Waqas', 'Kinza', 'Shoaib', 'Aiman', 'Imran', 'Alizeh', 'Tariq', 'Kiran', 'Junaid', 'Huma',
  'Atif', 'Maria', 'Faisal', 'Laiba', 'Naveed', 'Komal', 'Rehan', 'Amna', 'Mohsin', 'Tayyaba',
  'Salman', 'Urwa', 'Danish', 'Zarmeen', 'Waseem', 'Hania', 'Nasir', 'Syeda', 'Waleed', 'Rumaisa',
  'Talha', 'Faryal', 'Owais', 'Shiza', 'Zubair', 'Noor', 'Khurram', 'Sundas', 'Adeel', 'Rimsha',
  'Umair', 'Maham', 'Yasir', 'Areeba', 'Noman', 'Hina', 'Ahsan', 'Zoya', 'Shahbaz', 'Natasha',
  'Asif', 'Mahira', 'Sohail', 'Sania', 'Sajid', 'Mehak', 'Zahid', 'Anum', 'Shahid', 'Sehrish'
];

const PAK_LAST_NAMES = [
  'Khan', 'Ahmed', 'Ali', 'Malik', 'Sheikh', 'Butt', 'Chaudhry', 'Siddiqui', 'Qureshi', 'Farooq',
  'Shah', 'Raza', 'Mirza', 'Ansari', 'Abbasi', 'Baig', 'Gilani', 'Niazi', 'Tareen', 'Lodhi',
  'Durrani', 'Awan', 'Bhatti', 'Gujjar', 'Bajwa', 'Warraich', 'Cheema', 'Tarar', 'Tiwana', 'Kasuri',
  'Bukhari', 'Gardezi', 'Zaidi', 'Naqvi', 'Kazmi', 'Rizvi', 'Hashmi', 'Alvi', 'Usmani', 'Memon',
  'Soomro', 'Bhutto', 'Talpur', 'Baloch', 'Mengal', 'Bugti', 'Marri', 'Zehri', 'Achakzai', 'Kakar'
];

const PAK_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=250&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=250&q=80',
  'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=250&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=250&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=250&q=80',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=250&q=80',
  'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&w=250&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80'
];

async function seedPakistaniEnterpriseData() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/eventsphere');
    console.log('[Seed]: Connected to MongoDB. Clearing old data...');

    await Promise.all([
      User.deleteMany({}),
      Expo.deleteMany({}),
      Exhibitor.deleteMany({}),
      ExhibitorApplication.deleteMany({}),
      Booth.deleteMany({}),
      BoothReservation.deleteMany({}),
      AttendeeRegistration.deleteMany({}),
      Session.deleteMany({}),
      SessionRegistration.deleteMany({}),
      Product.deleteMany({}),
      Staff.deleteMany({}),
      Notification.deleteMany({}),
      Conversation.deleteMany({}),
      Message.deleteMany({}),
      Feedback.deleteMany({}),
      LoginLog.deleteMany({})
    ]);

    console.log('[Seed]: Cleaned collections. Creating Sole Admins (Hassan & Zaid)...');

    // 1. Admins (Hassan & Zaid ONLY)
    const creatorHassan = await User.create({
      name: 'Hassan (System Administrator)',
      email: 'hassan@gmail.com',
      password: 'hassan123',
      plainPassword: 'hassan123',
      phone: '+92 300 1234567',
      role: 'admin',
      isCreator: true,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80'
    });

    const creatorZaid = await User.create({
      name: 'Zaid (System Administrator)',
      email: 'zaid@gmail.com',
      password: 'zaid123',
      plainPassword: 'zaid123',
      phone: '+92 300 7654321',
      role: 'admin',
      isCreator: true,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80'
    });

    console.log('[Seed]: Admins created successfully.');

    // 2. Exhibitors (Corporate & Tech Giants)
    console.log('[Seed]: Creating Exhibitor Accounts & Profiles...');
    const exhibitorUsers = await User.create([
      {
        name: 'Elena Rostova',
        email: 'elena@novatech.io',
        password: 'ExhibitorPassword123!',
        plainPassword: 'ExhibitorPassword123!',
        phone: '+92 321 4328765',
        role: 'exhibitor',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80'
      },
      {
        name: 'Asif Pir (Systems Ltd)',
        email: 'asif.pir@systemsltd.com',
        password: 'ExhibitorPassword123!',
        plainPassword: 'ExhibitorPassword123!',
        phone: '+92 300 5551234',
        role: 'exhibitor',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80'
      },
      {
        name: 'Salim Ghauri (NetSol)',
        email: 'salim.ghauri@netsol.com',
        password: 'ExhibitorPassword123!',
        plainPassword: 'ExhibitorPassword123!',
        phone: '+92 333 8765432',
        role: 'exhibitor',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=250&q=80'
      },
      {
        name: 'Dr. Khalid Mehmood (Getz Pharma)',
        email: 'khalid.m@getzpharma.com',
        password: 'ExhibitorPassword123!',
        plainPassword: 'ExhibitorPassword123!',
        phone: '+92 301 9871234',
        role: 'exhibitor',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80'
      },
      {
        name: 'Tariq Al-Karam',
        email: 'tariq@alkaramtextiles.com',
        password: 'ExhibitorPassword123!',
        plainPassword: 'ExhibitorPassword123!',
        phone: '+92 345 6543210',
        role: 'exhibitor',
        avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=250&q=80'
      }
    ]);

    const exhibitors = await Exhibitor.create([
      {
        user: exhibitorUsers[0]._id,
        companyName: 'NovaTech Robotics & AI',
        category: 'Technology & AI',
        logo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=250&q=80',
        description: 'Pioneering humanoid automation, industrial collaborative robotics, and enterprise generative intelligence solutions.',
        website: 'https://novatech.io',
        contactEmail: 'contact@novatech.io',
        contactPhone: '+92 321 4328765',
        address: 'Arfa Software Technology Park, Ferozepur Road, Lahore'
      },
      {
        user: exhibitorUsers[1]._id,
        companyName: 'Systems Limited Pakistan',
        category: 'Technology & AI',
        logo: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=250&q=80',
        description: 'Global IT & digital engineering leader providing cloud infrastructure, enterprise ERP, and financial services software.',
        website: 'https://systemsltd.com',
        contactEmail: 'asif.pir@systemsltd.com',
        contactPhone: '+92 300 5551234',
        address: 'Systems Campus, E-1 Sehjpal Road, DHA Phase VIII, Lahore'
      },
      {
        user: exhibitorUsers[2]._id,
        companyName: 'NetSol Technologies',
        category: 'Technology & AI',
        logo: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=250&q=80',
        description: 'NASDAQ-listed fintech and asset finance software provider empowering global banking enterprises.',
        website: 'https://netsoltech.com',
        contactEmail: 'salim.ghauri@netsol.com',
        contactPhone: '+92 333 8765432',
        address: 'NetSol IT Village, Ring Road, Lahore'
      },
      {
        user: exhibitorUsers[3]._id,
        companyName: 'Getz Pharma Pakistan',
        category: 'Healthcare & Medical',
        logo: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=250&q=80',
        description: 'WHO Prequalified pharmaceutical company manufacturing essential oncology, cardiology, and antiviral medicines.',
        website: 'https://getzpharma.com',
        contactEmail: 'khalid.m@getzpharma.com',
        contactPhone: '+92 301 9871234',
        address: '29-30/27, Korangi Industrial Area, Karachi'
      },
      {
        user: exhibitorUsers[4]._id,
        companyName: 'Al-Karam Textile Mills',
        category: 'Fashion & Retail',
        logo: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=250&q=80',
        description: 'Composite textile conglomerate exporting luxury apparel, jacquard linens, and technical industrial yarn worldwide.',
        website: 'https://alkaram.com',
        contactEmail: 'tariq@alkaramtextiles.com',
        contactPhone: '+92 345 6543210',
        address: 'Landhi Industrial Area, Karachi'
      }
    ]);

    // 3. Create 22 Comprehensive Expos
    console.log('[Seed]: Creating 22 Pakistani and Regional Expos...');
    const createdExpos = [];

    for (let i = 0; i < EXPO_DEFINITIONS.length; i++) {
      const def = EXPO_DEFINITIONS[i];
      const startDate = new Date(Date.now() + def.daysFromNow * 24 * 60 * 60 * 1000);
      const endDate = new Date(startDate.getTime() + def.durationDays * 24 * 60 * 60 * 1000);
      const regDeadline = new Date(startDate.getTime() - 2 * 24 * 60 * 60 * 1000);

      const expoDoc = await Expo.create({
        title: def.title,
        description: def.description,
        category: def.category,
        theme: def.theme,
        startDate,
        endDate,
        startTime: '09:00',
        endTime: '18:00',
        venue: def.venue,
        city: def.city,
        country: def.country,
        bannerImage: def.bannerImage,
        registrationDeadline: regDeadline,
        maxAttendees: def.maxAttendees,
        currentAttendeesCount: 0,
        status: i < 18 ? 'published' : 'ongoing',
        organizer: creatorHassan._id
      });
      createdExpos.push(expoDoc);
    }
    console.log(`[Seed]: Successfully created ${createdExpos.length} Expos.`);

    // 4. Generate Interactive Floor Plan Booths for each Expo (24 booths per expo = 528 booths total)
    console.log('[Seed]: Generating Floor Plan Booths for all 22 expos (528 booths total)...');
    const boothCategories = [
      { cat: 'Standard', size: '10x10 ft', price: 1500 },
      { cat: 'Premium', size: '15x15 ft', price: 2500 },
      { cat: 'Corner', size: '12x12 ft', price: 2000 },
      { cat: 'Island', size: '20x20 ft', price: 4500 }
    ];

    const allBooths = [];
    for (const expo of createdExpos) {
      for (let r = 1; r <= 4; r++) {
        for (let c = 1; c <= 6; c++) {
          const boothIndex = (r - 1) * 6 + c;
          const catConfig = boothCategories[boothIndex % boothCategories.length];
          allBooths.push({
            expo: expo._id,
            boothNumber: `B-${r}${c}`,
            category: catConfig.cat,
            size: catConfig.size,
            price: catConfig.price,
            location: `Hall ${((r % 2) + 1)} - Section ${String.fromCharCode(64 + c)}`,
            gridRow: r,
            gridCol: c,
            status: 'available'
          });
        }
      }
    }
    const insertedBooths = await Booth.insertMany(allBooths);
    console.log(`[Seed]: Created ${insertedBooths.length} interactive floor plan booths.`);

    // Allocate sample booths to our exhibitors for the first 3 expos
    for (let i = 0; i < exhibitors.length; i++) {
      const boothToReserve = insertedBooths[i];
      if (boothToReserve) {
        boothToReserve.status = 'reserved';
        boothToReserve.assignedExhibitor = exhibitors[i]._id;
        boothToReserve.assignedUser = exhibitorUsers[i]._id;
        await boothToReserve.save();

        await BoothReservation.create({
          expo: boothToReserve.expo,
          booth: boothToReserve._id,
          exhibitor: exhibitors[i]._id,
          user: exhibitorUsers[i]._id,
          status: 'approved',
          paymentStatus: 'paid',
          price: boothToReserve.price
        });
      }
    }

    // 5. Create Keynote Sessions & Workshops for Expos
    console.log('[Seed]: Generating Keynote Sessions & Agendas...');
    const sessionTopics = [
      { title: 'Generative AI & Enterprise LLMs: The Pakistan Opportunity', speaker: 'Dr. Yasar Ayaz (Chairman NCAI)', venue: 'Auditorium Hall A', category: 'Keynote' },
      { title: 'Electric Mobility & Next-Gen Battery Charging Grid', speaker: 'Engr. Farhan Lodhi', venue: 'Convention Hall B', category: 'Workshop' },
      { title: 'Cyber Defense & Zero Trust Security in Modern Banking', speaker: 'Col. (R) Tariq Niazi', venue: 'Cyber Hall 1', category: 'Keynote' },
      { title: 'Scaling Software Exports to $10 Billion: Road to 2030', speaker: 'Asif Pir (CEO Systems Ltd)', venue: 'Grand Ballroom', category: 'Panel' },
      { title: 'AgroTech Precision Farming: Drones & Drip Automation', speaker: 'Dr. Shahzad Basra', venue: 'Green Hall', category: 'Workshop' },
      { title: 'Fintech Revolution: Raast, Open APIs, and Digital Lending', speaker: 'Naveed Sherwani', venue: 'Fintech Theatre', category: 'Keynote' }
    ];

    const createdSessions = [];
    for (let i = 0; i < createdExpos.length; i++) {
      const expo = createdExpos[i];
      const topic1 = sessionTopics[i % sessionTopics.length];
      const topic2 = sessionTopics[(i + 1) % sessionTopics.length];

      const s1 = await Session.create({
        expo: expo._id,
        title: topic1.title,
        description: `Deep-dive keynote session and panel debate addressing strategic developments at ${expo.title}.`,
        speakerName: topic1.speaker,
        speakerBio: 'Renowned industry veteran and keynote speaker in South Asia.',
        date: new Date(expo.startDate.getTime() + 1 * 24 * 60 * 60 * 1000),
        startTime: '10:30',
        endTime: '12:00',
        venue: topic1.venue,
        category: topic1.category,
        maxParticipants: 250,
        currentParticipantsCount: 0
      });

      const s2 = await Session.create({
        expo: expo._id,
        title: topic2.title,
        description: `Interactive hands-on technical workshop and breakout session.`,
        speakerName: topic2.speaker,
        speakerBio: 'Specialist practitioner with over 15 years of field experience.',
        date: new Date(expo.startDate.getTime() + 2 * 24 * 60 * 60 * 1000),
        startTime: '14:00',
        endTime: '15:30',
        venue: topic2.venue,
        category: topic2.category,
        maxParticipants: 180,
        currentParticipantsCount: 0
      });

      createdSessions.push(s1, s2);
    }
    console.log(`[Seed]: Created ${createdSessions.length} Keynote Sessions across all expos.`);

    // 6. Generate 220 Authentic Pakistani Attendees
    console.log('[Seed]: Generating 220 Authentic Pakistani Attendees with Full Credentials...');
    const attendeeUsersPayload = [];
    const plainPasswordsList = [
      'PakPass123!', 'Lahore2026!', 'Karachi786!', 'Islamabad2026!',
      'PeshawarPass!', 'MultanSweet!', 'Sialkot2026!', 'Faisalabad786!',
      'PakDigital2026!', 'StarAttendee123!'
    ];

    for (let i = 0; i < 220; i++) {
      const fn = PAK_FIRST_NAMES[i % PAK_FIRST_NAMES.length];
      const ln = PAK_LAST_NAMES[(i * 3 + 7) % PAK_LAST_NAMES.length];
      const fullName = `${fn} ${ln}`;
      const email = `${fn.toLowerCase()}.${ln.toLowerCase()}${i + 1}@gmail.com`;
      const pass = plainPasswordsList[i % plainPasswordsList.length];
      const avatar = PAK_AVATARS[i % PAK_AVATARS.length];

      // Pakistani Mobile Codes: 0300, 0321, 0333, 0345, 0312
      const networkCodes = ['300', '301', '321', '333', '345', '312'];
      const code = networkCodes[i % networkCodes.length];
      const numSuffix = String(1000000 + i * 3791).slice(0, 7);
      const phone = `+92 ${code} ${numSuffix}`;

      // Distribute creation time over the last 30 days
      const daysAgo = (i % 28);
      const createdAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);

      attendeeUsersPayload.push({
        name: fullName,
        email,
        password: pass,
        plainPassword: pass,
        phone,
        role: 'attendee',
        avatar,
        createdAt,
        updatedAt: createdAt
      });
    }

    const createdAttendees = await User.create(attendeeUsersPayload);
    console.log(`[Seed]: Successfully created ${createdAttendees.length} Pakistani Attendees in MongoDB.`);

    // 7. Register Attendees for Expos (Digital Passes & Unique Tickets)
    console.log('[Seed]: Issuing Digital Passes & Unique Tickets for Attendees...');
    const registrationDocs = [];
    const sessionRegistrationDocs = [];

    for (let i = 0; i < createdAttendees.length; i++) {
      const attendee = createdAttendees[i];

      // Each attendee registers for 1 to 2 expos
      const primaryExpo = createdExpos[i % createdExpos.length];
      const ticketNum1 = `TK-PK-${2026000 + i * 2 + 1}`;

      registrationDocs.push({
        expo: primaryExpo._id,
        attendee: attendee._id,
        ticketNumber: ticketNum1,
        status: 'confirmed',
        notes: 'Standard Digital QR Pass - Access to Exhibition Floors & Keynotes',
        createdAt: attendee.createdAt
      });

      // Also register for a session
      const matchedSession = createdSessions[i % createdSessions.length];
      sessionRegistrationDocs.push({
        session: matchedSession._id,
        expo: matchedSession.expo,
        attendee: attendee._id,
        createdAt: attendee.createdAt
      });

      // Optionally register for a second expo every alternate user
      if (i % 2 === 0) {
        const secondaryExpo = createdExpos[(i + 3) % createdExpos.length];
        const ticketNum2 = `TK-PK-${2026000 + i * 2 + 2}`;
        registrationDocs.push({
          expo: secondaryExpo._id,
          attendee: attendee._id,
          ticketNumber: ticketNum2,
          status: 'confirmed',
          notes: 'VIP Delegate Pass - Priority Seating',
          createdAt: attendee.createdAt
        });
      }
    }

    await AttendeeRegistration.insertMany(registrationDocs);
    await SessionRegistration.insertMany(sessionRegistrationDocs);

    // Update attendee counts on expos
    for (const expo of createdExpos) {
      const count = await AttendeeRegistration.countDocuments({ expo: expo._id });
      expo.currentAttendeesCount = count;
      await expo.save();
    }
    console.log(`[Seed]: Issued ${registrationDocs.length} Digital Passes across all expos.`);

    // 8. Generate Real-time Login Logs with Pakistani IPs
    console.log('[Seed]: Generating realistic login audit trail logs...');
    const loginLogs = [];
    const pakIps = [
      '182.180.12.45', '39.40.16.89', '119.160.22.101', '202.163.45.67',
      '182.185.78.23', '39.50.112.5', '111.92.14.88', '203.99.184.2'
    ];

    for (let i = 0; i < 40; i++) {
      const att = createdAttendees[i];
      loginLogs.push({
        user: att._id,
        name: att.name,
        email: att.email,
        role: 'attendee',
        status: 'success',
        ipAddress: pakIps[i % pakIps.length],
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0',
        failureReason: '',
        createdAt: new Date(Date.now() - (i % 5) * 60 * 60 * 1000)
      });
    }

    // Add Admin logins
    loginLogs.push({
      user: creatorHassan._id,
      name: creatorHassan.name,
      email: creatorHassan.email,
      role: 'admin',
      status: 'success',
      ipAddress: '182.180.1.1',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Edge/130.0',
      failureReason: '',
      createdAt: new Date()
    });

    loginLogs.push({
      user: creatorZaid._id,
      name: creatorZaid.name,
      email: creatorZaid.email,
      role: 'admin',
      status: 'success',
      ipAddress: '39.40.1.2',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/130.0',
      failureReason: '',
      createdAt: new Date()
    });

    await LoginLog.insertMany(loginLogs);

    // 9. Generate Star Ratings & Feedback
    console.log('[Seed]: Creating Attendee Ratings & Reviews...');
    const feedbackList = [
      { rating: 5, message: 'MashAllah bohat shandaar expo thi! Networking ka bohat zabardast moka mila.', expo: createdExpos[0]._id, user: createdAttendees[0]._id },
      { rating: 5, message: 'World-class organization at Expo Centre Lahore. Keynotes were very insightful.', expo: createdExpos[0]._id, user: createdAttendees[1]._id },
      { rating: 4, message: 'Very well arranged. Registration digital QR process was completely seamless.', expo: createdExpos[1]._id, user: createdAttendees[2]._id },
      { rating: 5, message: 'Bohat behtareen event! Pak-China centre me intizaamat aala darjay ke thay.', expo: createdExpos[2]._id, user: createdAttendees[3]._id },
      { rating: 5, message: 'Top-tier technology exhibition for Pakistani IT exporters and startups.', expo: createdExpos[0]._id, user: createdAttendees[4]._id },
      { rating: 4, message: 'Great sessions on Solar Power & Microgrids. Learned a lot.', expo: createdExpos[4]._id, user: createdAttendees[5]._id }
    ];
    await Feedback.insertMany(feedbackList);

    console.log('\n======================================================');
    console.log('PAKISTANI ENTERPRISE DATA SEEDED SUCCESSFULLY!');
    console.log('======================================================');
    console.log(`✅ Total Expos Created:      ${createdExpos.length} Expos across Pakistan`);
    console.log(`✅ Total Attendees Created:  ${createdAttendees.length} Pakistani Attendees`);
    console.log(`✅ Total Digital Passes:     ${registrationDocs.length} Confirmed Tickets`);
    console.log(`✅ Total Floor Plan Booths:  ${insertedBooths.length} Interactive Booths`);
    console.log('------------------------------------------------------');
    console.log('👑 SOLE SYSTEM ADMINISTRATORS:');
    console.log('1. Admin Hassan:   hassan@gmail.com | Password: hassan123');
    console.log('2. Admin Zaid:     zaid@gmail.com   | Password: zaid123');
    console.log('------------------------------------------------------');
    console.log(`Sample Attendee 1: ${createdAttendees[0].email} | Password: ${createdAttendees[0].plainPassword}`);
    console.log(`Sample Attendee 2: ${createdAttendees[1].email} | Password: ${createdAttendees[1].plainPassword}`);
    console.log('======================================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Seed Error:', error);
    process.exit(1);
  }
}

seedPakistaniEnterpriseData();
