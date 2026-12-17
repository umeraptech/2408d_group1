const Exhibitor = require('../models/Exhibitor');
const Product = require('../models/Product');
const Staff = require('../models/Staff');
const Booth = require('../models/Booth');

// @desc    Get all exhibitors (directory)
// @route   GET /api/exhibitors
// @access  Public
exports.getExhibitors = async (req, res, next) => {
  try {
    const { category, search, page = 1, limit = 12 } = req.query;
    const query = { status: 'active' };

    if (category && category !== 'all') {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { companyName: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Exhibitor.countDocuments(query);
    const exhibitors = await Exhibitor.find(query)
      .populate('user', 'name email phone avatar')
      .sort({ companyName: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      count: exhibitors.length,
      data: exhibitors
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single exhibitor profile
// @route   GET /api/exhibitors/:id
// @access  Public
exports.getExhibitorById = async (req, res, next) => {
  try {
    const exhibitor = await Exhibitor.findById(req.params.id).populate('user', 'name email phone avatar');

    if (!exhibitor) {
      return res.status(404).json({ success: false, message: 'Exhibitor profile not found' });
    }

    const products = await Product.find({ exhibitor: exhibitor._id });
    const staff = await Staff.find({ exhibitor: exhibitor._id });
    const booths = await Booth.find({ assignedExhibitor: exhibitor._id }).populate('expo', 'title startDate endDate venue');

    res.status(200).json({
      success: true,
      data: {
        ...exhibitor.toObject(),
        products,
        staff,
        booths
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged in exhibitor profile
// @route   GET /api/exhibitors/me/profile
// @access  Private (Exhibitor)
exports.getProfile = async (req, res, next) => {
  try {
    let exhibitor = await Exhibitor.findOne({ user: req.user.id }).populate('user', 'name email phone avatar');

    if (!exhibitor) {
      // Auto-create if missing for exhibitor role
      exhibitor = await Exhibitor.create({
        user: req.user.id,
        companyName: `${req.user.name}'s Company`,
        contactEmail: req.user.email,
        contactPhone: req.user.phone || ''
      });
    }

    res.status(200).json({
      success: true,
      data: exhibitor
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update exhibitor profile
// @route   PUT /api/exhibitors/profile
// @access  Private (Exhibitor)
exports.updateProfile = async (req, res, next) => {
  try {
    const { companyName, description, category, website, contactEmail, contactPhone, address } = req.body;

    const updateData = {};
    if (companyName) updateData.companyName = companyName;
    if (description !== undefined) updateData.description = description;
    if (category) updateData.category = category;
    if (website !== undefined) updateData.website = website;
    if (contactEmail) updateData.contactEmail = contactEmail;
    if (contactPhone !== undefined) updateData.contactPhone = contactPhone;
    if (address !== undefined) updateData.address = address;

    if (req.file) {
      updateData.logo = `/uploads/${req.file.filename}`;
    }

    const exhibitor = await Exhibitor.findOneAndUpdate(
      { user: req.user.id },
      updateData,
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Exhibitor profile updated successfully',
      data: exhibitor
    });
  } catch (error) {
    next(error);
  }
};
