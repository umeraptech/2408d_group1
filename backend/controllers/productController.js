const Product = require('../models/Product');
const Exhibitor = require('../models/Exhibitor');

// @desc    Get products by exhibitor
// @route   GET /api/products?exhibitorId=...
// @access  Public
exports.getProducts = async (req, res, next) => {
  try {
    const { exhibitorId, featured } = req.query;
    const query = {};

    if (exhibitorId) query.exhibitor = exhibitorId;
    if (featured === 'true') query.isFeatured = true;

    const products = await Product.find(query).populate('exhibitor', 'companyName category logo');

    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create product (Exhibitor)
// @route   POST /api/products
// @access  Private (Exhibitor)
exports.createProduct = async (req, res, next) => {
  try {
    const exhibitor = await Exhibitor.findOne({ user: req.user.id });
    if (!exhibitor) {
      return res.status(400).json({ success: false, message: 'Exhibitor profile not found' });
    }

    const { name, description, category, price, currency, isFeatured } = req.body;

    const images = [];
    if (req.files && req.files.length > 0) {
      req.files.forEach((file) => {
        images.push(`/uploads/${file.filename}`);
      });
    }

    const product = await Product.create({
      exhibitor: exhibitor._id,
      name,
      description: description || '',
      category: category || 'General',
      price: price ? parseFloat(price) : 0,
      currency: currency || 'USD',
      images,
      isFeatured: isFeatured === 'true' || isFeatured === true
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private (Exhibitor)
exports.updateProduct = async (req, res, next) => {
  try {
    const exhibitor = await Exhibitor.findOne({ user: req.user.id });
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    if (req.user.role !== 'admin' && (!exhibitor || product.exhibitor.toString() !== exhibitor._id.toString())) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this product' });
    }

    const updateData = { ...req.body };
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map((f) => `/uploads/${f.filename}`);
      updateData.images = [...(product.images || []), ...newImages];
    }

    const updated = await Product.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private (Exhibitor)
exports.deleteProduct = async (req, res, next) => {
  try {
    const exhibitor = await Exhibitor.findOne({ user: req.user.id });
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    if (req.user.role !== 'admin' && (!exhibitor || product.exhibitor.toString() !== exhibitor._id.toString())) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this product' });
    }

    await Product.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
