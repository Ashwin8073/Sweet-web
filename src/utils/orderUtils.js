import { SHOP_CONFIG } from '../config/shopConfig';

export function formatCurrency(amount) {
  return `${SHOP_CONFIG.currencySymbol}${Number(amount).toLocaleString('en-IN')}`;
}

export function createOrderId() {
  const timestamp = Date.now().toString().slice(-10);
  return `SWEET-${timestamp}`;
}

export function getMinimumDeliveryDate() {
  const date = new Date();
  date.setDate(date.getDate() + SHOP_CONFIG.minimumAdvanceDays);
  return date.toISOString().split('T')[0];
}

export function formatOrderDate(date = new Date()) {
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function buildWhatsAppMessage(order) {
  const itemLines = order.items
    .map(
      (item, index) =>
        `${index + 1}. ${item.name} (${item.weight}) × ${item.quantity} = ${formatCurrency(
          item.price * item.quantity,
        )}`,
    )
    .join('\n');

  return [
    '🍬 NEW SWEET ORDER',
    '',
    `Order ID: ${order.orderId}`,
    `Order Date: ${order.orderDate}`,
    `Delivery Date: ${order.deliveryDate}`,
    '',
    `Customer: ${order.customer.name}`,
    `Mobile: ${order.customer.mobile}`,
    `Address: ${order.customer.address}`,
    '',
    'ORDER ITEMS',
    itemLines,
    '',
    `Total units: ${order.totalQuantity}`,
    `Total amount: ${formatCurrency(order.totalAmount)}`,
    `Payment method: ${order.paymentMethod}`,
    `Payment status: ${order.paymentStatus}`,
  ].join('\n');
}

export function openAdminWhatsApp(order) {
  const message = encodeURIComponent(buildWhatsAppMessage(order));
  const url = `https://wa.me/${SHOP_CONFIG.adminWhatsAppNumber}?text=${message}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}
