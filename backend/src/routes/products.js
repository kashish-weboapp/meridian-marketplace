import { Router } from 'express';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';

const router = Router();
router.get('/', async (req, res, next) => {
  try {
    const { q, category, page = 1, limit = 24 } = req.query;
    const filter = {};
    if (category) filter.category = new RegExp(`^${String(category).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    if (q) filter.$text = { $search: String(q).slice(0, 100) };
    const safeLimit = Math.min(Math.max(Number(limit) || 24, 1), 60);
    const safePage = Math.max(Number(page) || 1, 1);
    const [products, total] = await Promise.all([
      Product.find(filter).populate('seller', 'name').sort({ createdAt: -1 }).skip((safePage - 1) * safeLimit).limit(safeLimit),
      Product.countDocuments(filter)
    ]);
    res.json({ products, page: safePage, pages: Math.ceil(total / safeLimit), total });
  } catch (error) { next(error); }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Product not found' });
    const product = await Product.findById(req.params.id).populate('seller', 'name');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ product });
  } catch (error) { next(error); }
});

router.post('/', requireAuth, allowRoles('seller', 'admin'), async (req, res, next) => {
  try {
    const { name, description, category, price, stock, imageUrl = '' } = req.body;
    if (!name?.trim() || !description?.trim() || !category?.trim() || !Number.isFinite(Number(price)) || Number(price) < 0 || !Number.isInteger(Number(stock)) || Number(stock) < 0) {
      return res.status(400).json({ message: 'Provide product name, description, category, valid price, and whole-number stock' });
    }
    const product = await Product.create({ name, description, category, price: Number(price), stock: Number(stock), imageUrl, seller: req.user.id });
    res.status(201).json({ product });
  } catch (error) { next(error); }
});

router.patch('/:id', requireAuth, allowRoles('seller', 'admin'), async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (req.user.role !== 'admin' && product.seller.toString() !== req.user.id) return res.status(403).json({ message: 'You can only edit your own products' });
    const fields = ['name', 'description', 'category', 'price', 'stock', 'imageUrl'];
    for (const field of fields) if (req.body[field] !== undefined) product[field] = req.body[field];
    await product.save();
    res.json({ product });
  } catch (error) { next(error); }
});

router.delete('/:id', requireAuth, allowRoles('seller', 'admin'), async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (req.user.role !== 'admin' && product.seller.toString() !== req.user.id) return res.status(403).json({ message: 'You can only delete your own products' });
    await product.deleteOne();
    res.json({ message: 'Product deleted' });
  } catch (error) { next(error); }
});
export default router;
