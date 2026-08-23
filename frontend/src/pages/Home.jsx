import { useEffect, useState } from "react";

const Home = () => {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");

  // =================================
  // SEARCH, CATEGORY FILTER & PAGINATION
  // =================================

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [page, setPage] = useState(1);

  const productsPerPage = 6;

  // =================================
  // EDIT FORM
  // =================================

  const [editingProduct, setEditingProduct] = useState(null);

  const [editFormData, setEditFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    stock: "",
    image: null,
  });

  const token = localStorage.getItem("token");

  const storedUser = localStorage.getItem("user");

  const user = storedUser ? JSON.parse(storedUser) : null;

  // =================================
  // GET PRODUCTS
  // =================================

  const fetchProducts = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/products");

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Failed to fetch products");
        return;
      }

      setProducts(data.products);
    } catch (error) {
      console.error("Fetch products error:", error);

      setError("Unable to connect to server.");
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // =================================
  // SEARCH + CATEGORY FILTER
  // =================================

  const categories = [
    "All",
    ...new Set(
      products
        .map((product) => product.category)
        .filter((category) => category),
    ),
  ];

  const filteredProducts = products.filter((product) => {
    const productName = product.name || "";

    const matchesSearch = productName
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory = category === "All" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  // =================================
  // PAGINATION
  // =================================

  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);

  const startIndex = (page - 1) * productsPerPage;

  const currentProducts = filteredProducts.slice(
    startIndex,
    startIndex + productsPerPage,
  );

  // =================================
  // DELETE PRODUCT
  // =================================

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?",
    );

    if (!confirmDelete) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/products/${id}`, {
        method: "DELETE",

        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to delete product");
        return;
      }

      setProducts((prevProducts) =>
        prevProducts.filter((product) => product._id !== id),
      );

      if (currentProducts.length === 1 && page > 1) {
        setPage(page - 1);
      }
    } catch (error) {
      console.error("Delete product error:", error);

      alert("Unable to connect to server.");
    }
  };

  // =================================
  // OPEN EDIT FORM
  // =================================

  const handleEdit = (product) => {
    setEditingProduct(product);

    setEditFormData({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      stock: product.stock,
      image: null,
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =================================
  // EDIT INPUT CHANGE
  // =================================

  const handleEditChange = (e) => {
    setEditFormData({
      ...editFormData,
      [e.target.name]: e.target.value,
    });
  };

  // =================================
  // EDIT IMAGE CHANGE
  // =================================

  const handleEditImageChange = (e) => {
    setEditFormData({
      ...editFormData,
      image: e.target.files[0],
    });
  };

  // =================================
  // UPDATE PRODUCT
  // =================================

  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!editingProduct) {
      return;
    }

    setError("");

    try {
      const data = new FormData();

      data.append("name", editFormData.name);
      data.append("description", editFormData.description);
      data.append("price", editFormData.price);
      data.append("category", editFormData.category);
      data.append("stock", editFormData.stock);

      // Image is optional during update
      if (editFormData.image) {
        data.append("image", editFormData.image);
      }

      const response = await fetch(
        `http://localhost:5000/api/products/${editingProduct._id}`,
        {
          method: "PUT",

          headers: {
            Authorization: `Bearer ${token}`,
          },

          body: data,
        },
      );

      const result = await response.json();

      if (!response.ok) {
        setError(result.message || "Failed to update product");
        return;
      }

      // Update product inside products array
      setProducts((prevProducts) =>
        prevProducts.map((product) =>
          product._id === editingProduct._id ? result.product : product,
        ),
      );

      // Close edit mode
      setEditingProduct(null);

      // Reset edit form
      setEditFormData({
        name: "",
        description: "",
        price: "",
        category: "",
        stock: "",
        image: null,
      });

      // Go back to first page
      setPage(1);
    } catch (error) {
      console.error("Update product error:", error);

      setError("Unable to connect to server.");
    }
  };

  // =================================
  // CANCEL EDIT
  // =================================

  const handleCancelEdit = () => {
    setEditingProduct(null);

    setEditFormData({
      name: "",
      description: "",
      price: "",
      category: "",
      stock: "",
      image: null,
    });

    setError("");
  };

  // =================================
  // ADD TO CART
  // =================================

  const handleAddToCart = async (product) => {
    try {
      if (!token) {
        alert("Please login first.");
        return;
      }

      const response = await fetch("http://localhost:5000/api/cart/add", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify({
          productId: product._id,
          quantity: 1,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to add product to cart");
        return;
      }

      alert(`${product.name} added to cart`);
    } catch (error) {
      console.error("Add to cart error:", error);

      alert("Unable to connect to server.");
    }
  };

  // =================================
  // RETURN
  // =================================

  return (
    <div>
      <div className="container py-5">
        {/* ================================================= */}
        {/* EDIT PRODUCT PAGE */}
        {/* ================================================= */}

        {user?.role === "admin" && editingProduct ? (
          <div className="row justify-content-center">
            <div className="col-md-8 col-lg-7">
              <div className="card shadow border-0">
                <div className="card-body p-4 p-md-5">
                  <div className="text-center mb-4">
                    <h2 className="fw-bold">Edit Product</h2>

                    <p className="text-muted mb-0">
                      Update product information
                    </p>
                  </div>

                  {/* ERROR */}

                  {error && <div className="alert alert-danger">{error}</div>}

                  {/* EDIT FORM */}

                  <form onSubmit={handleUpdate}>
                    {/* Product Name */}

                    <div className="mb-3">
                      <label className="form-label fw-bold">Product Name</label>

                      <input
                        type="text"
                        name="name"
                        className="form-control"
                        placeholder="Enter product name"
                        value={editFormData.name}
                        onChange={handleEditChange}
                        required
                      />
                    </div>

                    {/* Description */}

                    <div className="mb-3">
                      <label className="form-label fw-bold">Description</label>

                      <textarea
                        name="description"
                        className="form-control"
                        rows="4"
                        placeholder="Enter product description"
                        value={editFormData.description}
                        onChange={handleEditChange}
                        required
                      />
                    </div>

                    {/* Price */}

                    <div className="mb-3">
                      <label className="form-label fw-bold">Price</label>

                      <input
                        type="number"
                        name="price"
                        className="form-control"
                        placeholder="Enter price"
                        min="0"
                        value={editFormData.price}
                        onChange={handleEditChange}
                        required
                      />
                    </div>

                    {/* Category */}

                    <div className="mb-3">
                      <label className="form-label fw-bold">Category</label>

                      <select
                        name="category"
                        className="form-select"
                        value={editFormData.category}
                        onChange={handleEditChange}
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
                      <label className="form-label fw-bold">Stock</label>

                      <input
                        type="number"
                        name="stock"
                        className="form-control"
                        placeholder="Enter stock quantity"
                        min="0"
                        value={editFormData.stock}
                        onChange={handleEditChange}
                        required
                      />
                    </div>

                    {/* Image */}

                    <div className="mb-4">
                      <label className="form-label fw-bold">
                        Change Product Image
                      </label>

                      <input
                        type="file"
                        name="image"
                        className="form-control"
                        accept="image/*"
                        onChange={handleEditImageChange}
                      />

                      <small className="text-muted">
                        Leave empty to keep the current image.
                      </small>
                    </div>

                    {/* BUTTONS */}

                    <div className="d-flex gap-2">
                      <button type="submit" className="btn btn-success w-50">
                        Update Product
                      </button>

                      <button
                        type="button"
                        className="btn btn-secondary w-50"
                        onClick={handleCancelEdit}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ================================================= */
          /* NORMAL HOME PAGE */
          /* ================================================= */

          <>
            {/* HOME HEADER */}

            <div className="text-center mb-5">
              <h1 className="display-5 fw-bold">Welcome to Mini E-Commerce</h1>

              <p className="lead text-muted">
                Browse our products and add your favorites to cart.
              </p>
            </div>

            {/* ERROR */}

            {error && <div className="alert alert-danger">{error}</div>}

            {/* PRODUCTS */}

            <h2 className="fw-bold mb-4">Products</h2>

            {/* SEARCH + CATEGORY */}

            <div className="row g-3 mb-4">
              {/* Search */}

              <div className="col-md-8">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search products..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                />
              </div>

              {/* Category */}

              <div className="col-md-4">
                <select
                  className="form-select"
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setPage(1);
                  }}
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* PRODUCT LIST */}

            {currentProducts.length === 0 ? (
              <div className="alert alert-info">No products found.</div>
            ) : (
              <div className="row g-4">
                {currentProducts.map((product) => (
                  <div className="col-md-6 col-lg-4" key={product._id}>
                    <div className="card h-100 shadow-sm">
                      {/* ================================= */}
                      {/* PRODUCT IMAGE */}
                      {/* ================================= */}

                      <img
                        src={product.image}
                        className="card-img-top"
                        alt={product.name}
                        style={{
                          width: "100%",
                          height: "250px",
                          objectFit: "contain",
                          backgroundColor: "#f8f9fa",
                          padding: "10px",
                        }}
                      />

                      {/* DETAILS */}

                      <div className="card-body d-flex flex-column">
                        <h5 className="card-title">{product.name}</h5>

                        <p className="card-text text-muted">
                          {product.description}
                        </p>

                        <p>
                          <strong>Category:</strong> {product.category}
                        </p>

                        <p>
                          <strong>Price:</strong> ₹{product.price}
                        </p>

                        <p>
                          <strong>Stock:</strong> {product.stock}
                        </p>

                        {/* ADMIN */}

                        {user?.role === "admin" && (
                          <div className="d-flex gap-2 mt-auto">
                            <button
                              className="btn btn-warning w-50"
                              onClick={() => handleEdit(product)}
                            >
                              Edit
                            </button>

                            <button
                              className="btn btn-danger w-50"
                              onClick={() => handleDelete(product._id)}
                            >
                              Delete
                            </button>
                          </div>
                        )}

                        {/* USER */}

                        {user?.role === "user" && (
                          <button
                            className="btn btn-primary mt-auto"
                            disabled={product.stock === 0}
                            onClick={() => handleAddToCart(product)}
                          >
                            {product.stock === 0
                              ? "Out of Stock"
                              : "Add to Cart"}
                          </button>
                        )}

                        {/* NOT LOGGED IN */}

                        {!token && (
                          <button
                            className="btn btn-secondary mt-auto"
                            onClick={() => {
                              window.location.href = "/login";
                            }}
                          >
                            Login to Buy
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* PAGINATION */}

            {totalPages > 1 && (
              <div className="d-flex justify-content-center align-items-center gap-3 mt-5">
                <button
                  className="btn btn-secondary"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                >
                  Previous
                </button>

                <span className="fw-bold">
                  Page {page} of {totalPages}
                </span>

                <button
                  className="btn btn-secondary"
                  disabled={page === totalPages}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* ================================================= */}
      {/* FOOTER */}
      {/* ================================================= */}

      <footer className="bg-dark text-white text-center py-4 mt-5">
        <p className="mb-1">© 2026 Mini E-Commerce</p>

        <small className="text-secondary">Built with MERN Stack</small>
      </footer>
    </div>
  );
};

export default Home;
