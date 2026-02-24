import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { db } from "./db";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";
import { api } from "@shared/routes";
import { z } from "zod";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import crypto from "crypto";
import util from "util";
import multer from "multer";
import path from "path";
import fs from "fs";
import express from "express";

const scrypt = util.promisify(crypto.scrypt);

async function hashPassword(password: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  const buf = (await scrypt(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scrypt(supplied, salt, 64)) as Buffer;
  return crypto.timingSafeEqual(hashedBuf, suppliedBuf);
}

// ============================================
// MIDDLEWARE HELPERS
// To customize: Adjust role checks per client needs
// ============================================
function requireAuth(req: any, res: any, next: any) {
  if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
  next();
}

function requireRole(...roles: string[]) {
  return (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    if (!roles.includes((req.user as any).role)) return res.status(403).json({ message: "Forbidden" });
    next();
  };
}

const upload = multer({ dest: 'uploads/' });

async function sendEmail(to: string, subject: string, text: string, html?: string) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log(`[Email] SMTP not configured. Would send to ${to}: ${subject}`);
    return false;
  }
  try {
    const nodemailer = await import('nodemailer');
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to,
      subject,
      text,
      html,
    });
    console.log(`[Email] Sent to ${to}: ${subject}`);
    return true;
  } catch (e) {
    console.error('[Email] Failed to send:', e);
    return false;
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.use(session({
    secret: process.env.SESSION_SECRET || 'super-secret-key-123',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 }
  }));

  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(new LocalStrategy(async (username, password, done) => {
    try {
      const user = await storage.getUserByUsername(username);
      if (!user || !(await comparePasswords(password, user.password))) {
        return done(null, false, { message: "Invalid credentials" });
      }
      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }));

  passport.serializeUser((user: any, done) => done(null, user.id));
  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });

  if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads');
  }
  app.use('/uploads', express.static('uploads'));

  // ============================================
  // AUTH ROUTES
  // ============================================
  app.post(api.auth.login.path, passport.authenticate('local'), (req, res) => {
    res.status(200).json(req.user);
  });

  app.post(api.auth.logout.path, (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.sendStatus(200);
    });
  });

  app.get(api.auth.user.path, (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    res.json(req.user);
  });

  // ============================================
  // USER MANAGEMENT ROUTES (Admin only)
  // Admin can invite users by email and manage roles
  // ============================================
  app.get(api.users.list.path, requireRole('admin'), async (req, res) => {
    const allUsers = await storage.getUsers();
    const safeUsers = allUsers.map(u => ({ ...u, password: '' }));
    res.json(safeUsers);
  });

  app.post(api.users.invite.path, requireRole('admin'), async (req, res) => {
    try {
      const input = api.users.invite.input.parse(req.body);
      const existing = await storage.getUserByUsername(input.username);
      if (existing) {
        return res.status(400).json({ message: "Username already exists" });
      }
      const tempPassword = crypto.randomBytes(8).toString('hex');
      const user = await storage.createUser({
        username: input.username,
        email: input.email,
        password: await hashPassword(tempPassword),
        role: input.role,
      });

      const emailSent = await sendEmail(
        input.email,
        'You have been invited to the admin panel',
        `Hello ${input.username},\n\nYou have been invited to join the admin panel.\n\nYour login credentials:\nUsername: ${input.username}\nTemporary Password: ${tempPassword}\n\nPlease log in and change your password.\n\nBest regards,\nThe Team`,
        `<h2>Welcome, ${input.username}!</h2><p>You have been invited to join the admin panel.</p><p><strong>Username:</strong> ${input.username}<br/><strong>Temporary Password:</strong> ${tempPassword}</p><p>Please log in and change your password as soon as possible.</p>`
      );

      res.status(201).json({ ...user, tempPassword, emailSent, password: '' });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      } else {
        res.status(500).json({ message: "Internal Error" });
      }
    }
  });

  app.delete(api.users.delete.path, requireRole('admin'), async (req, res) => {
    const userId = Number(req.params.id);
    if (userId === (req.user as any).id) {
      return res.status(400).json({ message: "Cannot delete yourself" });
    }
    await storage.deleteUser(userId);
    res.sendStatus(204);
  });

  // ============================================
  // PRODUCT ROUTES
  // ============================================
  app.get(api.products.list.path, async (req, res) => {
    res.json(await storage.getProducts());
  });

  app.get(api.products.get.path, async (req, res) => {
    const p = await storage.getProduct(Number(req.params.id));
    if (!p) return res.status(404).json({ message: "Not found" });
    res.json(p);
  });

  app.post(api.products.create.path, requireRole('admin'), async (req, res) => {
    try {
      const bodySchema = api.products.create.input.extend({
        price: z.coerce.number()
      });
      const input = bodySchema.parse(req.body);
      const product = await storage.createProduct(input);
      res.status(201).json(product);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      } else {
        res.status(500).json({ message: "Internal Error" });
      }
    }
  });

  app.put(api.products.update.path, requireRole('admin'), async (req, res) => {
    try {
      const bodySchema = api.products.update.input.extend({
        price: z.coerce.number().optional()
      });
      const input = bodySchema.parse(req.body);
      const product = await storage.updateProduct(Number(req.params.id), input);
      res.status(200).json(product);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      } else {
        res.status(500).json({ message: "Internal Error" });
      }
    }
  });

  app.delete(api.products.delete.path, requireRole('admin'), async (req, res) => {
    await storage.deleteProduct(Number(req.params.id));
    res.sendStatus(204);
  });

  // ============================================
  // CONTACT ROUTES
  // To customize: Add webhook URL for Zoho CRM or email service
  // Set CONTACT_WEBHOOK_URL and/or CONTACT_EMAIL env variables
  // ============================================
  app.post(api.contacts.create.path, async (req, res) => {
    try {
      const input = api.contacts.create.input.parse(req.body);
      const contact = await storage.createContact(input);

      // Optional: Forward to webhook (Zoho CRM, Zapier, etc.)
      const webhookUrl = process.env.CONTACT_WEBHOOK_URL;
      if (webhookUrl) {
        try {
          await fetch(webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(input),
          });
        } catch (e) {
          console.error('Webhook delivery failed:', e);
        }
      }

      const contactEmail = process.env.CONTACT_EMAIL;
      if (contactEmail) {
        await sendEmail(
          contactEmail,
          `New Contact: ${input.name}`,
          `Name: ${input.name}\nEmail: ${input.email}\nPhone: ${input.phone || 'N/A'}\n\n${input.message}`
        );
      }

      res.status(201).json(contact);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      } else {
        res.status(500).json({ message: "Internal Error" });
      }
    }
  });

  app.get(api.contacts.list.path, requireRole('admin'), async (req, res) => {
    res.json(await storage.getContacts());
  });

  // ============================================
  // SITE SETTINGS ROUTES (Admin only)
  // Used for the admin settings/checklist page
  // ============================================
  app.get(api.settings.list.path, requireRole('admin'), async (req, res) => {
    res.json(await storage.getSettings());
  });

  app.put(api.settings.upsert.path, requireRole('admin'), async (req, res) => {
    try {
      const input = api.settings.upsert.input.parse(req.body);
      const setting = await storage.upsertSetting(input);
      res.json(setting);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal Error" });
      }
    }
  });

  // ============================================
  // FORGOT PASSWORD / RESET PASSWORD ROUTES
  // ============================================
  app.post(api.forgotPassword.path, async (req, res) => {
    try {
      const { email } = api.forgotPassword.input.parse(req.body);
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.json({ message: "If an account with that email exists, a reset link has been sent." });
      }
      const token = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
      await storage.createPasswordResetToken(user.id, token, expiresAt);

      const resetUrl = `${req.protocol}://${req.get('host')}/admin/reset-password?token=${token}`;
      const emailSent = await sendEmail(
        email,
        'Password Reset Request',
        `Hello ${user.username},\n\nYou requested a password reset. Click the link below to set a new password:\n\n${resetUrl}\n\nThis link expires in 1 hour.\n\nIf you didn't request this, please ignore this email.`,
        `<h2>Password Reset</h2><p>Hello ${user.username},</p><p>You requested a password reset. Click the link below to set a new password:</p><p><a href="${resetUrl}" style="background:#6366f1;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block">Reset Password</a></p><p>This link expires in 1 hour.</p><p>If you didn't request this, please ignore this email.</p>`
      );

      if (!emailSent) {
        return res.json({ message: "If an account with that email exists, a reset link has been sent.", token });
      }
      res.json({ message: "If an account with that email exists, a reset link has been sent." });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal Error" });
      }
    }
  });

  app.post(api.resetPassword.path, async (req, res) => {
    try {
      const { token, password } = api.resetPassword.input.parse(req.body);
      const resetToken = await storage.getValidResetToken(token);
      if (!resetToken) {
        return res.status(400).json({ message: "Invalid or expired reset token" });
      }
      const hashedPassword = await hashPassword(password);
      await storage.updateUserPassword(resetToken.userId, hashedPassword);
      await storage.markTokenUsed(resetToken.id);
      res.json({ message: "Password has been reset successfully" });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal Error" });
      }
    }
  });

  // ============================================
  // FILE UPLOAD ROUTE
  // ============================================
  app.post(api.uploads.create.path, requireAuth, upload.single('file'), (req, res) => {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });
    const url = `/uploads/${req.file.filename}`;
    res.status(201).json({ url });
  });

  // Seed database on startup
  seedDatabase().catch(console.error);

  return httpServer;
}

async function seedDatabase() {
  const existAdmin = await storage.getUserByUsername('admin');
  if (!existAdmin) {
    const scryptFn = util.promisify(crypto.scrypt);
    const salt = crypto.randomBytes(16).toString("hex");
    const buf = (await scryptFn('password123', salt, 64)) as Buffer;
    const hashedPassword = `${buf.toString("hex")}.${salt}`;
    await storage.createUser({
      username: 'admin',
      email: 'admin@agency.com',
      password: hashedPassword,
      role: 'admin'
    });
    console.log("Seeded default admin user (admin/password123)");
  } else if (!existAdmin.email) {
    await db.update(users).set({ email: 'admin@agency.com' }).where(eq(users.id, existAdmin.id));
    console.log("Updated admin user with default email");
  }

  const prods = await storage.getProducts();
  if (prods.length === 0) {
    await storage.createProduct({
      name: "{{SERVICE_NAME_1}}",
      description: "{{SERVICE_DESCRIPTION_1}} - A fast, responsive marketing site built to convert.",
      price: 150000,
      category: "Web Development",
      imageUrl: null
    });
    await storage.createProduct({
      name: "{{SERVICE_NAME_2}}",
      description: "{{SERVICE_DESCRIPTION_2}} - Full-featured platform with custom integrations.",
      price: 350000,
      category: "Web Development",
      imageUrl: null
    });
    await storage.createProduct({
      name: "{{SERVICE_NAME_3}}",
      description: "{{SERVICE_DESCRIPTION_3}} - Improve your search rankings and drive organic traffic.",
      price: 50000,
      category: "Marketing",
      imageUrl: null
    });
    console.log("Seeded placeholder products.");
  }
}
