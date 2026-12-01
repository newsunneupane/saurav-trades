import { NextRequest } from "next/server";
import type { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { Customer, Order, Product, Setting } from "@/lib/models";
import type { IOrder } from "@/lib/models";
import { getSessionUser } from "@/lib/auth";
import { isValidEmail, normalizeEmail } from "@/lib/customer-auth";

interface CartLine {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { customerName, customerBusiness, customerEmail, customerPhone, items } = body;

    if (!customerName || !customerPhone) {
      return Response.json({ message: "Name and phone are required" }, { status: 400 });
    }
    if (!customerEmail || !isValidEmail(customerEmail)) {
      return Response.json({ message: "A valid email is required" }, { status: 400 });
    }
    if (!items || !Array.isArray(items) || items.length === 0) {
      return Response.json({ message: "Cart is empty" }, { status: 400 });
    }

    await connectDB();

    const normalizedEmail = normalizeEmail(customerEmail);

    // Link the order to the customer account when the signed-in user is
    // ordering with their own email. Google sign-ins have no stored Customer
    // record, so those orders stay as guest orders.
    const session = await getSessionUser();
    const sessionEmail = session ? normalizeEmail(session.email) : "";
    let customerId: Types.ObjectId | null = null;
    if (sessionEmail && sessionEmail === normalizedEmail) {
      const customer = await Customer.findOne({ email: sessionEmail })
        .select("_id")
        .lean();
      customerId = customer?._id ?? null;
    }

    const validItems: CartLine[] = [];
    for (const line of items as CartLine[]) {
      const qty = Math.max(1, Math.floor(Number(line.quantity) || 1));
      const product = await Product.findById(line.productId);
      if (!product || !product.active) {
        return Response.json({ message: `Product not available: ${line.name}` }, { status: 400 });
      }
      if (Number(product.stock) < qty) {
        return Response.json(
          { message: `Only ${product.stock} ${product.stock === 1 ? "unit" : "units"} available for ${product.name}` },
          { status: 400 }
        );
      }
      validItems.push({
        productId: String(product._id),
        name: product.name,
        price: Number(product.price) || 0,
        quantity: qty,
      });
    }

    // Reserve stock now, atomically, so two shoppers cannot buy the last unit.
    // The reservation is released when the admin cancels the order.
    const reserved: CartLine[] = [];
    for (const item of validItems) {
      const res = await Product.updateOne(
        { _id: item.productId, active: true, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } }
      );

      if (res.matchedCount === 0) {
        for (const done of reserved) {
          await Product.updateOne(
            { _id: done.productId },
            { $inc: { stock: done.quantity } }
          );
        }
        return Response.json(
          { message: `Stock for ${item.name} ran out while placing your order. Please review your cart.` },
          { status: 400 }
        );
      }

      reserved.push(item);
    }

    const total = validItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

    let order: IOrder;
    try {
      order = await Order.create({
        customerId,
        customerName,
        customerBusiness:
          typeof customerBusiness === "string" ? customerBusiness.trim() : "",
        customerEmail: normalizedEmail,
        phone: customerPhone,
        items: validItems,
        total,
        status: "pending",
        stockDeducted: true,
      });
    } catch (error) {
      // Never keep stock reserved for an order that was not saved.
      for (const done of reserved) {
        await Product.updateOne(
          { _id: done.productId },
          { $inc: { stock: done.quantity } }
        );
      }
      throw error;
    }

    const [whatsappSetting, storeNameSetting] = await Promise.all([
      Setting.findOne({ key: "store_whatsapp" }).lean(),
      Setting.findOne({ key: "store_name" }).lean(),
    ]);
    const whatsapp = (whatsappSetting?.value as string | undefined) || "";
    const storeName = (storeNameSetting?.value as string | undefined) || "Saurav Trades";

    return Response.json(
      {
        message: "Order placed",
        order: {
          _id: String(order._id),
          total,
          customerEmail: normalizedEmail,
          items: validItems,
        },
        whatsapp,
        storeName,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create order error:", error);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}
