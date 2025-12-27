import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { toast } from "react-toastify";
import { FaTimes } from "react-icons/fa";

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { clearCart } = useCart();
  const [orderDetails, setOrderDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handlePaymentSuccess = async () => {
      try {
        // Get order details from sessionStorage (set before redirecting to payment)
        const storedOrderData = sessionStorage.getItem("pendingOrderData");
        
        if (!storedOrderData) {
          console.error("No pending order data found");
          toast.error("Order confirmation not found. Please contact support.");
          setLoading(false);
          return;
        }

        const orderData = JSON.parse(storedOrderData);
        
        // Display order details
        setOrderDetails({
          orderId: orderData.orderId || `ORD-${Date.now()}`,
          totalAmount: orderData.totalAmount,
          paymentMethod: orderData.paymentMethod,
          items: orderData.items,
        });

        // Clear the cart (both server and local)
        await clearCart();

        // Clear the sessionStorage
        sessionStorage.removeItem("pendingOrderData");

        // Show success toast
        toast.success("Payment successful! Your order has been confirmed.");

        setLoading(false);
      } catch (error) {
        console.error("Error processing payment success:", error);
        toast.error("Error processing your order. Please contact support.");
        setLoading(false);
      }
    };

    handlePaymentSuccess();
  }, [clearCart]);

  const handleClose = () => {
    navigate("/home");
  };

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: "#FFF5F5" }}
      >
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-gray-200 border-t-red-600 rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600 font-semibold">Processing your order...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 pt-32"
      style={{ backgroundColor: "#FFF5F5" }}
    >
      <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-auto relative shadow-2xl border-t-4 border-green-500">
        {/* Close button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 transition-colors"
          aria-label="Close success modal"
        >
          <FaTimes className="text-gray-500 w-5 h-5" />
        </button>

        {/* Success Content */}
        <div className="text-center pt-4">
          {/* Success Icon */}
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg
              className="w-10 h-10 text-green-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>

          {/* Success Message */}
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            🎉 Order Confirmed!
          </h2>

          <p className="text-gray-600 mb-2">
            Payment successful! Your order will be delivered soon.
          </p>

          {/* Order Details */}
          {orderDetails && (
            <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 font-medium">Order ID:</span>
                  <span className="font-mono text-sm font-bold text-red-600 bg-red-50 px-2 py-1 rounded">
                    {orderDetails.orderId}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 font-medium">Total Amount:</span>
                  <span className="text-lg font-bold text-gray-900">
                    ₹{orderDetails.totalAmount?.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 font-medium">Payment Method:</span>
                  <span className="text-gray-900 capitalize">
                    {orderDetails.paymentMethod === "online"
                      ? "Online Payment"
                      : orderDetails.paymentMethod}
                  </span>
                </div>
                <div className="flex justify-between items-start">
                  <span className="text-gray-600 font-medium">Items:</span>
                  <span className="text-right text-gray-900">
                    {orderDetails.items?.length || 0} item(s)
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Info Message */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-6 text-left">
            <p className="text-sm text-blue-900">
              📧 A confirmation email has been sent to your registered email address with order details and tracking information.
            </p>
          </div>

          {/* Continue Shopping Button */}
          <button
            onClick={handleClose}
            className="w-full text-white py-3 rounded-xl font-semibold transition-all active:scale-95 shadow-soft hover:shadow-card border-2"
            style={{
              backgroundColor: "rgb(238, 34, 37)",
              borderColor: "rgb(200, 20, 22)",
            }}
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;
