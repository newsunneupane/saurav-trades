import mongoose, { Schema, Document, Model, model } from "mongoose";

// ==========================================
// 1. TypeScript Interfaces
// ==========================================

export interface ICustomer extends Document {
  name: string;
  businessName?: string;
  email: string;
  passwordHash: string;
  phone?: string;
  emailVerified: boolean;
  verifyToken?: string;
  verifyTokenExpires?: Date;
  resetToken?: string;
  resetTokenExpires?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IBrand extends Document {
  name: string;
  slug: string;
  logo?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICategory extends Document {
  name: string;
  slug: string;
  parentId?: mongoose.Types.ObjectId | null;
  sortOrder: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IProduct extends Document {
  name: string;
  slug: string;
  description: string;
  price: number;
  mrp?: number;
  brandId: mongoose.Types.ObjectId;
  images: string[];
  categoryIds: mongoose.Types.ObjectId[];
  stock: number;
  featured: boolean;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IOrderItem {
  productId: mongoose.Types.ObjectId;
  name: string;
  price: number;
  quantity: number;
}

export interface IOrder extends Document {
  customerId?: mongoose.Types.ObjectId | null;
  customerName: string;
  customerBusiness?: string;
  customerEmail?: string;
  phone: string;
  items: IOrderItem[];
  total: number;
  status: "pending" | "confirmed" | "delivered" | "cancelled";
  // True while this order holds reserved stock (set at placement).
  stockDeducted?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ISetting extends Document {
  key: string;
  value: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IMessage extends Document {
  name: string;
  email: string;
  phone: string;
  message: string;
  read: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ==========================================
// 2. Mongoose Schemas
// ==========================================

const CustomerSchema = new Schema<ICustomer>(
  {
    name: { type: String, required: true, trim: true },
    businessName: { type: String, trim: true },
    email: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    phone: { type: String },
    emailVerified: { type: Boolean, default: false },
    verifyToken: { type: String },
    verifyTokenExpires: { type: Date },
    resetToken: { type: String },
    resetTokenExpires: { type: Date },
  },
  { timestamps: true }
);

const BrandSchema = new Schema<IBrand>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    logo: { type: String },
  },
  { timestamps: true }
);

const CategorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, lowercase: true, trim: true, index: true },
    parentId: { type: Schema.Types.ObjectId, ref: "Category", default: null, index: true },
    sortOrder: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

CategorySchema.index({ active: 1, sortOrder: 1, name: 1 });

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, min: 0 },
    brandId: { type: Schema.Types.ObjectId, ref: "Brand", required: true, index: true },
    images: { type: [String], default: [] },
    categoryIds: { type: [Schema.Types.ObjectId], ref: "Category", default: [] },
    stock: { type: Number, default: 0, min: 0 },
    featured: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

ProductSchema.index({ active: 1, featured: 1 });
ProductSchema.index({ active: 1, createdAt: -1 });
ProductSchema.index({ categoryIds: 1 });
// Recommended indexes for production/catalog growth:
// ProductSchema.index({ active: 1, categoryIds: 1, createdAt: -1 });
// ProductSchema.index({ active: 1, brandId: 1, createdAt: -1 });
// ProductSchema.index({ slug: 1 }, { unique: true }); // already declared on field
// Consider a text index on name/description if server-side search volume grows:
// ProductSchema.index({ name: "text", description: "text" });

const OrderSchema = new Schema<IOrder>(
  {
    customerId: { type: Schema.Types.ObjectId, ref: "Customer", default: null, index: true },
    customerName: { type: String, required: true },
    customerBusiness: { type: String, trim: true },
    customerEmail: { type: String },
    phone: { type: String, required: true },
    items: [
      {
        productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
        name: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true, min: 1 },
      },
    ],
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["pending", "confirmed", "delivered", "cancelled"],
      default: "pending",
    },
    // Stock is reserved when the order is placed and released on cancellation.
    stockDeducted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Shared with the admin panel, which sorts by createdAt and filters by status.
OrderSchema.index({ createdAt: -1 });
OrderSchema.index({ status: 1, createdAt: -1 });

const SettingSchema = new Schema<ISetting>(
  {
    key: { type: String, required: true, unique: true, index: true },
    value: { type: String, default: "" },
  },
  { timestamps: true }
);

const MessageSchema = new Schema<IMessage>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

MessageSchema.index({ read: 1, createdAt: -1 });

// ==========================================
// 3. Export Models
// ==========================================

export const Customer: Model<ICustomer> =
  mongoose.models.Customer || model<ICustomer>("Customer", CustomerSchema);
export const Brand: Model<IBrand> = mongoose.models.Brand || model<IBrand>("Brand", BrandSchema);
export const Category: Model<ICategory> =
  mongoose.models.Category || model<ICategory>("Category", CategorySchema);
export const Product: Model<IProduct> =
  mongoose.models.Product || model<IProduct>("Product", ProductSchema);
export const Order: Model<IOrder> = mongoose.models.Order || model<IOrder>("Order", OrderSchema);
export const Setting: Model<ISetting> =
  mongoose.models.Setting || model<ISetting>("Setting", SettingSchema);
export const Message: Model<IMessage> =
  mongoose.models.Message || model<IMessage>("Message", MessageSchema);