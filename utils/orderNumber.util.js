import { randomUUID } from "node:crypto";

// Generate a unique order number
export const generateOrderNumber = () => {
  return `ORD-${randomUUID()}`;
};