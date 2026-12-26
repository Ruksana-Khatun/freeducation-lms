import React, { useEffect, useEffectEvent, useRef, useState } from "react";
import Layout from "../../Layout/Layout";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import {
  getRazorPayId,
  createCourseOrder,
  verifyCoursePayment,
  checkCourseOrderStatus,
} from "../../Redux/razorpaySlice";
import { refreshUserData } from "../../Redux/authSlice";
import { toast } from "react-hot-toast";

const getCheckoutContact = (phone) => {
  const digits = String(phone || "").replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  return "";
};

const Checkout = ({ selectedCourse, onClose }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { state: locationState } = useLocation();
  const course = selectedCourse || locationState?.course;
  const checkoutStarted = useRef(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [orderReady, setOrderReady] = useState(false);

  const razorPayKey = useSelector((state) => state.razorpay.key);
  const order_id = useSelector((state) => state.razorpay.order_id);
  const courseIdForOrder = useSelector((state) => state.razorpay.courseIdForOrder);
  const userData = useSelector((state) => state.auth.data);

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => {
        toast.error("Failed to load payment gateway. Please try again.");
        resolve(null);
      };
      document.body.appendChild(script);
    });
  };

  const handleBuyCourse = async (event) => {
    event?.preventDefault();
    if (!course) {
      toast.error("Please select a course first");
      return;
    }
    if (!razorPayKey || !order_id || courseIdForOrder !== course._id) {
      toast.error("Please wait, payment is loading...");
      return;
    }

    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded && !window.Razorpay) {
      setCheckoutError("Payment gateway could not be loaded. Please try again.");
      return;
    }

    let pollingActive = true;
    let openingCourse = false;
    const openPurchasedCourse = () => {
      if (openingCourse) return;
      openingCourse = true;
      pollingActive = false;
      if (selectedCourse && onClose) onClose();
      navigate("/course/displaylectures", { state: course, replace: true });
      // Refresh the account in the background so the player opens immediately.
      dispatch(refreshUserData());
    };
    const options = {
      key: razorPayKey,
      order_id: order_id,
      name: "FreeEducation",
      description: course?.title || "Course purchase",
      handler: async function (response) {
        pollingActive = false;
        if (openingCourse) return;
        const res = await dispatch(
          verifyCoursePayment({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            courseId: course._id,
          })
        );
        if (res?.payload?.success) {
          toast.success("Payment successful");
          openPurchasedCourse();
        } else if (!openingCourse) {
          navigate("/checkout/fail");
        }
      },
      modal: {
        ondismiss: () => {
          pollingActive = false;
          if (onClose) onClose();
          else navigate(-1);
        },
      },
      prefill: {
        name: userData?.fullName ?? "",
        email: userData?.email ?? "",
        contact: getCheckoutContact(userData?.phone),
      },
      theme: { color: "#F37254" },
    };
    const paymentObject = new window.Razorpay(options);
    const pollPaymentStatus = async () => {
      if (!pollingActive) return;
      try {
        const result = await dispatch(
          checkCourseOrderStatus({
            orderId: order_id,
            courseId: course._id,
          })
        );
        if (result?.payload?.paid) {
          openPurchasedCourse();
          return;
        }
      } catch {
        // Keep polling while Razorpay is processing the QR payment.
      }
      setTimeout(pollPaymentStatus, 3000);
    };
    paymentObject.open();
    pollPaymentStatus();
  };

  const startCheckout = useEffectEvent(() => {
    handleBuyCourse().catch(() => {
      setCheckoutError("Could not open payment checkout. Please try again.");
    });
  });

  useEffect(() => {
    if (!course) {
      navigate("/courses", { replace: true });
      return;
    }
    (async () => {
      const keyResult = await dispatch(getRazorPayId());
      if (keyResult.meta?.requestStatus === "rejected" || !keyResult.payload) {
        setCheckoutError("Could not load payment checkout. Please return to the course and try again.");
        return;
      }
      const orderResult = await dispatch(createCourseOrder(course._id));
      if (orderResult.meta?.requestStatus === "rejected" || !orderResult.payload) {
        setCheckoutError("Could not create the payment order. Please return to the course and try again.");
        return;
      }
      setOrderReady(true);
    })();
  }, [course, dispatch, navigate]);

  useEffect(() => {
    if (!course || !orderReady || checkoutStarted.current) return;
    if (!razorPayKey || !order_id || courseIdForOrder !== course._id) return;
    checkoutStarted.current = true;
    startCheckout();
  }, [course, orderReady, razorPayKey, order_id, courseIdForOrder]);

  if (!course) return null;
  if (!checkoutError) return null;

  if (selectedCourse) {
    return (
      <div className="mt-3 space-y-2 text-sm">
        <p role="alert" className="text-red-300">{checkoutError}</p>
        <button type="button" onClick={onClose} className="ui-secondary-button">Close</button>
      </div>
    );
  }

  return (
    <Layout>
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center text-slate-200">
        <p role="alert">{checkoutError}</p>
        <button type="button" onClick={() => navigate(-1)} className="ui-secondary-button">Back to course</button>
      </div>
    </Layout>
  );
};

export default Checkout;
