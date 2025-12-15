const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authorize } = require('../middlewares/authMiddleware');

router.get('/', authorize('user', 'admin'), productController.getProducts);
router.get('/stats', authorize('admin'), productController.getProductStats);
router.get('/:id', authorize('user', 'admin'), productController.getProductById);
router.post('/', authorize('admin'), productController.createProduct);
router.put('/:id', authorize('admin'), productController.updateProduct);
router.delete('/:id', authorize('admin'), productController.deleteProduct);
module.exports = router;