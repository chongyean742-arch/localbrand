import mongoose from 'mongoose';

const sessionItemSchema = new mongoose.Schema({
  productId: Number,
  name: String,
  nameKm: String,
  category: { type: String, default: '' },
  price: Number,
  image: String,
  color: String,
  selectedSize: { type: String, default: '' },
  quantity: Number,
}, { _id: false });

const paymentSessionSchema = new mongoose.Schema({
  orderNumber: { type: String, required: true, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  items: [sessionItemSchema],
  subtotal: Number,
  discount: { type: Number, default: 0 },
  couponCode: String,
  shippingFee: { type: Number, default: 0 },
  total: Number,
  totalKhr: Number,
  shippingCarrier: { type: String, default: 'VET' },
  paymentMethod: { type: String, default: 'KHQR' },
  customerName: String,
  customerPhone: String,
  selectedProvince: String,
  customerDistrict: String,
  customerAddress: String,
  customerNote: String,
  khqrMd5: { type: String, default: '' },
  khqrAccountId: { type: String, default: '' },
  khqrString: { type: String, default: '' },
  khqrCurrency: { type: String, default: 'USD' },
  khqrAmount: { type: Number, default: 0 },
  khqrExpiresAt: { type: Date, default: null },
  status: {
    type: String,
    enum: ['Pending', 'Completing', 'Completed'],
    default: 'Pending',
  },
}, { timestamps: true });

// Auto-remove abandoned unpaid KHQR sessions after 2 hours
paymentSessionSchema.index({ createdAt: 1 }, { expireAfterSeconds: 7200 });

export default mongoose.model('PaymentSession', paymentSessionSchema);
