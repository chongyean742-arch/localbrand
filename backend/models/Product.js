import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    nameKm: { type: String, trim: true, default: '' },
    category: { type: String, required: true, trim: true },
    categoryKm: { type: String, trim: true, default: '' },
    price: { type: Number, required: true, min: 0 },
    oldPrice: { type: Number, min: 0 },
    image: { type: String, required: true },
    tag: { type: String, default: 'New' },
    tagKm: { type: String, default: 'ថ្មី' },
    color: { type: String, default: 'Classic' },
    colorKm: { type: String, default: 'ធម្មជាតិ' },
    stock: { type: Number, required: true, min: 0, default: 10 },
    description: { type: String, default: '' },
    descriptionKm: { type: String, default: '' },
  },
  { timestamps: true },
);

const Product = mongoose.model('Product', productSchema);

export default Product;
