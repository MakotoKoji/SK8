import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./Purchase.css";
import { SkateboardSVG } from "./Customize";

const STORAGE_KEY = "sk8_pending_purchase";

// ─── Success Modal ────────────────────────────────────────────────────────────
function SuccessModal({ item, qty, total, onClose }) {
  // Random order number + estimated delivery
  const orderNum   = useMemo(() => `SK8-${Math.floor(100000 + Math.random() * 900000)}`, []);
  const today      = new Date();
  const deliveryLo = new Date(today); deliveryLo.setDate(today.getDate() + 5);
  const deliveryHi = new Date(today); deliveryHi.setDate(today.getDate() + 8);
  const fmt        = d => d.toLocaleDateString("en-US", { month:"short", day:"numeric" });

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="success-modal" onClick={e => e.stopPropagation()}>
        {/* Animated check */}
        <div className="success-icon-wrap">
          <div className="success-circle">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none"
              stroke="#84cc16" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </div>
          <div className="success-rings" />
        </div>

        <h2 className="success-title">Order Placed!</h2>
        <p className="success-sub">Your custom build is confirmed and on its way.</p>

        <div className="success-order-box">
          <div className="success-order-row">
            <span className="success-order-label">Order #</span>
            <span className="success-order-val">{orderNum}</span>
          </div>
          <div className="success-order-row">
            <span className="success-order-label">Build</span>
            <span className="success-order-val">{item.shape} · {item.boardSize}"</span>
          </div>
          <div className="success-order-row">
            <span className="success-order-label">Qty</span>
            <span className="success-order-val">{qty}</span>
          </div>
          <div className="success-order-row">
            <span className="success-order-label">Total</span>
            <span className="success-order-val accent">${total.toFixed(2)}</span>
          </div>
        </div>

        {/* Delivery timeline */}
        <div className="success-delivery">
          <div className="delivery-icon">🚚</div>
          <div className="delivery-info">
            <span className="delivery-label">Estimated Delivery</span>
            <span className="delivery-dates">{fmt(deliveryLo)} – {fmt(deliveryHi)}</span>
          </div>
        </div>

        <div className="success-timeline">
          {["Order Confirmed","Building Your Board","Quality Check","Shipped","Delivered"].map((step, i) => (
            <div key={step} className={`timeline-step ${i <= 1 ? "done" : i === 2 ? "active" : ""}`}>
              <div className="timeline-dot" />
              {i < 4 && <div className="timeline-line" />}
              <span className="timeline-label">{step}</span>
            </div>
          ))}
        </div>

        <p className="success-email-note">
          A confirmation has been sent to your email.
        </p>

        <div className="success-actions">
          <button className="success-btn-secondary" onClick={onClose}>
            Back to Cart
          </button>
          <button className="success-btn-primary" onClick={() => {
            localStorage.removeItem(STORAGE_KEY);
            localStorage.removeItem("sk8_draft");
            onClose();
            window.location.href = "/";
          }}>
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Purchase Page ────────────────────────────────────────────────────────────
export default function Purchase() {
  const navigate       = useNavigate();
  const location       = useLocation();
  const [qty,          setQty]          = useState(1);
  const [showSuccess,  setShowSuccess]  = useState(false);

  const item = useMemo(() => {
    return (
      location.state?.item ||
      JSON.parse(localStorage.getItem(STORAGE_KEY) || "null")
    );
  }, [location.state]);

  if (!item) {
    return (
      <div className="purchase-page">
        <div className="purchase-empty">
          <span style={{ fontSize: 48 }}>🛹</span>
          <h2>Your cart is empty</h2>
          <p>Go build your perfect ride first.</p>
          <button className="cust-btn-save" onClick={() => navigate("/customize")}>
            Start Customizing
          </button>
        </div>
      </div>
    );
  }

  const perUnit = (item.basePrice || 0) + (item.truckPrice || 0) + (item.wheelPrice || 0) || item.totalPrice || 0;
  const total   = perUnit * qty;

  return (
    <div className="purchase-page">
      {showSuccess && (
        <SuccessModal
          item={item}
          qty={qty}
          total={total}
          onClose={() => setShowSuccess(false)}
        />
      )}

      {/* Header */}
      <header className="cust-header">
        <button className="cust-back" onClick={() => {
          const savedItem = JSON.parse(localStorage.getItem(STORAGE_KEY));
          if (savedItem) {
            localStorage.setItem("sk8_draft", JSON.stringify({
              shape:        savedItem.shape,
              boardSize:    savedItem.boardSize,
              woodColor:    savedItem.woodColor,
              truck:        savedItem.truck,
              truckSize:    savedItem.truckSize,
              wheelSize:    savedItem.wheelSize,
              uploadedImage:savedItem.uploadedImage,
            }));
          }
          navigate("/customize");
        }}>
          ← Back
        </button>

        <span className="cust-heading">Shopping Cart 🛒</span>

        <div className="cust-header-right" />
      </header>

      {/* Body */}
      <div className="purchase-layout">

        {/* LEFT — board preview */}
        <div className="purchase-left">
          <div className="purchase-frame">
            <div className="purchase-title">YOUR BUILD</div>
            <div className="purchase-preview">
              <SkateboardSVG
                shape={item.shape}
                boardSize={item.boardSize}
                woodColor={item.woodColor}
                truckFinish={item.truck}
                truckSize={item.truckSize}
                wheelSize={item.wheelSize}
                uploadedImage={item.uploadedImage}
              />
            </div>
          </div>
        </div>

        {/* RIGHT — order summary */}
        <div className="purchase-right">
          <div className="order-card">
            <div className="summary-header">ORDER SUMMARY</div>

            {[
              { label:"Shape",    value: item.shape },
              { label:"Size",     value: `${item.boardSize}"` },
              { label:"Deck",     value: item.woodLabel },
              { label:"Trucks",   value: `${item.truckLabel} · ${item.truckSize}` },
              { label:"Wheels",   value: `${item.wheelSize}mm` },
            ].map(row => (
              <div key={row.label} className="summary-row">
                <span className="summary-label">{row.label}</span>
                <span className="summary-dots" />
                <span className="summary-val accent">{row.value}</span>
              </div>
            ))}

            {/* Quantity */}
            <div className="summary-row">
              <span className="summary-label">Qty</span>
              <span className="summary-dots" />
              <div className="qty-controls">
                <button onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
                <span className="qty-val">{qty}</span>
                <button onClick={() => setQty(q => q + 1)}>+</button>
              </div>
            </div>

            {/* Unit price */}
            {qty > 1 && (
              <div className="summary-row">
                <span className="summary-label">Unit Price</span>
                <span className="summary-dots" />
                <span className="summary-val">${perUnit.toFixed(2)}</span>
              </div>
            )}

            {/* Total */}
            <div className="summary-total">
              <span>Total</span>
              <span className="summary-total-price">${total.toFixed(2)}</span>
            </div>

            {/* Shipping note */}
            <p className="shipping-note">
              🚚 Free shipping · Estimated 5–8 business days
            </p>

            {/* Actions */}
            <div className="purchase-actions">
              <button className="cust-btn-save purchase-btn" onClick={() => setShowSuccess(true)}>
                Purchase
              </button>
              <button className="purchase-btn-secondary" onClick={() => navigate("/customize")}>
                Edit Build
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
