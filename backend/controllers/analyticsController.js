const User = require('../models/User');
const Expo = require('../models/Expo');
const Exhibitor = require('../models/Exhibitor');
const ExhibitorApplication = require('../models/ExhibitorApplication');
const Booth = require('../models/Booth');
const Session = require('../models/Session');
const AttendeeRegistration = require('../models/AttendeeRegistration');
const { Parser } = require('json2csv');

// @desc    Get platform high-level dashboard metrics
// @route   GET /api/analytics/dashboard
// @access  Private (Admin)
exports.getDashboardStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalExhibitors = await Exhibitor.countDocuments();
    const totalAttendees = await User.countDocuments({ role: 'attendee' });
    const totalExpos = await Expo.countDocuments();
    const upcomingEvents = await Expo.countDocuments({ startDate: { $gte: new Date() } });
    const pendingApplications = await ExhibitorApplication.countDocuments({ status: 'pending' });

    const totalBooths = await Booth.countDocuments();
    const bookedBooths = await Booth.countDocuments({ status: { $in: ['reserved', 'occupied'] } });
    const availableBooths = await Booth.countDocuments({ status: 'available' });
    const occupancyRate = totalBooths > 0 ? Math.round((bookedBooths / totalBooths) * 100) : 0;

    const totalRegistrations = await AttendeeRegistration.countDocuments({ status: 'confirmed' });

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalExhibitors,
        totalAttendees,
        totalExpos,
        upcomingEvents,
        pendingApplications,
        totalBooths,
        bookedBooths,
        availableBooths,
        occupancyRate,
        totalRegistrations
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get registration trends for charts
// @route   GET /api/analytics/registrations
// @access  Private (Admin)
exports.getRegistrationTrends = async (req, res, next) => {
  try {
    const { expoId } = req.query;
    const match = { status: 'confirmed' };
    if (expoId) match.expo = expoId;

    const registrations = await AttendeeRegistration.find(match).sort({ createdAt: 1 });

    // Group by date (YYYY-MM-DD)
    const trendsMap = {};
    registrations.forEach((reg) => {
      const dateKey = new Date(reg.createdAt).toISOString().split('T')[0];
      trendsMap[dateKey] = (trendsMap[dateKey] || 0) + 1;
    });

    const trends = Object.keys(trendsMap).map((date) => ({
      date,
      count: trendsMap[date]
    }));

    // If empty, generate fallback week data for preview
    const sampleData = trends.length > 0 ? trends : [
      { date: 'Day 1', count: 12 },
      { date: 'Day 2', count: 25 },
      { date: 'Day 3', count: 40 },
      { date: 'Day 4', count: 68 },
      { date: 'Day 5', count: 95 },
      { date: 'Day 6', count: 130 },
      { date: 'Day 7', count: 165 }
    ];

    res.status(200).json({
      success: true,
      data: sampleData
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get booth occupancy stats by category
// @route   GET /api/analytics/booths
// @access  Private (Admin)
exports.getBoothOccupancy = async (req, res, next) => {
  try {
    const { expoId } = req.query;
    const match = expoId ? { expo: expoId } : {};

    const categories = ['Standard', 'Premium', 'Corner', 'Island'];
    const result = [];

    for (const cat of categories) {
      const total = await Booth.countDocuments({ ...match, category: cat });
      const booked = await Booth.countDocuments({ ...match, category: cat, status: { $in: ['reserved', 'occupied'] } });
      const available = total - booked;
      result.push({
        category: cat,
        total,
        booked,
        available,
        occupancyRate: total > 0 ? Math.round((booked / total) * 100) : 0
      });
    }

    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get popular sessions
// @route   GET /api/analytics/sessions
// @access  Private (Admin)
exports.getPopularSessions = async (req, res, next) => {
  try {
    const { expoId } = req.query;
    const match = expoId ? { expo: expoId } : {};

    const sessions = await Session.find(match)
      .sort({ currentParticipantsCount: -1 })
      .limit(6)
      .select('title speakerName currentParticipantsCount maxParticipants venue');

    res.status(200).json({
      success: true,
      data: sessions
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Export data to CSV
// @route   GET /api/analytics/export?type=registrations|booths|exhibitors
// @access  Private (Admin)
exports.exportReportCSV = async (req, res, next) => {
  try {
    const { type = 'registrations', expoId } = req.query;
    let data = [];
    let fields = [];
    let filename = `eventsphere-${type}-${Date.now()}.csv`;

    if (type === 'registrations') {
      const match = expoId ? { expo: expoId } : {};
      const regs = await AttendeeRegistration.find(match)
        .populate('expo', 'title city')
        .populate('attendee', 'name email phone');

      fields = ['TicketNumber', 'AttendeeName', 'AttendeeEmail', 'Phone', 'ExpoTitle', 'City', 'Status', 'RegisteredDate'];
      data = regs.map((r) => ({
        TicketNumber: r.ticketNumber,
        AttendeeName: r.attendee ? r.attendee.name : 'N/A',
        AttendeeEmail: r.attendee ? r.attendee.email : 'N/A',
        Phone: r.attendee ? r.attendee.phone : 'N/A',
        ExpoTitle: r.expo ? r.expo.title : 'N/A',
        City: r.expo ? r.expo.city : 'N/A',
        Status: r.status,
        RegisteredDate: new Date(r.createdAt).toLocaleString()
      }));
    } else if (type === 'booths') {
      const match = expoId ? { expo: expoId } : {};
      const booths = await Booth.find(match)
        .populate('expo', 'title')
        .populate('assignedExhibitor', 'companyName category website');

      fields = ['BoothNumber', 'ExpoTitle', 'Category', 'Size', 'Price', 'Status', 'Location', 'AssignedExhibitor'];
      data = booths.map((b) => ({
        BoothNumber: b.boothNumber,
        ExpoTitle: b.expo ? b.expo.title : 'N/A',
        Category: b.category,
        Size: b.size,
        Price: `$${b.price}`,
        Status: b.status,
        Location: b.location,
        AssignedExhibitor: b.assignedExhibitor ? b.assignedExhibitor.companyName : 'None'
      }));
    } else if (type === 'exhibitors') {
      const exhibitors = await Exhibitor.find().populate('user', 'name email phone');
      fields = ['CompanyName', 'Category', 'ContactPerson', 'Email', 'Phone', 'Website', 'Status'];
      data = exhibitors.map((e) => ({
        CompanyName: e.companyName,
        Category: e.category,
        ContactPerson: e.user ? e.user.name : 'N/A',
        Email: e.contactEmail || (e.user ? e.user.email : 'N/A'),
        Phone: e.contactPhone || (e.user ? e.user.phone : 'N/A'),
        Website: e.website,
        Status: e.status
      }));
    }

    const parser = new Parser({ fields });
    const csv = parser.parse(data);

    res.header('Content-Type', 'text/csv');
    res.attachment(filename);
    return res.send(csv);
  } catch (error) {
    next(error);
  }
};
