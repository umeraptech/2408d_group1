const express = require('express');
const router = express.Router();
const {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', getProducts);

router.post('/', protect, authorize('exhibitor'), upload.array('images', 5), createProduct);
router.put('/:id', protect, authorize('exhibitor', 'admin'), upload.array('images', 5), updateProduct);
router.delete('/:id', protect, authorize('exhibitor', 'admin'), deleteProduct);

module.exports = router;
