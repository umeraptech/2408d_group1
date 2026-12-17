const Staff = require('../models/Staff');
const Exhibitor = require('../models/Exhibitor');

// @desc    Get staff members
// @route   GET /api/staff?exhibitorId=...
// @access  Public
exports.getStaff = async (req, res, next) => {
  try {
    const { exhibitorId } = req.query;
    let targetExhibitor = exhibitorId;

    if (!targetExhibitor && req.user && req.user.role === 'exhibitor') {
      const ex = await Exhibitor.findOne({ user: req.user.id });
      if (ex) targetExhibitor = ex._id;
    }

    const query = targetExhibitor ? { exhibitor: targetExhibitor } : {};
    const staff = await Staff.find(query).populate('expo', 'title venue');

    res.status(200).json({
      success: true,
      count: staff.length,
      data: staff
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add staff member
// @route   POST /api/staff
// @access  Private (Exhibitor)
exports.createStaff = async (req, res, next) => {
  try {
    const exhibitor = await Exhibitor.findOne({ user: req.user.id });
    if (!exhibitor) {
      return res.status(400).json({ success: false, message: 'Exhibitor profile not found' });
    }

    const { name, email, phone, roleTitle, expo } = req.body;
    const badgeNumber = `STF-${Math.floor(1000 + Math.random() * 9000)}`;

    const member = await Staff.create({
      exhibitor: exhibitor._id,
      expo: expo || null,
      name,
      email,
      phone: phone || '',
      roleTitle: roleTitle || 'Booth Representative',
      badgeNumber
    });

    res.status(201).json({
      success: true,
      message: 'Staff member added successfully',
      data: member
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update staff member
// @route   PUT /api/staff/:id
// @access  Private (Exhibitor)
exports.updateStaff = async (req, res, next) => {
  try {
    const member = await Staff.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!member) {
      return res.status(404).json({ success: false, message: 'Staff member not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Staff member updated successfully',
      data: member
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete staff member
// @route   DELETE /api/staff/:id
// @access  Private (Exhibitor)
exports.deleteStaff = async (req, res, next) => {
  try {
    const member = await Staff.findByIdAndDelete(req.params.id);

    if (!member) {
      return res.status(404).json({ success: false, message: 'Staff member not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Staff member removed successfully'
    });
  } catch (error) {
    next(error);
  }
};
