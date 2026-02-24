import { z } from 'zod';
import { insertProductSchema, insertContactSchema, products, users, contacts, siteSettings } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/login' as const,
      input: z.object({
        username: z.string(),
        password: z.string(),
      }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      }
    },
    logout: {
      method: 'POST' as const,
      path: '/api/logout' as const,
      responses: {
        200: z.void(),
      }
    },
    user: {
      method: 'GET' as const,
      path: '/api/user' as const,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      }
    }
  },
  users: {
    list: {
      method: 'GET' as const,
      path: '/api/users' as const,
      responses: {
        200: z.array(z.custom<typeof users.$inferSelect>()),
        401: errorSchemas.unauthorized,
      }
    },
    invite: {
      method: 'POST' as const,
      path: '/api/users/invite' as const,
      input: z.object({
        email: z.string().email(),
        username: z.string().min(1),
        role: z.enum(['admin', 'client', 'viewer']),
      }),
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      }
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/users/:id' as const,
      responses: {
        204: z.void(),
        401: errorSchemas.unauthorized,
      }
    }
  },
  products: {
    list: {
      method: 'GET' as const,
      path: '/api/products' as const,
      responses: {
        200: z.array(z.custom<typeof products.$inferSelect>()),
      }
    },
    get: {
      method: 'GET' as const,
      path: '/api/products/:id' as const,
      responses: {
        200: z.custom<typeof products.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    },
    create: {
      method: 'POST' as const,
      path: '/api/products' as const,
      input: insertProductSchema,
      responses: {
        201: z.custom<typeof products.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      }
    },
    update: {
      method: 'PUT' as const,
      path: '/api/products/:id' as const,
      input: insertProductSchema.partial(),
      responses: {
        200: z.custom<typeof products.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      }
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/products/:id' as const,
      responses: {
        204: z.void(),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      }
    }
  },
  contacts: {
    create: {
      method: 'POST' as const,
      path: '/api/contacts' as const,
      input: insertContactSchema,
      responses: {
        201: z.custom<typeof contacts.$inferSelect>(),
        400: errorSchemas.validation,
      }
    },
    list: {
      method: 'GET' as const,
      path: '/api/contacts' as const,
      responses: {
        200: z.array(z.custom<typeof contacts.$inferSelect>()),
        401: errorSchemas.unauthorized,
      }
    }
  },
  settings: {
    list: {
      method: 'GET' as const,
      path: '/api/settings' as const,
      responses: {
        200: z.array(z.custom<typeof siteSettings.$inferSelect>()),
        401: errorSchemas.unauthorized,
      }
    },
    upsert: {
      method: 'PUT' as const,
      path: '/api/settings' as const,
      input: z.object({
        key: z.string(),
        value: z.string(),
      }),
      responses: {
        200: z.custom<typeof siteSettings.$inferSelect>(),
        401: errorSchemas.unauthorized,
      }
    }
  },
  forgotPassword: {
    method: 'POST' as const,
    path: '/api/forgot-password' as const,
    input: z.object({
      email: z.string().email(),
    }),
    responses: {
      200: z.object({ message: z.string() }),
      400: z.object({ message: z.string() }),
    }
  },
  resetPassword: {
    method: 'POST' as const,
    path: '/api/reset-password' as const,
    input: z.object({
      token: z.string(),
      password: z.string().min(6),
    }),
    responses: {
      200: z.object({ message: z.string() }),
      400: z.object({ message: z.string() }),
    }
  },
  uploads: {
    create: {
      method: 'POST' as const,
      path: '/api/uploads' as const,
      responses: {
        201: z.object({
          url: z.string()
        }),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type ProductInput = z.infer<typeof api.products.create.input>;
export type ProductUpdateInput = z.infer<typeof api.products.update.input>;
export type ProductResponse = z.infer<typeof api.products.create.responses[201]>;
export type ContactInput = z.infer<typeof api.contacts.create.input>;
