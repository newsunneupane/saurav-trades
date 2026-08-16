import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Order, Product, Setting } from "@/lib/models";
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

    const total = validItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const normalizedEmail = normalizeEmail(customerEmail);

    const order = await Order.create({
      customerId: null,
      customerName,
      customerBusiness:
        typeof customerBusiness === "string" ? customerBusiness.trim() : "",
      customerEmail: normalizedEmail,
      phone: customerPhone,
      items: validItems,
      total,
      status: "pending",
    });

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