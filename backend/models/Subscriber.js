import mongoose from 'mongoose';

const subscriberSchema = new mongoose.Schema(
  {
    contact: { type: String, required: true, unique: true, lowercase: true, trim: true },
    lang: { type: String, default: 'km' },
  },
  { timestamps: true },
);

const Subscriber = mongoose.model('Subscriber', subscriberSchema);

export default Subscriber;
