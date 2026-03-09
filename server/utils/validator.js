const isNumber = (v) => typeof v === 'number' && !Number.isNaN(v);

const validateProductInput = (body, isUpdate = false) => {
  const errors = [];

  if (!isUpdate || body.name !== undefined) {
    if (!body.name || typeof body.name !== 'string') errors.push('Name is required');
  }
  if (!isUpdate || body.price !== undefined) {
    if (!isNumber(body.price) || body.price <= 0) errors.push('Price must be > 0');
  }
  if (!isUpdate || body.quantity !== undefined) {
    if (!Number.isInteger(body.quantity) || body.quantity < 0) errors.push('Quantity must be >= 0');
  }

  return { valid: errors.length === 0, errors };
};

const validateCustomerInput = (body, isUpdate = false) => {
  const errors = [];

  if (!isUpdate || body.name !== undefined) {
    if (!body.name || typeof body.name !== 'string' || body.name.trim().length < 2) {
      errors.push('Name is required');
    }
  }
  if (!isUpdate || body.phone !== undefined) {
    if (!body.phone || typeof body.phone !== 'string' || body.phone.trim().length < 8) {
      errors.push('Phone is required');
    }
  }
  if (!isUpdate || body.address !== undefined) {
    if (!body.address || typeof body.address !== 'string' || body.address.trim().length < 5) {
      errors.push('Address is required');
    }
  }

  return { valid: errors.length === 0, errors };
};

const validateStaffInput = (body, isUpdate = false) => {
  const errors = [];

  if (!isUpdate || body.name !== undefined) {
    if (!body.name || typeof body.name !== 'string' || body.name.trim().length < 2) {
      errors.push('Name is required');
    }
  }
  if (!isUpdate || body.phone !== undefined) {
    if (!body.phone || typeof body.phone !== 'string' || body.phone.trim().length < 8) {
      errors.push('Phone is required');
    }
  }

  return { valid: errors.length === 0, errors };
};

const normalizeSellInput = (body) => {
  if (body.items && Array.isArray(body.items)) return body.items;
  if (body.productId && body.quantity !== undefined) {
    return [{ productId: body.productId, quantity: body.quantity }];
  }
  return null;
};

const validateSellInput = (body) => {
  const errors = [];
  const items = normalizeSellInput(body);

  if (!body.customerId || typeof body.customerId !== 'string') {
    errors.push('Customer is required');
  }
  if (!body.staffId || typeof body.staffId !== 'string') {
    errors.push('Staff is required');
  }
  if (body.note !== undefined && typeof body.note !== 'string') {
    errors.push('Note must be a string');
  }

  if (!items || items.length === 0) {
    errors.push('Items are required');
    return { valid: false, errors, items: [] };
  }

  items.forEach((it, idx) => {
    if (!it.productId || typeof it.productId !== 'string') {
      errors.push(`Item ${idx + 1}: productId is required`);
    }
    if (!Number.isInteger(it.quantity) || it.quantity <= 0) {
      errors.push(`Item ${idx + 1}: quantity must be > 0`);
    }
    if (it.unitPrice !== undefined) {
      if (!isNumber(it.unitPrice) || it.unitPrice < 0) {
        errors.push(`Item ${idx + 1}: unitPrice must be >= 0`);
      }
    }
    if (it.discountPercent !== undefined) {
      if (!isNumber(it.discountPercent) || it.discountPercent < 0 || it.discountPercent > 100) {
        errors.push(`Item ${idx + 1}: discountPercent must be 0-100`);
      }
    }
  });

  return { valid: errors.length === 0, errors, items };
};

module.exports = { validateProductInput, validateCustomerInput, validateStaffInput, validateSellInput };
