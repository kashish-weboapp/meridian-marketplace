import { Router } from 'express';
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';

const router = Router();
router.post('/', requireAuth, allowRoles('customer', 'admin'), async (req, res, next) => {
  const reserved = [];
  try {
    const { items, shippingAddress } = req.body;
    const addressFields = ['name', 'line1', 'city', 'postalCode', 'country'];
    if (!Array.isArray(items) || items.length === 0 || !shippingAddress || addressFields.some((key) => !shippingAddress[key]?.trim())) {
      return res.status(400).json({ message: 'Add items and complete the shipping address' });
    }
    const quantities = new Map();
    for (const item of items) {
      if (!mongoose.isValidObjectId(item.productId) || !Number.isInteger(Number(item.quantity)) || Number(item.quantity) < 1) {
        return res.status(400).json({ message: 'Each item needs a valid product and positive whole-number quantity' });
      }
      quantities.set(item.productId, (quantities.get(item.productId) || 0) + Number(item.quantity));
    }
    const orderItems = [];
    for (const [productId, quantity] of quantities) {
      const product = await Product.findOneAndUpdate(
        { _id: productId, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { new: true }
      );
      if (!product) throw Object.assign(new Error('A product is unavailable or has insufficient stock'), { status: 409 });
      reserved.push({ productId, quantity });
      orderItems.push({ product: product.id, seller: product.seller, name: product.name, quantity, unitPrice: product.price });
    }
    const total = orderItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const order = await Order.create({ customer: req.user.id, items: orderItems, total, shippingAddress });
    res.status(201).json({ order });
  } catch (error) {
    await Promise.all(reserved.map(({ productId, quantity }) => Product.updateOne({ _id: productId }, { $inc: { stock: quantity } })));
    next(error);
  }
});

router.get('/mine', requireAuth, async (req, res, next) => {
  try {
    const orders = await Order.find({ customer: req.user.id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) { next(error); }
});

router.get('/seller', requireAuth, allowRoles('seller', 'admin'), async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { 'items.seller': req.user.id };
    const orders = await Order.find(filter).populate('customer', 'name email').sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) { next(error); }
});

router.patch('/:id/status', requireAuth, allowRoles('seller', 'admin'), async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['processing', 'shipped', 'delivered', 'cancelled'].includes(status)) return res.status(400).json({ message: 'Invalid order status' });
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (req.user.role !== 'admin' && !order.items.some((item) => item.seller.toString() === req.user.id)) return res.status(403).json({ message: 'This order does not contain your products' });
    order.status = status;
    await order.save();
    res.json({ order });
  } catch (error) { next(error); }
});
export default router;
