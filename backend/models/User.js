import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: '' },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, default: '' },
    googleId: { type: String, unique: true, sparse: true, trim: true },
    authProvider: { type: String, enum: ['local', 'google'], default: 'local' },
    avatarUrl: { type: String, trim: true, default: '' },
    phone: { type: String, trim: true, default: '' },
    role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
    deviceTokens: { type: [String], default: [] },
    addresses: { type: [mongoose.Schema.Types.Mixed], default: [] },
  },
  { timestamps: true },
);

const User = mongoose.model('User', userSchema);

export default User;
