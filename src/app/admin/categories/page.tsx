
"use client";

import { useEffect, useState } from "react";
import { api, unwrap } from "@/lib/api";
import { toast } from "sonner";

interface Category {
  _id: string;
  name: string;
  image?: string;
}

export default function AdminCategories() {
  const [items, setItems] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Load categories
  const load = async () => {
    try {
      const response = await api.get("/categories");
      const data = unwrap(response);

      setItems(
        Array.isArray(data?.categories)
          ? data.categories
          : Array.isArray(data?.data?.categories)
            ? data.data.categories
            : []
      );
    } catch {
      toast.error("Failed to load categories");
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Select image
  const handleImageChange = (selectedFile: File | null) => {
    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      toast.error("Please select a valid image");
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5MB");
      return;
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  // Create category
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Category name is required");
      return;
    }

    setLoading(true);

    try {
      let imageUrl = image;

      // Upload image first
      if (file) {
        const formData = new FormData();
        formData.append("image", file);

        const uploadResponse = await api.post(
          "/admin/upload/single",
          formData
        );

        const uploaded = unwrap(uploadResponse);

        imageUrl =
          uploaded?.url ||
          uploaded?.imageUrl ||
          uploaded?.secure_url ||
          uploaded?.image?.url ||
          uploaded?.data?.url ||
          uploaded?.data?.secure_url ||
          "";

        if (!imageUrl) {
          throw new Error("Image upload response did not contain a URL");
        }
      }

      await api.post("/admin/categories", {
        name: name.trim(),
        image: imageUrl,
      });

      toast.success("Category created successfully");

      setName("");
      setImage("");
      setFile(null);
      setPreview("");

      await load();
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to create category"
      );
    } finally {
      setLoading(false);
    }
  };

  // Delete category
  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmed) return;

    setDeletingId(id);

    try {
      await api.delete(`/admin/categories/${id}`);

      setItems((prev) => prev.filter((item) => item._id !== id));

      toast.success("Category deleted successfully");
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Cannot delete category"
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="serif text-4xl">Categories</h1>
        <p className="text-sm text-gray-500 mt-2">
          Manage your store categories.
        </p>
      </div>

      {/* Create Category */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border p-5 space-y-4"
      >
        <h2 className="font-semibold text-lg">Add New Category</h2>

        <div className="flex flex-wrap gap-3">
          <input
            required
            className="field flex-1 min-w-40"
            placeholder="Category name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <label className="field flex-1 min-w-40 cursor-pointer flex items-center">
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) =>
                handleImageChange(e.target.files?.[0] || null)
              }
            />
            <span className="text-gray-500">
              {file ? file.name : "Choose category image"}
            </span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="btn disabled:opacity-50"
          >
            {loading ? "Creating..." : "Add Category"}
          </button>
        </div>

        {preview && (
          <div className="relative w-28 h-28">
            <img
              src={preview}
              alt="Category preview"
              className="w-full h-full object-cover rounded-lg border"
            />

            <button
              type="button"
              onClick={() => {
                setFile(null);
                setPreview("");
              }}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6"
            >
              ×
            </button>
          </div>
        )}
      </form>

      {/* Category List */}
      <div className="bg-white rounded-xl border overflow-hidden">
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className="font-semibold">All Categories</h2>
          <span className="text-sm text-gray-500">
            {items.length} categories
          </span>
        </div>

        {items.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            No categories found.
          </div>
        ) : (
          <div className="divide-y">
            {items.map((category) => (
              <div
                key={category._id}
                className="p-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {category.image ? (
                    <img
                      src={category.image}
                      alt={category.name}
                      className="w-12 h-12 rounded-lg object-cover border"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400">
                      No Image
                    </div>
                  )}

                  <span className="font-medium truncate">
                    {category.name}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={deletingId === category._id}
                  onClick={() => handleDelete(category._id)}
                  className="text-sm text-red-600 hover:text-red-800 disabled:opacity-50"
                >
                  {deletingId === category._id
                    ? "Deleting..."
                    : "Delete"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
