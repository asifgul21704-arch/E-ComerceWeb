import { Router, Request, Response } from 'express';
import { db, AddressDoc } from '../db';
import { verifyToken } from '../middleware/auth';

const router = Router();

router.use(verifyToken);

// GET /api/user/profile
router.get('/profile', (req: Request, res: Response) => {
  const user = db.users.find((u) => u.id === req.user?.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }
  const { passwordHash: _, ...safeUser } = user;
  return res.json({ success: true, data: safeUser });
});

// PUT /api/user/profile
router.put('/profile', (req: Request, res: Response) => {
  const user = db.users.find((u) => u.id === req.user?.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  const { name, phone, avatar, statusText, bio } = req.body;
  if (name) user.name = name.trim();
  if (phone !== undefined) user.phone = phone.trim();
  if (avatar) user.avatar = avatar;
  if (statusText !== undefined) user.statusText = statusText.trim();
  if (bio !== undefined) user.bio = bio.trim();

  user.updatedAt = new Date().toISOString();
  db.persist();

  const { passwordHash: _, ...safeUser } = user;
  return res.json({ success: true, message: 'Profile updated successfully!', data: safeUser });
});

// GET /api/user/addresses
router.get('/addresses', (req: Request, res: Response) => {
  const user = db.users.find((u) => u.id === req.user?.id);
  return res.json({ success: true, data: user?.addresses || [] });
});

// POST /api/user/addresses
router.post('/addresses', (req: Request, res: Response) => {
  const user = db.users.find((u) => u.id === req.user?.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  const { title, name, phone, street, city, state, zipCode, country, isDefault } = req.body;
  if (!street || !city || !zipCode) {
    return res.status(400).json({ success: false, message: 'Street, city, and postal code are required' });
  }

  if (isDefault) {
    user.addresses.forEach((a) => (a.isDefault = false));
  }

  const newAddress: AddressDoc = {
    id: `addr-${Date.now()}`,
    title: title?.trim() || 'Home',
    name: name?.trim() || user.name,
    phone: phone?.trim() || user.phone || '',
    street: street.trim(),
    city: city.trim(),
    state: state?.trim() || '',
    zipCode: zipCode.trim(),
    country: country?.trim() || 'United States',
    isDefault: isDefault ?? user.addresses.length === 0,
  };

  user.addresses.push(newAddress);
  db.persist();

  return res.status(201).json({ success: true, message: 'Address added', data: newAddress });
});

// PUT /api/user/addresses/:id
router.put('/addresses/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const user = db.users.find((u) => u.id === req.user?.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  const addrIndex = user.addresses.findIndex((a) => a.id === id);
  if (addrIndex === -1) {
    return res.status(404).json({ success: false, message: 'Address not found' });
  }

  const { title, name, phone, street, city, state, zipCode, country, isDefault } = req.body;

  if (isDefault) {
    user.addresses.forEach((a) => (a.isDefault = false));
  }

  user.addresses[addrIndex] = {
    ...user.addresses[addrIndex],
    title: title?.trim() ?? user.addresses[addrIndex].title,
    name: name?.trim() ?? user.addresses[addrIndex].name,
    phone: phone?.trim() ?? user.addresses[addrIndex].phone,
    street: street?.trim() ?? user.addresses[addrIndex].street,
    city: city?.trim() ?? user.addresses[addrIndex].city,
    state: state?.trim() ?? user.addresses[addrIndex].state,
    zipCode: zipCode?.trim() ?? user.addresses[addrIndex].zipCode,
    country: country?.trim() ?? user.addresses[addrIndex].country,
    isDefault: isDefault ?? user.addresses[addrIndex].isDefault,
  };

  db.persist();
  return res.json({ success: true, message: 'Address updated', data: user.addresses[addrIndex] });
});

// DELETE /api/user/addresses/:id
router.delete('/addresses/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const user = db.users.find((u) => u.id === req.user?.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  user.addresses = user.addresses.filter((a) => a.id !== id);
  db.persist();

  return res.json({ success: true, message: 'Address removed successfully' });
});

// GET /api/user/wishlist
router.get('/wishlist', (req: Request, res: Response) => {
  const user = db.users.find((u) => u.id === req.user?.id);
  const ids = user?.wishlistProductIds || [];
  const products = db.products.filter((p) => ids.includes(p.id) && p.isActive);
  return res.json({ success: true, data: products });
});

// POST /api/user/wishlist/toggle
router.post('/wishlist/toggle', (req: Request, res: Response) => {
  const { productId } = req.body;
  const user = db.users.find((u) => u.id === req.user?.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  if (!user.wishlistProductIds) {
    user.wishlistProductIds = [];
  }

  const index = user.wishlistProductIds.indexOf(productId);
  let isSaved = false;

  if (index > -1) {
    user.wishlistProductIds.splice(index, 1);
    isSaved = false;
  } else {
    user.wishlistProductIds.push(productId);
    isSaved = true;
  }

  db.persist();

  return res.json({
    success: true,
    isSaved,
    wishlistProductIds: user.wishlistProductIds,
    message: isSaved ? 'Added to wishlist' : 'Removed from wishlist',
  });
});

export default router;
