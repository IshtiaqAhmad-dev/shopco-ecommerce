// Simple, dependency-free order number: ORD-<UTC yymmdd>-<6 random digits>.
// Not cryptographically unique, but collisions are astronomically unlikely
// for a single store's daily volume, and Order.orderNumber has a unique
// index as a backstop (a collision throws a normal duplicate-key error).
const generateOrderNumber = () => {
  const now = new Date();
  const datePart = now.toISOString().slice(2, 10).replace(/-/g, '');
  const randomPart = Math.floor(100000 + Math.random() * 900000);
  return `ORD-${datePart}-${randomPart}`;
};

module.exports = generateOrderNumber;
