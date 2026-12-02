// Where a notification should take the user, depending on role.
export function notificationTarget(n, role) {
  const farmer = role === 'FARMER';
  switch (n.type) {
    case 'NEW_MESSAGE': return (farmer ? '/farmer/chat' : '/chat') + (n.referenceId ? `?c=${n.referenceId}` : '');
    case 'NEW_ORDER': return '/farmer/orders';
    case 'LOW_STOCK': case 'PRODUCT_EXPIRED': return '/farmer/products';
    case 'VERIFICATION_RESULT': return '/farmer/profile';
    case 'NEW_FARMER_REGISTRATION': return '/admin/verification';
    case 'PRODUCT_REPORTED': return '/admin/reports';
    case 'ORDER_PLACED': case 'ORDER_CONFIRMED': case 'ORDER_SHIPPED': case 'ORDER_DELIVERED': case 'ORDER_CANCELLED':
      return farmer ? '/farmer/orders' : (n.referenceId ? `/orders/${n.referenceId}` : '/orders');
    default: return null;
  }
}

export const notificationIcon = (type) => ({
  NEW_MESSAGE: 'message', NEW_ORDER: 'package', LOW_STOCK: 'alert', PRODUCT_EXPIRED: 'clock', VERIFICATION_RESULT: 'shield',
  NEW_FARMER_REGISTRATION: 'users', PRODUCT_REPORTED: 'flag',
  ORDER_PLACED: 'cart', ORDER_CONFIRMED: 'check', ORDER_SHIPPED: 'truck', ORDER_DELIVERED: 'package', ORDER_CANCELLED: 'x',
}[type] || 'bell');
