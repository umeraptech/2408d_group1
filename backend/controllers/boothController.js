const Booth = require('../models/Booth');
const BoothReservation = require('../models/BoothReservation');
const ExhibitorApplication = require('../models/ExhibitorApplication');
const Exhibitor = require('../models/Exhibitor');
const Notification = require('../models/Notification');
const { getIO } = require('../socket');

// @desc    Get all booths for an expo (floor plan data)
// @route   GET /api/booths?expoId=...
// @access  Public
exports.getBoothsByExpo = async (req, res, next) => {
  try {
    const { expoId } = req.query;

    if (!expoId) {
      return res.status(400).json({ success: false, message: 'Expo ID query parameter is required' });
    }

    const booths = await Booth.find({ expo: expoId })
      .populate({
        path: 'assignedExhibitor',
        select: 'companyName category logo website contactEmail contactPhone description'
      })
      .sort({ gridRow: 1, gridCol: 1, boothNumber: 1 });

    res.status(200).json({
      success: true,
      count: booths.length,
      data: booths
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single booth
// @route   GET /api/booths/:id
// @access  Public
exports.getBoothById = async (req, res, next) => {
  try {
    const booth = await Booth.findById(req.params.id)
      .populate('expo', 'title venue city startDate endDate')
      .populate('assignedExhibitor')
      .populate('assignedUser', 'name email');

    if (!booth) {
      return res.status(404).json({ success: false, message: 'Booth not found' });
    }

    res.status(200).json({ success: true, data: booth });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a single booth
// @route   POST /api/booths
// @access  Private (Admin)
exports.createBooth = async (req, res, next) => {
  try {
    const { expo, boothNumber, category, size, price, location, gridRow, gridCol, status } = req.body;

    const existing = await Booth.findOne({ expo, boothNumber });
    if (existing) {
      return res.status(400).json({ success: false, message: `Booth ${boothNumber} already exists in this expo` });
    }

    const booth = await Booth.create({
      expo,
      boothNumber,
      category: category || 'Standard',
      size: size || '10x10 ft',
      price: price || 500,
      location: location || 'Main Hall',
      gridRow: gridRow || 1,
      gridCol: gridCol || 1,
      status: status || 'available'
    });

    res.status(201).json({
      success: true,
      message: 'Booth created successfully',
      data: booth
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Batch generate booths for an expo floor plan
// @route   POST /api/booths/batch
// @access  Private (Admin)
exports.createBatchBooths = async (req, res, next) => {
  try {
    const { expoId, rows = 4, cols = 6, prefix = 'B', basePrice = 500 } = req.body;

    if (!expoId) {
      return res.status(400).json({ success: false, message: 'Expo ID is required' });
    }

    const newBooths = [];
    let count = 1;

    for (let r = 1; r <= rows; r++) {
      for (let c = 1; c <= cols; c++) {
        const boothNumber = `${prefix}-${count.toString().padStart(2, '0')}`;
        // Corner or Premium categories
        const isCorner = (r === 1 || r === rows) && (c === 1 || c === cols);
        const category = isCorner ? 'Corner' : (r === 2 && (c === 3 || c === 4)) ? 'Island' : (c === 1 || c === cols) ? 'Premium' : 'Standard';
        const price = category === 'Island' ? basePrice * 2 : category === 'Premium' ? Math.round(basePrice * 1.5) : category === 'Corner' ? Math.round(basePrice * 1.3) : basePrice;

        newBooths.push({
          expo: expoId,
          boothNumber,
          category,
          size: category === 'Island' ? '20x20 ft' : '10x10 ft',
          price,
          location: `Hall Zone ${String.fromCharCode(64 + r)}`,
          gridRow: r,
          gridCol: c,
          status: 'available'
        });
        count++;
      }
    }

    // Insert only if not existing
    const created = [];
    for (const b of newBooths) {
      const exists = await Booth.findOne({ expo: expoId, boothNumber: b.boothNumber });
      if (!exists) {
        const item = await Booth.create(b);
        created.push(item);
      }
    }

    res.status(201).json({
      success: true,
      message: `Batch created ${created.length} booth spaces`,
      data: created
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update booth
// @route   PUT /api/booths/:id
// @access  Private (Admin)
exports.updateBooth = async (req, res, next) => {
  try {
    const booth = await Booth.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('assignedExhibitor');

    if (!booth) {
      return res.status(404).json({ success: false, message: 'Booth not found' });
    }

    // Broadcast update
    try {
      const io = getIO();
      if (io) {
        io.to(`expo:${booth.expo}`).emit('booth:updated', booth);
      }
    } catch (e) {
      console.warn('Socket emit error:', e.message);
    }

    res.status(200).json({
      success: true,
      message: 'Booth updated successfully',
      data: booth
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete booth
// @route   DELETE /api/booths/:id
// @access  Private (Admin)
exports.deleteBooth = async (req, res, next) => {
  try {
    const booth = await Booth.findById(req.params.id);

    if (!booth) {
      return res.status(404).json({ success: false, message: 'Booth not found' });
    }

    if (booth.status !== 'available' && booth.assignedExhibitor) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete a booth that is currently assigned or reserved. Please unassign it first.'
      });
    }

    await Booth.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Booth deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reserve booth (Exhibitor) - ATOMIC CONCURRENCY SAFE
// @route   POST /api/booths/:id/reserve
// @access  Private (Exhibitor)
exports.reserveBooth = async (req, res, next) => {
  try {
    const boothId = req.params.id;

    const exhibitor = await Exhibitor.findOne({ user: req.user.id });
    if (!exhibitor) {
      return res.status(400).json({ success: false, message: 'Exhibitor profile not found' });
    }

    const targetBooth = await Booth.findById(boothId);
    if (!targetBooth) {
      return res.status(404).json({ success: false, message: 'Booth not found' });
    }

    // Verify exhibitor application is approved for this expo
    const application = await ExhibitorApplication.findOne({
      expo: targetBooth.expo,
      exhibitor: exhibitor._id,
      status: 'approved'
    });

    if (!application) {
      return res.status(403).json({
        success: false,
        message: 'You must have an approved application for this expo before you can reserve a booth space.'
      });
    }

    // Check if exhibitor already has a booth reserved in this expo
    const alreadyReserved = await Booth.findOne({
      expo: targetBooth.expo,
      assignedExhibitor: exhibitor._id
    });

    if (alreadyReserved) {
      return res.status(400).json({
        success: false,
        message: `Your company already has booth ${alreadyReserved.boothNumber} reserved for this expo.`
      });
    }

    // ATOMIC conditional update: only update if status is strictly 'available'
    const updatedBooth = await Booth.findOneAndUpdate(
      { _id: boothId, status: 'available' },
      {
        status: 'reserved',
        assignedExhibitor: exhibitor._id,
        assignedUser: req.user.id,
        reservationNotes: `Reserved by ${exhibitor.companyName}`
      },
      { new: true }
    ).populate('assignedExhibitor');

    if (!updatedBooth) {
      return res.status(409).json({
        success: false,
        message: 'This booth was just reserved or is no longer available. Please choose another booth.'
      });
    }

    // Create reservation record
    await BoothReservation.create({
      booth: updatedBooth._id,
      expo: updatedBooth.expo,
      exhibitor: exhibitor._id,
      user: req.user.id,
      price: updatedBooth.price,
      status: 'approved',
      paymentStatus: 'paid',
      notes: `Reserved online by ${req.user.name}`
    });

    // Create Notification
    await Notification.create({
      recipient: req.user.id,
      title: 'Booth Reserved Successfully',
      message: `You have successfully reserved booth ${updatedBooth.boothNumber} (${updatedBooth.size}) for the expo.`,
      type: 'booth',
      link: `/dashboard/booths?expoId=${updatedBooth.expo}`
    });

    // Real-time broadcast floor plan update to everyone in the expo room
    try {
      const io = getIO();
      if (io) {
        io.to(`expo:${updatedBooth.expo}`).emit('booth:updated', updatedBooth);
      }
    } catch (e) {
      console.warn('Socket broadcast error:', e.message);
    }

    res.status(200).json({
      success: true,
      message: `Booth ${updatedBooth.boothNumber} reserved successfully!`,
      data: updatedBooth
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Assign booth to exhibitor (Admin)
// @route   POST /api/booths/:id/assign
// @access  Private (Admin)
exports.assignBooth = async (req, res, next) => {
  try {
    const { exhibitorId, status = 'occupied' } = req.body;

    const exhibitor = await Exhibitor.findById(exhibitorId).populate('user');
    if (!exhibitor) {
      return res.status(404).json({ success: false, message: 'Exhibitor not found' });
    }

    const booth = await Booth.findByIdAndUpdate(
      req.params.id,
      {
        status,
        assignedExhibitor: exhibitor._id,
        assignedUser: exhibitor.user ? exhibitor.user._id : null
      },
      { new: true }
    ).populate('assignedExhibitor');

    if (!booth) {
      return res.status(404).json({ success: false, message: 'Booth not found' });
    }

    // Notify exhibitor
    if (exhibitor.user) {
      await Notification.create({
        recipient: exhibitor.user._id,
        title: 'Booth Assigned by Organizer',
        message: `You have been assigned to booth ${booth.boothNumber} by the expo organizer.`,
        type: 'booth',
        link: `/dashboard/booths?expoId=${booth.expo}`
      });
    }

    // Broadcast floor plan update
    try {
      const io = getIO();
      if (io) {
        io.to(`expo:${booth.expo}`).emit('booth:updated', booth);
      }
    } catch (e) {
      console.warn('Socket broadcast error:', e.message);
    }

    res.status(200).json({
      success: true,
      message: `Booth ${booth.boothNumber} assigned to ${exhibitor.companyName}`,
      data: booth
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel booth reservation (Admin or Exhibitor)
// @route   POST /api/booths/:id/cancel
// @access  Private
exports.cancelBoothReservation = async (req, res, next) => {
  try {
    const booth = await Booth.findById(req.params.id);

    if (!booth) {
      return res.status(404).json({ success: false, message: 'Booth not found' });
    }

    // Authorization check: either admin or the assigned exhibitor user
    if (req.user.role !== 'admin' && (!booth.assignedUser || booth.assignedUser.toString() !== req.user.id)) {
      return res.status(403).json({ success: false, message: 'You are not authorized to cancel this booth reservation' });
    }

    const prevExhibitor = booth.assignedExhibitor;
    const prevUser = booth.assignedUser;

    booth.status = 'available';
    booth.assignedExhibitor = null;
    booth.assignedUser = null;
    booth.reservationNotes = '';
    await booth.save();

    // Update reservation record status
    if (prevExhibitor) {
      await BoothReservation.updateMany(
        { booth: booth._id, exhibitor: prevExhibitor, status: 'approved' },
        { status: 'cancelled' }
      );
    }

    if (prevUser && req.user.role === 'admin') {
      await Notification.create({
        recipient: prevUser,
        title: 'Booth Reservation Cancelled',
        message: `Your reservation for booth ${booth.boothNumber} has been cancelled by the event admin.`,
        type: 'booth'
      });
    }

    // Broadcast floor plan update
    try {
      const io = getIO();
      if (io) {
        io.to(`expo:${booth.expo}`).emit('booth:updated', booth);
      }
    } catch (e) {
      console.warn('Socket broadcast error:', e.message);
    }

    res.status(200).json({
      success: true,
      message: `Booth ${booth.boothNumber} is now available`,
      data: booth
    });
  } catch (error) {
    next(error);
  }
};
