// backend/config/permissions.js
export const ROLE_PERMISSIONS = {
  super_admin: [
    'users:read', 'users:create', 'users:update', 'users:delete',
    'dashboard:view', 'settings:manage', 'categories:read', 'categories:create', 'categories:update', 'categories:delete', 'subcategories:read', 'subcategories:create', 
    'subcategories:update', 'subcategories:delete', 'products:read', 'products:create', 'products:update', 'products:delete', 'products:write', 'orders:read', 'orders:write','creators:read', 'creators:create', 'creators:update', 'creators:delete', 
  ],
  admin: [
    'users:read', 'users:create', 'users:update',
    'dashboard:view'
  ],
  sales_person: [
    'dashboard:view', 'leads:manage'
  ]
};

