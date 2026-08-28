import { Router, Request, Response } from 'express';
import { db, OrderDoc, AddressDoc } from '../db';
import { verifyToken } from '../middleware/auth';

const router = Router();

// All order routes require authentication
router.use(verifyToken);

// POST /api/orders (Place Order)
router.post('/', (req: Request, res: Response) => {
  try {
    const {
      items,
      shippingAddress,
      paymentMethod = 'card',
      couponCode,
    } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Order must contain at least one product' });
    }

    if (!shippingAddress || !shippingAddress.street || !shippingAddress.city || !shippingAddress.zipCode) {
      return res.status(400).json({ success: false, message: 'Complete shipping address is required' });
    }

    const user = db.users.find((u) => u.id === req.user?.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    let subtotal = 0;
    const validatedItems: OrderDoc['items'] = [];

    for (const item of items) {
      const product = db.products.find((p) => p.id === item.productId || p.id === item.id);
      if (!product || !product.isActive) {
        return res.status(400).json({
          success: false,
          message: `Product "${item.name || 'Unknown'}" is currently unavailable.`,
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for "${product.name}". Only ${product.stock} left in stock.`,
        });
      }

      const unitPrice = product.salePrice ?? product.price;
      subtotal += unitPrice * item.quantity;

      validatedItems.push({
        productId: product.id,
        name: product.name,
        price: unitPrice,
        quantity: item.quantity,
        image: product.images[0] || item.image || '',
        size: item.selectedSize || item.size,
        color: item.selectedColor || item.color,
      });

      // Deduct inventory stock and increment sold count
      product.stock = Math.max(0, product.stock - item.quantity);
      product.soldQuantity = (product.soldQuantity || 0) + item.quantity;
      product.updatedAt = new Date().toISOString();
    }

    // Shipping calculation (free if subtotal > $150, else $15)
    const shippingFee = subtotal > 150 ? 0 : 15.0;

    // Coupon discount logic
    let discountAmount = 0;
    if (couponCode) {
      const coupon = db.coupons.find(
        (c) => c.code.toUpperCase() === couponCode.trim().toUpperCase() && c.isActive
      );
      if (coupon && subtotal >= coupon.minOrderAmount) {
        if (coupon.discountType === 'percentage') {
          discountAmount = (subtotal * coupon.discountValue) / 100;
          if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
            discountAmount = coupon.maxDiscount;
          }
        } else {
          discountAmount = coupon.discountValue;
        }
        coupon.usedCount = (coupon.usedCount || 0) + 1;
      }
    }

    const total = Math.max(0, subtotal + shippingFee - discountAmount);
    const randomSuffix = Math.floor(10000 + Math.random() * 90000);
    const orderNumber = `LX-${randomSuffix}`;

    const newOrder: OrderDoc = {
      id: `ord-${Date.now()}`,
      orderNumber,
      userId: user.id,
      customerName: shippingAddress.name || user.name,
      customerEmail: user.email,
      customerPhone: shippingAddress.phone || user.phone,
      items: validatedItems,
      shippingAddress: shippingAddress as AddressDoc,
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
      orderStatus: 'Confirmed',
      subtotal: Number(subtotal.toFixed(2)),
      shippingFee: Number(shippingFee.toFixed(2)),
      discountAmount: Number(discountAmount.toFixed(2)),
      couponCode: couponCode || undefined,
      total: Number(total.toFixed(2)),
      trackingNumber: `TRK-US-${Math.floor(1000000 + Math.random() * 9000000)}`,
      timeline: [
        {
          status: 'Order Placed',
          date: new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }),
          note: paymentMethod === 'cod' ? 'Payment due on delivery' : 'Payment confirmed via secure gateway',
        },
        {
          status: 'Confirmed',
          date: new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }),
          note: 'Order validated & sent to fulfillment center',
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.orders.unshift(newOrder);
    db.persist();

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully.',
      data: newOrder,
    });
  } catch (error) {
    console.error('Error creating order:', error);
    return res.status(500).json({ success: false, message: 'Failed to place order' });
  }
});

// GET /api/orders/my-orders
router.get('/my-orders', (req: Request, res: Response) => {
  const userOrders = db.orders.filter((o) => o.userId === req.user?.id);
  return res.json({
    success: true,
    data: userOrders,
  });
});

// GET /api/orders/my-orders/:id
router.get('/my-orders/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const order = db.orders.find(
    (o) => (o.id === id || o.orderNumber === id) && o.userId === req.user?.id
  );

  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }

  return res.json({
    success: true,
    data: order,
  });
});

export default router;
