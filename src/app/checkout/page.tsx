
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/store/cart";
import { useAuth } from "@/store/auth";
import { api, unwrap } from "@/lib/api";
import { toast } from "sonner";

type PaymentMethod = "COD" | "bKash" | "Nagad";

interface CheckoutForm {
  customerName: string;
  phone: string;
  deliveryAddress: string;
  district: string;
  upazila: string;
  paymentMethod: PaymentMethod;
  customerNote: string;
}

export default function Checkout() {
  const { items, clear } = useCart();
  const { user, ready } = useAuth();
  const router = useRouter();

  const [settings, setSettings] = useState<any>({});
  const [busy, setBusy] = useState(false);

  const [v, setV] = useState<CheckoutForm>({
    customerName: "",
    phone: "",
    deliveryAddress: "",
    district: "",
    upazila: "",
    paymentMethod: "COD",
    customerNote: "",
  });

  // Initialize customer name
  useEffect(() => {
    if (user?.name) {
      setV((prev) => ({
        ...prev,
        customerName: prev.customerName || user.name,
      }));
    }
  }, [user?.name]);

  // Load settings
  useEffect(() => {
    let mounted = true;

    api
      .get("/settings")
      .then((res) => {
        const data = unwrap(res);

        if (mounted) {
          setSettings(data?.settings || data || {});
        }
      })
      .catch((error) => {
        console.error("Settings error:", error);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const total = items.reduce(
    (sum, item) =>
      sum +
      Number(item.price) * Number(item.quantity),
    0
  );

  const updateField = (
    field: keyof CheckoutForm,
    value: string
  ) => {
    setV((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Place order
  const handleCheckout = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (busy) return;

    if (!user) {
      toast.error("Please sign in first");
      router.push("/login?next=/checkout");
      return;
    }

    if (!items.length) {
      toast.error("Your cart is empty");
      return;
    }

    // Delivery validation
    if (!v.customerName.trim()) {
      toast.error("Please enter your name");
      return;
    }

    if (!/^01[3-9]\d{8}$/.test(v.phone.trim())) {
      toast.error("Enter a valid Bangladeshi mobile number");
      return;
    }

    if (
      !v.deliveryAddress.trim() ||
      !v.district.trim() ||
      !v.upazila.trim()
    ) {
      toast.error("Complete your delivery information");
      return;
    }

    // Validate cart items
    for (const item of items) {
      if (!item.productId) {
        toast.error(`Product ID missing: ${item.name}`);
        return;
      }

      if (
        !Number.isInteger(Number(item.quantity)) ||
        Number(item.quantity) < 1
      ) {
        toast.error(`Invalid quantity: ${item.name}`);
        return;
      }
    }

    setBusy(true);

    try {
      // STEP 1: Sync cart with backend
      await api.delete("/cart");

      // STEP 2: Add products with selected variants
      for (const item of items) {
        const selectedSize =
          (item as any).selectedSize ||
          (item as any).size ||
          (item as any).variant?.size ||
          "";

        const selectedColor =
          (item as any).selectedColor ||
          (item as any).color ||
          (item as any).variant?.color ||
          "";

        // Size is required for products that have sizes.
        if (!selectedSize) {
          throw new Error(
            `Please select a size for ${item.name}`
          );
        }

        const payload = {
          productId: item.productId,
          quantity: Number(item.quantity),
          selectedSize,
          selectedColor,
        };

        console.log("Adding cart item:", payload);

        try {
          await api.post("/cart/items", payload);
        } catch (error: any) {
          console.error(
            "Cart API Error:",
            error?.response?.data || error
          );

          throw new Error(
            error?.response?.data?.message ||
            `Could not add ${item.name} to cart`
          );
        }
      }

      // STEP 3: Create order
      const orderPayload = {
        customerName: v.customerName.trim(),
        phone: v.phone.trim(),
        deliveryAddress: v.deliveryAddress.trim(),
        district: v.district.trim(),
        upazila: v.upazila.trim(),
        paymentMethod: v.paymentMethod,
        customerNote: v.customerNote.trim(),
      };

      const response = await api.post(
        "/orders",
        orderPayload
      );

      const data = unwrap(response);

      const order =
        data?.order ||
        data?.data?.order ||
        data;

      if (!order?._id) {
        throw new Error(
          "Order created but order ID was not returned"
        );
      }

      // STEP 4: Clear local cart
      clear();

      toast.success("Order placed successfully!");

      // STEP 5: Navigate
      if (v.paymentMethod !== "COD") {
        router.push(
          `/account/orders/${order._id}?payment=${v.paymentMethod}`
        );
      } else {
        router.push(`/account/orders/${order._id}`);
      }
    } catch (error: any) {
      console.error(
        "Checkout Error:",
        error?.response?.data || error
      );

      toast.error(
        error?.response?.data?.message ||
        error?.message ||
        "Could not place your order"
      );
    } finally {
      setBusy(false);
    }
  };

  // Wait for authentication hydration
  if (!ready) {
    return (
      <main className="container py-20 min-h-[60vh]">
        <p className="text-center text-stone-500">
          Loading checkout...
        </p>
      </main>
    );
  }

  return (
    <main className="container py-14 min-h-[60vh]">
      <p className="eyebrow">ALMOST YOURS</p>

      <h1 className="serif text-5xl mt-3 mb-10">
        Checkout
      </h1>

      {!user ? (
        <div className="bg-white p-6 max-w-xl rounded-xl">
          <p className="text-sm">
            Please sign in to place your order.
            Your bag will remain available.
          </p>

          <button
            type="button"
            className="btn mt-5"
            onClick={() =>
              router.push("/login?next=/checkout")
            }
          >
            Sign in to continue
          </button>
        </div>
      ) : !items.length ? (
        <p>
          Your bag is empty.{" "}
          <a className="underline" href="/products">
            Continue shopping
          </a>
        </p>
      ) : (
        <div className="grid lg:grid-cols-[1fr_370px] gap-12">

          {/* Checkout Form */}
          <form
            onSubmit={handleCheckout}
            className="grid gap-4"
          >
            <h2 className="serif text-2xl mb-2">
              Delivery information
            </h2>

            <label className="text-xs">
              Full name
              <input
                required
                className="field mt-2"
                value={v.customerName}
                onChange={(e) =>
                  updateField(
                    "customerName",
                    e.target.value
                  )
                }
                placeholder="Enter your full name"
              />
            </label>

            <label className="text-xs">
              Mobile number
              <input
                required
                type="tel"
                inputMode="numeric"
                maxLength={11}
                className="field mt-2"
                value={v.phone}
                onChange={(e) =>
                  updateField(
                    "phone",
                    e.target.value
                      .replace(/\D/g, "")
                      .slice(0, 11)
                  )
                }
                placeholder="01XXXXXXXXX"
              />
            </label>

            <label className="text-xs">
              District
              <input
                required
                className="field mt-2"
                value={v.district}
                onChange={(e) =>
                  updateField("district", e.target.value)
                }
                placeholder="Enter district"
              />
            </label>

            <label className="text-xs">
              Upazila / Thana
              <input
                required
                className="field mt-2"
                value={v.upazila}
                onChange={(e) =>
                  updateField("upazila", e.target.value)
                }
                placeholder="Enter upazila or thana"
              />
            </label>

            <label className="text-xs">
              Full delivery address
              <textarea
                required
                minLength={5}
                rows={3}
                className="field mt-2"
                value={v.deliveryAddress}
                onChange={(e) =>
                  updateField(
                    "deliveryAddress",
                    e.target.value
                  )
                }
                placeholder="House, road, area and other details"
              />
            </label>

            <label className="text-xs">
              Order note (optional)
              <textarea
                rows={2}
                className="field mt-2"
                value={v.customerNote}
                onChange={(e) =>
                  updateField(
                    "customerNote",
                    e.target.value
                  )
                }
                placeholder="Any special instructions?"
              />
            </label>

            {/* Payment methods */}
            <h2 className="serif text-2xl mt-5">
              Payment method
            </h2>

            {(
              [
                ["COD", "Cash on delivery"],
                ["bKash", "bKash (manual payment)"],
                ["Nagad", "Nagad (manual payment)"],
              ] as [PaymentMethod, string][]
            ).map(([value, label]) => (
              <label
                key={value}
                className={`border rounded-lg p-4 flex gap-3 items-center text-sm cursor-pointer ${
                  v.paymentMethod === value
                    ? "border-gold bg-[#f4eee4]"
                    : "border-stone-200"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value={value}
                  checked={v.paymentMethod === value}
                  onChange={() =>
                    setV((prev) => ({
                      ...prev,
                      paymentMethod: value,
                    }))
                  }
                />

                {label}
              </label>
            ))}

            {/* Manual payment information */}
            {v.paymentMethod !== "COD" && (
              <div className="bg-[#f4eee4] rounded-lg p-4 text-xs leading-6">
                <b>
                  {v.paymentMethod} payment instructions
                </b>

                <p>
                  Send the exact order amount to:{" "}
                  <strong>
                    {v.paymentMethod === "bKash"
                      ? settings.bkashNumber ||
                        "Contact store for payment number"
                      : settings.nagadNumber ||
                        "Contact store for payment number"}
                  </strong>
                </p>

                <p>
                  After placing the order, submit your
                  sender number and transaction ID on
                  the confirmation page.
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="btn mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {busy
                ? "Placing order..."
                : "Place order"}
            </button>
          </form>

          {/* Order Summary */}
          <aside className="bg-white p-6 h-fit shadow-soft rounded-xl">
            <h2 className="serif text-2xl">
              Your order
            </h2>

            {items.map((item) => {
              const selectedSize =
                (item as any).selectedSize ||
                (item as any).size ||
                "";

              const selectedColor =
                (item as any).selectedColor ||
                (item as any).color ||
                "";

              return (
                <div
                  key={item.id}
                  className="flex justify-between gap-3 py-3 border-b text-xs"
                >
                  <div>
                    <p>{item.name} × {item.quantity}</p>

                    {selectedSize && (
                      <p className="text-stone-500 mt-1">
                        Size: {selectedSize}
                      </p>
                    )}

                    {selectedColor && (
                      <p className="text-stone-500">
                        Color: {selectedColor}
                      </p>
                    )}
                  </div>

                  <span className="shrink-0">
                    ৳
                    {(
                      Number(item.price) *
                      Number(item.quantity)
                    ).toLocaleString("en-BD")}
                  </span>
                </div>
              );
            })}

            <div className="flex justify-between font-semibold mt-5">
              <span>Estimated total</span>

              <span>
                ৳{total.toLocaleString("en-BD")}
              </span>
            </div>

            <p className="text-[10px] text-stone-500 mt-3">
              Final delivery fee and order amount are
              confirmed by the backend.
            </p>
          </aside>
        </div>
      )}
    </main>
  );
}
