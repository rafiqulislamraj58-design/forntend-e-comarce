
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, unwrap } from "@/lib/api";
import { toast } from "sonner";
import { ImagePlus, X, Loader2, Upload } from "lucide-react";

type Category = {
  _id: string;
  name: string;
};

// Backend upload response থেকে image URL বের করবে
function getUploadedImageUrl(response: any): string | null {
  const data = unwrap(response);

  const possibleUrls = [
    data?.url,
    data?.imageUrl,
    data?.secure_url,
    data?.path,
    data?.image?.url,
    data?.file?.url,
    data?.data?.url,
    data?.data?.image?.url,
    data?.result?.secure_url,
    response?.data?.url,
  ];

  return (
    possibleUrls.find(
      (url) => typeof url === "string" && url.startsWith("http")
    ) || null
  );
}

export default function CreateProduct() {
  const router = useRouter();

  const [cats, setCats] = useState<Category[]>([]);
  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [preview, setPreview] = useState("");

  const [v, setV] = useState({
    name: "",
    description: "",
    category: "",
    sku: "",
    price: "",
    discountPrice: "",
    stock: "0",
    sizes: "",
    colors: "",
  });

  useEffect(() => {
    api
      .get("/categories")
      .then((r) => {
        const data = unwrap(r);
        setCats(data.categories || []);
      })
      .catch(() => toast.error("Could not load categories"));
  }, []);

  // Image Upload
  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    // File validation
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB");
      e.target.value = "";
      return;
    }

    const localPreview = URL.createObjectURL(file);

    setPreview(localPreview);
    setImageUrl("");
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("image", file);

      // Backend upload API
      const response = await api.post(
        "/admin/upload/single",
        formData
      );

      const uploadedUrl = getUploadedImageUrl(response);

      if (!uploadedUrl) {
        throw new Error("Image URL was not returned by server");
      }

      setImageUrl(uploadedUrl);
      toast.success("Image uploaded successfully");
    } catch (error: any) {
      setPreview("");
      toast.error(
        error?.response?.data?.message || "Image upload failed"
      );
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const removeImage = () => {
    setImageUrl("");
    setPreview("");
  };

  // Create Product
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (uploading) {
      toast.error("Please wait for image upload to finish");
      return;
    }

    try {
      await api.post("/admin/products", {
        name: v.name.trim(),
        description: v.description.trim(),
        category: v.category,
        sku: v.sku.trim(),
        price: Number(v.price),
        discountPrice: v.discountPrice
          ? Number(v.discountPrice)
          : null,
        stock: Number(v.stock),
        images: imageUrl ? [imageUrl] : [],
        sizes: v.sizes
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        colors: v.colors
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
      });

      toast.success("Product created successfully");
      router.push("/admin/products");
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Could not create product"
      );
    }
  };

  const updateField = (key: keyof typeof v, value: string) => {
    setV((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="max-w-3xl">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.25em] text-stone-500">
          Inventory Management
        </p>
        <h1 className="serif mt-2 text-4xl">Add Product</h1>
        <p className="mt-2 text-sm text-stone-500">
          Add a new product to your Moment Borka store.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid gap-6 rounded-xl border border-stone-200 bg-white p-5 sm:p-8"
      >
        {/* Product Image */}
        <div>
          <label className="mb-3 block text-sm font-medium">
            Product Image
          </label>

          {preview ? (
            <div className="relative w-full max-w-xs overflow-hidden rounded-xl border border-stone-200 bg-stone-50">
              <img
                src={preview}
                alt="Product preview"
                className="h-64 w-full object-cover"
              />

              {uploading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/50 text-white">
                  <Loader2 className="h-8 w-8 animate-spin" />
                  <span className="text-sm">Uploading image...</span>
                </div>
              )}

              {!uploading && imageUrl && (
                <div className="absolute left-2 top-2 rounded-full bg-green-600 px-3 py-1 text-xs text-white">
                  Uploaded
                </div>
              )}

              <button
                type="button"
                onClick={removeImage}
                disabled={uploading}
                className="absolute right-2 top-2 rounded-full bg-white p-2 text-red-600 shadow hover:bg-red-50 disabled:opacity-50"
                aria-label="Remove image"
              >
                <X size={18} />
              </button>
            </div>
          ) : (
            <label className="flex min-h-52 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-stone-300 bg-stone-50 p-6 text-center transition hover:border-stone-500 hover:bg-stone-100">
              <ImagePlus size={38} className="mb-3 text-stone-500" />

              <span className="text-sm font-medium">
                Click to upload product image
              </span>

              <span className="mt-2 text-xs text-stone-500">
                PNG, JPG, WEBP · Maximum 5MB
              </span>

              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={handleImageUpload}
                disabled={uploading}
              />
            </label>
          )}

          {preview && !uploading && (
            <button
              type="button"
              onClick={() => {
                setPreview("");
                setImageUrl("");
              }}
              className="mt-3 flex items-center gap-2 text-sm text-stone-600 hover:text-black"
            >
              <Upload size={15} />
              Choose another image
            </button>
          )}

          <p className="mt-2 text-xs text-stone-400">
            Image upload is optional. You can create a product without an image.
          </p>
        </div>

        <div className="h-px bg-stone-200" />

        {/* Basic Information */}
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            ["name", "Product name", true],
            ["sku", "SKU", true],
            ["price", "Price", true],
            ["discountPrice", "Discount price", false],
            ["stock", "Stock quantity", true],
            ["sizes", "Sizes (S, M, L, XL)", false],
            ["colors", "Colors (Black, Beige)", false],
          ].map(([key, label, required]) => (
            <label className="text-sm" key={String(key)}>
              <span className="mb-1.5 block font-medium text-stone-700">
                {label}
              </span>

              <input
                required={Boolean(required)}
                type={
                  key === "price" ||
                  key === "discountPrice" ||
                  key === "stock"
                    ? "number"
                    : "text"
                }
                min={
                  key === "price" ||
                  key === "discountPrice" ||
                  key === "stock"
                    ? "0"
                    : undefined
                }
                step={
                  key === "price" || key === "discountPrice"
                    ? "0.01"
                    : "1"
                }
                className="field mt-0 w-full"
                value={v[key as keyof typeof v]}
                onChange={(e) =>
                  updateField(key as keyof typeof v, e.target.value)
                }
              />
            </label>
          ))}
        </div>

        {/* Category */}
        <label className="text-sm">
          <span className="mb-1.5 block font-medium text-stone-700">
            Category
          </span>

          <select
            required
            className="field mt-0 w-full"
            value={v.category}
            onChange={(e) => updateField("category", e.target.value)}
          >
            <option value="">Select category</option>

            {cats.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        {/* Description */}
        <label className="text-sm">
          <span className="mb-1.5 block font-medium text-stone-700">
            Product Description
          </span>

          <textarea
            className="field mt-0 w-full"
            rows={5}
            value={v.description}
            onChange={(e) => updateField("description", e.target.value)}
            placeholder="Write product details..."
          />
        </label>

        {/* Submit */}
        <button
          type="submit"
          disabled={uploading}
          className="btn flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {uploading ? (
            <>
              <Loader2 size={17} className="animate-spin" />
              Uploading image...
            </>
          ) : (
            "Create Product"
          )}
        </button>
      </form>
    </div>
  );
}
