import { useState } from "react";

const AdminPanel = () => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    stock: "",
    image: null,
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // ===============================
  // HANDLE INPUT CHANGE
  // ===============================

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // ===============================
  // HANDLE IMAGE CHANGE
  // ===============================

  const handleImageChange = (e) => {
    setFormData({
      ...formData,
      image: e.target.files[0],
    });
  };

  // ===============================
  // ADD PRODUCT
  // ===============================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setLoading(true);

    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please login as admin first.");
      setLoading(false);
      return;
    }

    if (!formData.image) {
      setError("Product image is required.");
      setLoading(false);
      return;
    }

    const data = new FormData();

    data.append("name", formData.name);
    data.append("description", formData.description);
    data.append("price", formData.price);
    data.append("category", formData.category);
    data.append("stock", formData.stock);
    data.append("image", formData.image);

    try {
      const response = await fetch("http://localhost:5000/api/products", {
        method: "POST",

        headers: {
          Authorization: `Bearer ${token}`,
        },

        body: data,
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.message || "Failed to add product");

        setLoading(false);
        return;
      }

      setMessage("Product added successfully!");

      // Reset form
      setFormData({
        name: "",
        description: "",
        price: "",
        category: "",
        stock: "",
        image: null,
      });

      // Clear file input
      const imageInput = document.getElementById("productImage");

      if (imageInput) {
        imageInput.value = "";
      }
    } catch (error) {
      console.error("Add product error:", error);

      setError("Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-7">
          <div className="card shadow border-0">
            <div className="card-body p-4 p-md-5">
              {/* =============================== */}
              {/* TITLE */}
              {/* =============================== */}

              <div className="text-center mb-4">
                <h2 className="fw-bold">Add New Product</h2>
              </div>

              {/* =============================== */}
              {/* SUCCESS MESSAGE */}
              {/* =============================== */}

              {message && <div className="alert alert-success">{message}</div>}

              {/* =============================== */}
              {/* ERROR MESSAGE */}
              {/* =============================== */}

              {error && <div className="alert alert-danger">{error}</div>}

              {/* =============================== */}
              {/* ADD PRODUCT FORM */}
              {/* =============================== */}

              <form onSubmit={handleSubmit}>
                {/* Product Name */}

                <div className="mb-3">
                  <label className="form-label, fw-bold">Product Name</label>

                  <input
                    type="text"
                    name="name"
                    className="form-control"
                    placeholder="Enter product name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* Description */}

                <div className="mb-3">
                  <label className="form-label, fw-bold">Description</label>

                  <textarea
                    name="description"
                    className="form-control"
                    rows="4"
                    placeholder="Enter product description"
                    value={formData.description}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* Price */}

                <div className="mb-3">
                  <label className="form-label, fw-bold">Price</label>

                  <input
                    type="number"
                    name="price"
                    className="form-control"
                    placeholder="Enter price"
                    min="0"
                    value={formData.price}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* Category */}

                <div className="mb-3">
                  <label className="form-label. fw-bold">Category</label>

                  <select
                    name="category"
                    className="form-select"
                    value={formData.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Category</option>

                    <option value="Electronics">Electronics</option>

                    <option value="Clothing">Clothing</option>

                    <option value="Books">Books</option>

                    <option value="Shoes">Shoes</option>

                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* Stock */}

                <div className="mb-3">
                  <label className="form-label , fw-bold">Stock</label>

                  <input
                    type="number"
                    name="stock"
                    className="form-control"
                    placeholder="Enter stock quantity"
                    min="0"
                    value={formData.stock}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* Image */}

                <div className="mb-4">
                  <label className="form-label, fw-bold">Product Image</label>

                  <input
                    id="productImage"
                    type="file"
                    name="image"
                    className="form-control"
                    accept="image/*"
                    onChange={handleImageChange}
                    required
                  />

                  <small className="text-muted">JPG, PNG, WEBP up to 5MB</small>
                </div>

                {/* Submit */}

                <button
                  type="submit"
                  className="btn btn-primary w-100"
                  disabled={loading}
                >
                  {loading ? "Adding Product..." : "Add Product"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
