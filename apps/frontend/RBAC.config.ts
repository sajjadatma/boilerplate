// Permission enum values aligned with Prisma schema
export const Permission = {
    // User Management
    MANAGE_USERS: 'MANAGE_USERS',
    VIEW_USERS: 'VIEW_USERS',
    CREATE_USER: 'CREATE_USER',
    UPDATE_USER: 'UPDATE_USER',
    DELETE_USER: 'DELETE_USER',

    // Content Management (consolidated from Trips, Blogs, Destinations, Activities, Pickup/Drops)
    CREATE_CONTENT: 'CREATE_CONTENT',
    VIEW_CONTENT: 'VIEW_CONTENT',
    EDIT_CONTENT: 'EDIT_CONTENT',
    DELETE_CONTENT: 'DELETE_CONTENT',

    // Category Management
    CREATE_CATEGORY: 'CREATE_CATEGORY',
    VIEW_CATEGORIES: 'VIEW_CATEGORIES',
    EDIT_CATEGORY: 'EDIT_CATEGORY',
    DELETE_CATEGORY: 'DELETE_CATEGORY',

    // Media Management
    UPLOAD_MEDIA: 'UPLOAD_MEDIA',
    MANAGE_MEDIA: 'MANAGE_MEDIA',
    VIEW_MEDIA: 'VIEW_MEDIA',

    // Client/Lead Management
    VIEW_LEADS: 'VIEW_LEADS',
    EDIT_LEAD: 'EDIT_LEAD',
    DELETE_LEAD: 'DELETE_LEAD',
    VIEW_ENQUIRIES: 'VIEW_ENQUIRIES',
    DELETE_ENQUIRY: 'DELETE_ENQUIRY',
    REPLY_ENQUIRY: 'REPLY_ENQUIRY',

    // Financial/Order Management (consolidated from Bookings and Payments)
    VIEW_ORDERS: 'VIEW_ORDERS',
    EDIT_ORDER: 'EDIT_ORDER',
    DELETE_ORDER: 'DELETE_ORDER',
    VIEW_PAYMENTS: 'VIEW_PAYMENTS',
    EDIT_PAYMENT: 'EDIT_PAYMENT',
    DELETE_PAYMENT: 'DELETE_PAYMENT',

    // Profile Management
    VIEW_PROFILE: 'VIEW_PROFILE',
    EDIT_PROFILE: 'EDIT_PROFILE',

    // Settings Management
    MANAGE_SETTINGS: 'MANAGE_SETTINGS',
    VIEW_SETTINGS: 'VIEW_SETTINGS',

    // Analytics & Reports
    VIEW_ANALYTICS: 'VIEW_ANALYTICS',
    EXPORT_DATA: 'EXPORT_DATA',

    // System Administration
    BULK_OPERATIONS: 'BULK_OPERATIONS',
    MANAGE_SYSTEM: 'MANAGE_SYSTEM',
} as const;

export type PermissionType = (typeof Permission)[keyof typeof Permission];

export const ALL_PERMISSIONS: PermissionType[] = [
    // User Management
    Permission.MANAGE_USERS,
    Permission.VIEW_USERS,
    Permission.CREATE_USER,
    Permission.UPDATE_USER,
    Permission.DELETE_USER,

    // Content Management
    Permission.CREATE_CONTENT,
    Permission.VIEW_CONTENT,
    Permission.EDIT_CONTENT,
    Permission.DELETE_CONTENT,

    // Category Management
    Permission.CREATE_CATEGORY,
    Permission.VIEW_CATEGORIES,
    Permission.EDIT_CATEGORY,
    Permission.DELETE_CATEGORY,

    // Media Management
    Permission.UPLOAD_MEDIA,
    Permission.MANAGE_MEDIA,
    Permission.VIEW_MEDIA,

    // Client/Lead Management
    Permission.VIEW_LEADS,
    Permission.EDIT_LEAD,
    Permission.DELETE_LEAD,
    Permission.VIEW_ENQUIRIES,
    Permission.DELETE_ENQUIRY,
    Permission.REPLY_ENQUIRY,

    // Financial/Order Management
    Permission.VIEW_ORDERS,
    Permission.EDIT_ORDER,
    Permission.DELETE_ORDER,
    Permission.VIEW_PAYMENTS,
    Permission.EDIT_PAYMENT,
    Permission.DELETE_PAYMENT,

    // Profile Management
    Permission.VIEW_PROFILE,
    Permission.EDIT_PROFILE,

    // Settings Management
    Permission.MANAGE_SETTINGS,
    Permission.VIEW_SETTINGS,

    // Analytics & Reports
    Permission.VIEW_ANALYTICS,
    Permission.EXPORT_DATA,

    // System Administration
    Permission.BULK_OPERATIONS,
    Permission.MANAGE_SYSTEM,
];

// Role enum values aligned with Prisma schema
export const Role = {
    SUPER_ADMIN: 'SUPER_ADMIN',
    ADMIN: 'ADMIN',
    MANAGER: 'MANAGER',
    USER: 'USER',
    GUEST: 'GUEST',
} as const;

export type RoleType = (typeof Role)[keyof typeof Role];

export const ROLE_PERMISSIONS: Record<RoleType, PermissionType[]> = {
    [Role.SUPER_ADMIN]: [
        // User Management
        Permission.MANAGE_USERS,
        Permission.VIEW_USERS,
        Permission.CREATE_USER,
        Permission.UPDATE_USER,
        Permission.DELETE_USER,

        // Content Management
        Permission.CREATE_CONTENT,
        Permission.VIEW_CONTENT,
        Permission.EDIT_CONTENT,
        Permission.DELETE_CONTENT,

        // Category Management
        Permission.CREATE_CATEGORY,
        Permission.VIEW_CATEGORIES,
        Permission.EDIT_CATEGORY,
        Permission.DELETE_CATEGORY,

        // Media Management
        Permission.UPLOAD_MEDIA,
        Permission.MANAGE_MEDIA,
        Permission.VIEW_MEDIA,

        // Client/Lead Management
        Permission.VIEW_LEADS,
        Permission.EDIT_LEAD,
        Permission.DELETE_LEAD,
        Permission.VIEW_ENQUIRIES,
        Permission.DELETE_ENQUIRY,
        Permission.REPLY_ENQUIRY,

        // Financial/Order Management
        Permission.VIEW_ORDERS,
        Permission.EDIT_ORDER,
        Permission.DELETE_ORDER,
        Permission.VIEW_PAYMENTS,
        Permission.EDIT_PAYMENT,
        Permission.DELETE_PAYMENT,

        // Profile Management
        Permission.VIEW_PROFILE,
        Permission.EDIT_PROFILE,

        // Settings Management
        Permission.MANAGE_SETTINGS,
        Permission.VIEW_SETTINGS,

        // Analytics & Reports
        Permission.VIEW_ANALYTICS,
        Permission.EXPORT_DATA,

        // System Administration
        Permission.BULK_OPERATIONS,
        Permission.MANAGE_SYSTEM,
    ],

    [Role.ADMIN]: [
        Permission.MANAGE_USERS,
        Permission.VIEW_USERS,
        Permission.CREATE_USER,
        Permission.UPDATE_USER,
        Permission.DELETE_USER,

        Permission.CREATE_CONTENT,
        Permission.VIEW_CONTENT,
        Permission.EDIT_CONTENT,
        Permission.DELETE_CONTENT,

        Permission.CREATE_CATEGORY,
        Permission.VIEW_CATEGORIES,
        Permission.EDIT_CATEGORY,
        Permission.DELETE_CATEGORY,

        Permission.UPLOAD_MEDIA,
        Permission.MANAGE_MEDIA,
        Permission.VIEW_MEDIA,

        Permission.VIEW_LEADS,
        Permission.EDIT_LEAD,
        Permission.DELETE_LEAD,
        Permission.VIEW_ENQUIRIES,
        Permission.DELETE_ENQUIRY,
        Permission.REPLY_ENQUIRY,

        Permission.VIEW_ORDERS,
        Permission.EDIT_ORDER,
        Permission.VIEW_PAYMENTS,
        Permission.EDIT_PAYMENT,

        Permission.VIEW_PROFILE,
        Permission.EDIT_PROFILE,

        Permission.VIEW_SETTINGS,
        Permission.VIEW_ANALYTICS,
        Permission.EXPORT_DATA,
        Permission.BULK_OPERATIONS,
    ],

    [Role.MANAGER]: [
        Permission.VIEW_USERS,

        Permission.CREATE_CONTENT,
        Permission.VIEW_CONTENT,
        Permission.EDIT_CONTENT,
        Permission.DELETE_CONTENT,

        Permission.CREATE_CATEGORY,
        Permission.VIEW_CATEGORIES,
        Permission.EDIT_CATEGORY,
        Permission.DELETE_CATEGORY,

        Permission.UPLOAD_MEDIA,
        Permission.MANAGE_MEDIA,
        Permission.VIEW_MEDIA,

        Permission.VIEW_LEADS,
        Permission.EDIT_LEAD,
        Permission.VIEW_ENQUIRIES,
        Permission.REPLY_ENQUIRY,

        Permission.VIEW_ORDERS,
        Permission.VIEW_PAYMENTS,

        Permission.VIEW_PROFILE,
        Permission.EDIT_PROFILE,

        Permission.VIEW_ANALYTICS,
    ],

    [Role.USER]: [
        Permission.VIEW_CONTENT,
        Permission.VIEW_PROFILE,
        Permission.EDIT_PROFILE,
    ],

    [Role.GUEST]: [Permission.VIEW_CONTENT],
};

export const PERMISSION_GROUPS = {
    USER_MANAGEMENT: [
        Permission.MANAGE_USERS,
        Permission.VIEW_USERS,
        Permission.CREATE_USER,
        Permission.UPDATE_USER,
        Permission.DELETE_USER,
    ],
    CONTENT_MANAGEMENT: [
        Permission.CREATE_CONTENT,
        Permission.VIEW_CONTENT,
        Permission.EDIT_CONTENT,
        Permission.DELETE_CONTENT,
    ],
    CATEGORY_MANAGEMENT: [
        Permission.CREATE_CATEGORY,
        Permission.VIEW_CATEGORIES,
        Permission.EDIT_CATEGORY,
        Permission.DELETE_CATEGORY,
    ],
    MEDIA_MANAGEMENT: [
        Permission.UPLOAD_MEDIA,
        Permission.MANAGE_MEDIA,
        Permission.VIEW_MEDIA,
    ],
    CLIENT_LEAD_MANAGEMENT: [
        Permission.VIEW_LEADS,
        Permission.EDIT_LEAD,
        Permission.DELETE_LEAD,
        Permission.VIEW_ENQUIRIES,
        Permission.DELETE_ENQUIRY,
        Permission.REPLY_ENQUIRY,
    ],
    FINANCIAL_ORDER_MANAGEMENT: [
        Permission.VIEW_ORDERS,
        Permission.EDIT_ORDER,
        Permission.DELETE_ORDER,
        Permission.VIEW_PAYMENTS,
        Permission.EDIT_PAYMENT,
        Permission.DELETE_PAYMENT,
    ],
    PROFILE_MANAGEMENT: [Permission.VIEW_PROFILE, Permission.EDIT_PROFILE],
    SETTINGS_MANAGEMENT: [Permission.MANAGE_SETTINGS, Permission.VIEW_SETTINGS],
    ANALYTICS_REPORTS: [Permission.VIEW_ANALYTICS, Permission.EXPORT_DATA],
    SYSTEM_ADMINISTRATION: [
        Permission.BULK_OPERATIONS,
        Permission.MANAGE_SYSTEM,
    ],
};

export const PERMISSION_DESCRIPTIONS: Record<PermissionType, string> = {
    // User Management
    [Permission.MANAGE_USERS]: 'Full user management access',
    [Permission.VIEW_USERS]: 'View user list and details',
    [Permission.CREATE_USER]: 'Create new users',
    [Permission.UPDATE_USER]: 'Update user information',
    [Permission.DELETE_USER]: 'Delete users',

    // Content Management
    [Permission.CREATE_CONTENT]:
        'Create new content (trips, blogs, destinations, activities)',
    [Permission.VIEW_CONTENT]: 'View all content',
    [Permission.EDIT_CONTENT]: 'Edit content details',
    [Permission.DELETE_CONTENT]: 'Delete content',

    // Category Management
    [Permission.CREATE_CATEGORY]: 'Create categories',
    [Permission.VIEW_CATEGORIES]: 'View categories',
    [Permission.EDIT_CATEGORY]: 'Edit categories',
    [Permission.DELETE_CATEGORY]: 'Delete categories',

    // Media Management
    [Permission.UPLOAD_MEDIA]: 'Upload images and files',
    [Permission.MANAGE_MEDIA]: 'Manage media library',
    [Permission.VIEW_MEDIA]: 'View media library',

    // Client/Lead Management
    [Permission.VIEW_LEADS]: 'View leads',
    [Permission.EDIT_LEAD]: 'Edit/update leads',
    [Permission.DELETE_LEAD]: 'Delete leads',
    [Permission.VIEW_ENQUIRIES]: 'View enquiries',
    [Permission.DELETE_ENQUIRY]: 'Delete enquiries',
    [Permission.REPLY_ENQUIRY]: 'Reply to enquiries',

    // Financial/Order Management
    [Permission.VIEW_ORDERS]: 'View orders and bookings',
    [Permission.EDIT_ORDER]: 'Edit/update orders',
    [Permission.DELETE_ORDER]: 'Delete orders',
    [Permission.VIEW_PAYMENTS]: 'View payment records',
    [Permission.EDIT_PAYMENT]: 'Edit/update payments',
    [Permission.DELETE_PAYMENT]: 'Delete payment records',

    // Profile Management
    [Permission.VIEW_PROFILE]: 'View own profile',
    [Permission.EDIT_PROFILE]: 'Edit own profile',

    // Settings Management
    [Permission.MANAGE_SETTINGS]: 'Manage system settings',
    [Permission.VIEW_SETTINGS]: 'View system settings',

    // Analytics & Reports
    [Permission.VIEW_ANALYTICS]: 'View analytics and reports',
    [Permission.EXPORT_DATA]: 'Export data',

    // System Administration
    [Permission.BULK_OPERATIONS]: 'Perform bulk operations',
    [Permission.MANAGE_SYSTEM]: 'System administration',
};

// Helper function to check if user has permission
export const hasPermission = (
    userRole: RoleType,
    permission: PermissionType
): boolean => {
    const rolePermissions = ROLE_PERMISSIONS[userRole] || [];
    return rolePermissions.includes(permission);
};

// Helper function to check if user has any of the permissions
export const hasAnyPermission = (
    userRole: RoleType,
    permissions: PermissionType[]
): boolean => {
    const rolePermissions = ROLE_PERMISSIONS[userRole] || [];
    return permissions.some(permission => rolePermissions.includes(permission));
};

// Helper function to check if user has all the permissions
export const hasAllPermissions = (
    userRole: RoleType,
    permissions: PermissionType[]
): boolean => {
    const rolePermissions = ROLE_PERMISSIONS[userRole] || [];
    return permissions.every(permission =>
        rolePermissions.includes(permission)
    );
};

// Helper function to get all permissions for a role
export const getRolePermissions = (userRole: RoleType): PermissionType[] => {
    return ROLE_PERMISSIONS[userRole] || [];
};

// Helper function to check if a role exists
export const isValidRole = (role: string): role is RoleType => {
    return Object.values(Role).includes(role as RoleType);
};

// Helper function to check if a permission exists
export const isValidPermission = (
    permission: string
): permission is PermissionType => {
    return Object.values(Permission).includes(permission as PermissionType);
};

