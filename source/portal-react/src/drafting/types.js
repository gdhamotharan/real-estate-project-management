// Document types. `first` and `second` are what the two sides are called in that document.
const type = (id, name, first, second) => ({ id, name, first, second });

export const documentTypes = [
  type("sale-agreement", "Agreement of Sale", "Vendor", "Purchaser"),
  type("sale-deed", "Sale Deed", "Vendor", "Purchaser"),
  type("settlement-deed", "Settlement Deed", "Settlor", "Settlee"),
  type("gift-deed", "Gift Deed", "Donor", "Donee"),
  type("partition-deed", "Partition Deed", "First party", "Second party"),
  type("release-deed", "Release Deed", "Releasor", "Releasee"),
  type("mortgage-deed", "Mortgage Deed", "Mortgagor", "Mortgagee"),
  type("lease-deed", "Lease Deed", "Lessor", "Lessee"),
  type("power-of-attorney", "Power of Attorney", "Principal", "Agent"),
  type("rectification-deed", "Rectification Deed", "First party", "Second party"),
  type("cancellation-deed", "Cancellation Deed", "First party", "Second party"),
];
export const findType = id => documentTypes.find(t => t.id === id);
