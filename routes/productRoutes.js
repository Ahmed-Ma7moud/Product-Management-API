const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authorize } = require('../middlewares/authMiddleware');
const productValidationSchema = require('../validation/porductSchema');
const paginationSchema = require('../validation/paginationSchema');
const validate = require('../middlewares/validate');
const cacheMiddleware = require('../middlewares/cacheMiddleware');

router.get('/', authorize('user', 'admin'), validate(paginationSchema, 'query'), productController.getProducts);
router.get('/stats', authorize('admin'), cacheMiddleware, productController.getProductStats);
router.get('/:id', authorize('user', 'admin'), productController.getProductById);
router.post('/', authorize('admin'), validate(productValidationSchema.createSchema, 'body'), productController.createProduct);
router.put('/:id', authorize('admin'), validate(productValidationSchema.updateSchema, 'body'), productController.updateProduct);
router.delete('/:id', authorize('admin'), productController.deleteProduct);
module.exports = router;