import mongoose from 'mongoose';

const addressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    label: { type: String, trim: true, default: 'ផ្ទះ (Home)' },
    recipientName: { type: String, trim: true, default: '' },
    phone: { type: String, trim: true, default: '' },
    province: { type: String, trim: true, default: 'Phnom Penh (រាជធានីភ្នំពេញ)' },
    district: { type: String, trim: true, default: '' },
    commune: { type: String, trim: true, default: '' },
    village: { type: String, trim: true, default: '' },
    streetAddress: { type: String, trim: true, default: '' },
    carrier: { type: String, trim: true, default: 'VET Express' },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true },
);

const Address = mongoose.model('Address', addressSchema);

export default Address;
