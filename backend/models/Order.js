import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: Number, required: true },
    name: { type: String, required: true },
    nameKm: { type: String, default: '' },
    category: { type: String, default: '' },
    color: { type: String, default: '' },
    selectedSize: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    image: { type: String, default: '' },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true, uppercase: true, trim: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    items: { type: [orderItemSchema], required: true, validate: (v) => v.length > 0 },
    subtotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    couponCode: { type: String, default: '' },
    shippingFee: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    totalKhr: { type: Number, required: true, min: 0 },
    shippingCarrier: { type: String, enum: ['VET', 'JND'], required: true },
    paymentMethod: { type: String, enum: ['KHQR', 'ABA', 'ACLEDA', 'COD'], required: true },
    paymentStatus: { type: String, enum: ['Pending', 'Paid'], default: 'Pending' },
    status: {
      type: String,
      enum: ['Processing', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'],
      default: 'Processing',
    },
    customerName: { type: String, required: true, trim: true },
    customerPhone: { type: String, required: true, trim: true },
    selectedProvince: { type: String, required: true, trim: true },
    customerDistrict: { type: String, required: true, trim: true },
    customerAddress: { type: String, required: true, trim: true },
    customerNote: { type: String, default: '', trim: true },
    khqrMd5: { type: String, default: '', index: true },
    khqrAccountId: { type: String, default: '' },
    khqrString: { type: String, default: '' },
    khqrCurrency: { type: String, enum: ['USD', 'KHR', ''], default: '' },
    khqrAmount: { type: Number, default: 0 },
    khqrExpiresAt: { type: Date, default: null },
    khqrHash: { type: String, default: '' },
    paidAt: { type: Date, default: null },
    payerAccountId: { type: String, default: '' },
    rating: { type: Number, min: 1, max: 5, default: null },
    reviewComment: { type: String, trim: true, default: '' },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

const Order = mongoose.model('Order', orderSchema);

export default Order;
