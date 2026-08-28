import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { db, UserDoc } from '../db';

const JWT_SECRET = process.env.JWT_SECRET || 'luxemart_jwt_secret_production_key_98273';

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role: 'customer' | 'admin';
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export const generateToken = (user: UserDoc): string => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
};

export const verifyToken = (req: Request, res: Response, next: NextFunction) => {
  try {
    let token: string | undefined;

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please login to continue.',
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET) as AuthenticatedUser;
    
    // Check if user still exists and is active in DB
    const userInDb = db.users.find((u) => u.id === decoded.id && u.isActive !== false);
    if (!userInDb) {
      return res.status(401).json({
        success: false,
        message: 'User account not found or has been disabled.',
      });
    }

    req.user = {
      id: userInDb.id,
      email: userInDb.email,
      name: userInDb.name,
      role: userInDb.role,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired session token. Please login again.',
    });
  }
};

export const optionalAuth = (req: Request, res: Response, next: NextFunction) => {
  try {
    let token: string | undefined;

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (token) {
      const decoded = jwt.verify(token, JWT_SECRET) as AuthenticatedUser;
      const userInDb = db.users.find((u) => u.id === decoded.id && u.isActive !== false);
      if (userInDb) {
        req.user = {
          id: userInDb.id,
          email: userInDb.email,
          name: userInDb.name,
          role: userInDb.role,
        };
      }
    }
  } catch {
    // Ignore invalid tokens for optional auth
  }
  next();
};

export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Please login with your administrator account.',
    });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access Denied. Administrator credentials required to access this resource.',
    });
  }

  next();
};
