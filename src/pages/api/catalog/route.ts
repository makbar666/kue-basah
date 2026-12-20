import { sql } from "@/lib/database";
import { verifyJwtToken } from "@/lib/auth";
import { type APIContext } from "astro";

export async function GET({ request }: APIContext) {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader) {
    return new Response(JSON.stringify({ error: "Authorization required" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const token = authHeader.replace("Bearer ", "");
  const payload = await verifyJwtToken(token);

  if (!payload) {
    return new Response(JSON.stringify({ error: "Invalid or expired token" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const adminEmail = import.meta.env.ADMIN_EMAIL;
  if (!adminEmail) {
    console.error("ADMIN_EMAIL not configured");
    return new Response(JSON.stringify({ error: "Server misconfigured" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (payload.email !== adminEmail) {
    return new Response(JSON.stringify({ error: "Admin access required" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const result = await sql`SELECT * FROM products ORDER BY position, id`;
    return new Response(JSON.stringify({ products: result.map(product => ({ ...product, discountPrice: product.discount_price })) }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    return new Response(JSON.stringify({ error: "Failed to fetch products" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

export async function PUT({ request }: APIContext) {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader) {
    return new Response(JSON.stringify({ error: "Authorization required" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const token = authHeader.replace("Bearer ", "");
  const payload = await verifyJwtToken(token);

  if (!payload) {
    return new Response(JSON.stringify({ error: "Invalid or expired token" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const adminEmail = import.meta.env.ADMIN_EMAIL;
  if (!adminEmail) {
    console.error("ADMIN_EMAIL not configured");
    return new Response(JSON.stringify({ error: "Server misconfigured" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (payload.email !== adminEmail) {
    return new Response(JSON.stringify({ error: "Admin access required" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }

  let products;
  try {
    const body = await request.json();
    products = body.products;
  } catch (error) {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (!Array.isArray(products) || products.some(product => !product || typeof product.name !== 'string' || !product.name.trim() || !Array.isArray(product.images) || !Array.isArray(product.variants) || (product.variants.length ? product.price != null || product.discountPrice != null : !Number.isSafeInteger(product.price) || product.price <= 0 || (product.discountPrice != null && (!Number.isSafeInteger(product.discountPrice) || product.discountPrice <= 0 || product.discountPrice >= product.price))) || product.variants.some((variant: any) => !variant || typeof variant.name !== 'string' || !variant.name.trim() || !Number.isSafeInteger(variant.price) || variant.price <= 0 || (variant.discountPrice != null && (!Number.isSafeInteger(variant.discountPrice) || variant.discountPrice <= 0 || variant.discountPrice >= variant.price))))) {
    return new Response(JSON.stringify({ error: 'Data produk atau varian tidak valid.' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }
  try {
    const existing = await sql`SELECT id FROM products`;
    const retained = new Set(products.map(product => String(product.id || '')));
    for (const [position, product] of products.entries()) {
      if (product.id) {
        await sql`UPDATE products SET name = ${product.name}, detail = ${product.detail}, description = ${product.description}, kind = ${product.kind}, images = ${JSON.stringify(product.images)}, variants = ${JSON.stringify(product.variants)}, price = ${product.price}, discount_price = ${product.discountPrice ?? null}, position = ${position} WHERE id = ${product.id}`;
      } else {
        await sql`INSERT INTO products (name, detail, description, kind, images, variants, price, discount_price, position) VALUES (${product.name}, ${product.detail}, ${product.description}, ${product.kind}, ${JSON.stringify(product.images)}, ${JSON.stringify(product.variants)}, ${product.price}, ${product.discountPrice ?? null}, ${position})`;
      }
    }
    for (const row of existing) if (!retained.has(String(row.id))) await sql`DELETE FROM products WHERE id = ${row.id}`;
    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error updating products:", error);
    return new Response(JSON.stringify({ error: "Failed to update products" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
