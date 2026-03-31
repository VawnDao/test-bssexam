import "./App.css";
import { useState, useEffect } from "react";
import axios from "axios";

const API_BASE = "http://localhost:5000/api";

function App() {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    fetchStatus();
  }, []);

  const fetchStatus = async () => {
    try {
      const res = await axios.get(`${API_BASE}/product-status`);
      if (res.data.status === "ONLINE") {
        setProduct(res.data);
      } else {
        setProduct(null);
      }
    } catch (err) {
      console.error("Lỗi kết nối server");
    } finally {
      setLoading(false);
    }
  };

  const handleOrder = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });
    if (phone.length !== 20) {
      return setMessage({
        type: "error",
        text: "Số điện thoại phải nhập đủ chính xác 20 ký tự!",
      });
    }
    try {
      const res = await axios.post(`${API_BASE}/order`, { phone });
      setMessage({ type: "success", text: res.data.message });
      setPhone("");
      fetchStatus();
    } catch (err) {
      const errorMsg = err.response?.data?.error || "Có lỗi xảy ra";
      setMessage({ type: "error", text: errorMsg });
    }
  };

  if (loading) return <div className="container">Đang tải...</div>;

  if (!product) {
    return (
      <div className="container">
        <h1>No product</h1>
        <p>Hiện không có chương trình Flash Sale nào diễn ra.</p>
      </div>
    );
  }

  return (
    <div
      className="container"
      style={{ padding: "40px", maxWidth: "500px", margin: "0 auto" }}
    >
      <div
        className="product-card"
        style={{
          border: "1px solid #ddd",
          padding: "20px",
          borderRadius: "12px",
        }}
      >
        <h2 style={{ fontSize: "32px", color: "#333" }}>{product.name}</h2>
        <p style={{ fontSize: "20px", color: "#0071e3", fontWeight: "bold" }}>
          Giá: {product.price}
        </p>
        <p>
          Số lượng còn lại: <strong>{product.stock}</strong>
        </p>
        <form
          onSubmit={handleOrder}
          style={{
            marginTop: "20px",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
          }}
        >
          <input
            type="text"
            placeholder="Nhập số điện thoại:"
            value={phone}
            onChange={(e) => setPhone(e.target.value.slice(0, 20))}
            style={{
              padding: "12px",
              borderRadius: "8px",
              border: "1px solid #ccc",
            }}
          />

          {product.stock > 0 ? (
            <button
              type="submit"
              style={{
                backgroundColor: "#0071e3",
                color: "#fff",
                padding: "12px",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
              }}
            >
              Add to cart
            </button>
          ) : (
            <button
              disabled
              style={{
                backgroundColor: "#ccc",
                color: "#666",
                padding: "12px",
                border: "none",
                borderRadius: "8px",
              }}
            >
              Out of stock
            </button>
          )}
        </form>
        {message.text && (
          <p
            style={{
              marginTop: "15px",
              color: message.type === "error" ? "red" : "green",
              fontWeight: "500",
            }}
          >
            {message.text}
          </p>
        )}
      </div>
    </div>
  );
}

export default App;
