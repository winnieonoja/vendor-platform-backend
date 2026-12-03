// Calculate the subtotal, discount, shipping fee, and total amount
export const calculateOrderAmounts = (items, shippingFee = 0) => {

  // CONDITION 1:
  // An order must contain at least one product
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("An order must contain at least one product");
  }

  // CONDITION 2:
  // Shipping fee must be a valid non-negative number
  if (
    typeof shippingFee !== "number" ||
    !Number.isFinite(shippingFee) ||
    shippingFee < 0
  ) {
    throw new Error("Invalid shipping fee");
  }

  // Use kobo to reduce floating-point calculation errors
  let subtotalKobo = 0;
  let discountKobo = 0;

  // Calculate the cost of each product
  for (const item of items) {
    const { quantity, unitPrice, discountedPrice } = item;

    // CONDITION 3:
    // Quantity must be a positive whole number
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error("Invalid product quantity");
    }

    // CONDITION 4:
    // Product price must be valid
    if (
      typeof unitPrice !== "number" ||
      !Number.isFinite(unitPrice) ||
      unitPrice < 0
    ) {
      throw new Error("Invalid product price");
    }

    // Use the discounted price when one is available
    const sellingPrice = discountedPrice ?? unitPrice;

    // CONDITION 5:
    // Discounted price must be valid and cannot exceed original price
    if (
      typeof sellingPrice !== "number" ||
      !Number.isFinite(sellingPrice) ||
      sellingPrice < 0 ||
      sellingPrice > unitPrice
    ) {
      throw new Error("Invalid discounted price");
    }

    // Convert prices to kobo
    const unitPriceKobo = Math.round(unitPrice * 100);
    const sellingPriceKobo = Math.round(sellingPrice * 100);

    // Calculate original product cost
    subtotalKobo += unitPriceKobo * quantity;

    // Calculate the discount applied to this product
    discountKobo +=
      (unitPriceKobo - sellingPriceKobo) * quantity;
  }

  // Convert shipping fee to kobo
  const shippingFeeKobo = Math.round(shippingFee * 100);

  // Calculate final amount
  const totalAmountKobo =
    subtotalKobo - discountKobo + shippingFeeKobo;

  // Return amounts in naira
  return {
    subtotal: subtotalKobo / 100,
    discountAmount: discountKobo / 100,
    shippingFee: shippingFeeKobo / 100,
    totalAmount: totalAmountKobo / 100
  };
};