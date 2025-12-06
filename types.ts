export interface CustomerDetails {
  fullName: string;
  contactNumber: string;
}

export interface ShippingDetails {
  address: string;
  city: string;
  pincode: string;
}

export interface PriceSummary {
  quantity: number;
  basePricePerBook: number;
  subtotal: number;
  shippingCost: number;
  total: number;
  shippingDetail: string;
  isFreeShipping: boolean;
}

export interface OrderData {
  book: string;
  quantity: number;
  customer: CustomerDetails;
  shipping: ShippingDetails;
  priceSummary: PriceSummary;
  timestamp: string;
  status: string;
}
