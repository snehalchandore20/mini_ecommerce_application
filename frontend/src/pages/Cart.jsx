import { useEffect, useState } from "react";

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  // =================================
  // GET CART
  // =================================

  const fetchCart = async () => {
    try {
      setLoading(true);
      setError("");

      if (!token) {
        setError("Please login to view your cart.");
        setLoading(false);
        return;
      }

      const response = await fetch("http://localhost:5000/api/cart", {
        method: "GET",

        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Failed to fetch cart");
        setLoading(false);
        return;
      }

      setCartItems(data.cart?.items || []);
    } catch (error) {
      console.error("Fetch cart error:", error);

      setError("Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  // =================================
  // LOAD CART
  // =================================

  useEffect(() => {
    fetchCart();
  }, []);

  // =================================
  // UPDATE QUANTITY
  // =================================

  const updateQuantity = async (productId, quantity) => {
    if (quantity < 1) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/cart/update/${productId}`,
        {
          method: "PUT",

          headers: {
            "Content-Type": "application/json",

            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            quantity: quantity,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to update quantity");
        return;
      }

      setCartItems(data.cart?.items || []);
    } catch (error) {
      console.error("Update quantity error:", error);

      alert("Unable to connect to server.");
    }
  };

  // =================================
  // REMOVE PRODUCT
  // =================================

  const removeFromCart = async (productId) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/cart/remove/${productId}`,
        {
          method: "DELETE",

          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to remove product");
        return;
      }

      setCartItems(data.cart?.items || []);
    } catch (error) {
      console.error("Remove cart error:", error);

      alert("Unable to connect to server.");
    }
  };

  // =================================
  // CALCULATE TOTAL
  // =================================

  const totalPrice = cartItems.reduce((total, item) => {
    const price = Number(item.product?.price || 0);

    const quantity = Number(item.quantity || 0);

    return total + price * quantity;
  }, 0);

  // =================================
  // LOADING
  // =================================

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <h3>Loading cart...</h3>
      </div>
    );
  }

  // =================================
  // NOT LOGGED IN
  // =================================

  if (!token) {
    return (
      <div className="container py-5">
        <div className="alert alert-warning">
          Please login to view your cart.
        </div>
      </div>
    );
  }

  // =================================
  // CART PAGE
  // =================================

  return (
    <div className="container py-5">
      {/* ================================= */}
      {/* PAGE TITLE */}
      {/* ================================= */}

      <div className="text-center mb-5">
        <h1 className="fw-bold">Shopping Cart</h1>

        <p className="text-muted">Review your products before checkout.</p>
      </div>

      {/* ================================= */}
      {/* ERROR */}
      {/* ================================= */}

      {error && <div className="alert alert-danger">{error}</div>}

      {/* ================================= */}
      {/* EMPTY CART */}
      {/* ================================= */}

      {!error && cartItems.length === 0 && (
        <div className="alert alert-info text-center">
          <h5 className="mb-2">Your cart is empty.</h5>

          <p className="mb-0">Add some products from the Home page.</p>
        </div>
      )}

      {/* ================================= */}
      {/* CART ITEMS */}
      {/* ================================= */}

      {cartItems.length > 0 && (
        <div className="row g-4">
          {/* ================================= */}
          {/* PRODUCTS */}
          {/* ================================= */}

          <div className="col-lg-8">
            {cartItems.map((item) => {
              const product = item.product;

              if (!product) {
                return null;
              }

              const itemTotal =
                Number(product.price || 0) * Number(item.quantity || 0);

              return (
                <div className="card shadow-sm border-0 mb-3" key={product._id}>
                  <div className="card-body">
                    <div className="row align-items-center g-3">
                      {/* IMAGE */}

                      <div className="col-md-3">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="img-fluid rounded"
                          style={{
                            width: "100%",
                            height: "150px",
                            objectFit: "cover",
                          }}
                        />
                      </div>

                      {/* PRODUCT DETAILS */}

                      <div className="col-md-3">
                        <h5 className="fw-bold">{product.name}</h5>

                        <p className="text-muted mb-1">{product.category}</p>

                        <p className="mb-0">₹{product.price}</p>
                      </div>

                      {/* QUANTITY */}

                      <div className="col-md-3">
                        <label className="form-label fw-bold">Quantity</label>

                        <div className="d-flex align-items-center gap-2">
                          <button
                            className="btn btn-outline-secondary"
                            disabled={item.quantity <= 1}
                            onClick={() =>
                              updateQuantity(product._id, item.quantity - 1)
                            }
                          >
                            -
                          </button>

                          <span
                            className="fw-bold"
                            style={{
                              minWidth: "30px",
                              textAlign: "center",
                            }}
                          >
                            {item.quantity}
                          </span>

                          <button
                            className="btn btn-outline-secondary"
                            disabled={item.quantity >= product.stock}
                            onClick={() =>
                              updateQuantity(product._id, item.quantity + 1)
                            }
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* TOTAL + REMOVE */}

                      <div className="col-md-3 text-md-end">
                        <p className="fw-bold mb-2">₹{itemTotal}</p>

                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => removeFromCart(product._id)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ================================= */}
          {/* CART SUMMARY */}
          {/* ================================= */}

          <div className="col-lg-4">
            <div className="card shadow border-0">
              <div className="card-body p-4">
                <h4 className="fw-bold mb-4">Cart Summary</h4>

                <div className="d-flex justify-content-between mb-3">
                  <span>Items</span>

                  <span>{cartItems.length}</span>
                </div>

                <hr />

                <div className="d-flex justify-content-between mb-4">
                  <span className="fw-bold">Total</span>

                  <span className="fw-bold fs-4">₹{totalPrice}</span>
                </div>

                <button className="btn btn-primary w-100" disabled>
                  Checkout
                </button>

                <small className="text-muted d-block text-center mt-2">
                  Checkout functionality can be added later.
                </small>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
