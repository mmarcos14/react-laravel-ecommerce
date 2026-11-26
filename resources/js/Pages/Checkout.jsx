import { useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { CardElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { useCart } from "../ServiceContext/ProviderCartContext";
import { useAuth } from "../ServiceContext/ProviderServiceContext";
import "./Checkout.css";
import { Layout } from "./Layout";

export const Checkout = () => {
    const { cart, setCart } = useCart();
    const { user, CreateOne, loading, getUser } = useAuth();

    const stripe = useStripe();
    const elements = useElements();
    const navigate = useNavigate();
    const products = cart?.product || [];

    const [verify, setVerify] = useState(false);
    const [count, setCount] = useState(0);
    const [processing, setProcessing] = useState(false);
    const [processingMessage, setProcessingMessage] = useState("");

    const [form, setForm] = useState({
        firstname: "",
        lastname: "",
        email: "",
        address: "",
        city: "",
        country: "",
        zip: "",
        phone: "",
        paymentMethod: "card",
        password: "ambroise14",
    });

    const [form2, setForm2] = useState({
        name2: "",
        lastname2: "",
        street2: "",
        city2: "",
        state2: "",
        country2: "",
        zip2: "",
        phone2: "",
        paymentMethod: "card",
        password: "ambroise14",
    });

    useEffect(() => {
        if (user) {
            setForm((prev) => ({
                ...prev,
                firstname: user?.firstname || "",
                lastname: user?.lastname || "",
                email: user?.email || "",
                address: user?.adresse?.[0]?.adress || "",
                city: user?.adresse?.[0]?.city || "",
                country: user?.adresse?.[0]?.country || "",
                zip: user?.adresse?.[0]?.zip || "",
                phone: user?.adresse?.[0]?.phone || "",
            }));
        }
    }, [user]);

    const total = useMemo(
        () =>
            products.reduce(
                (sum, item) =>
                    sum +
                    Number(item.product_price || 0) * Number(item.qt || 0),
                0
            ),
        [products]
    );

    const totalItems = useMemo(
        () => products.reduce((sum, item) => sum + Number(item.qt || 0), 0),
        [products]
    );

    const shipping = total > 0 ? 5 : 0;
    const grandTotal = total + shipping;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleDeliveryAdress = (e) => {
        const { name, value } = e.target;
        setForm2((prev) => ({ ...prev, [name]: value }));
    };

    const handleNewAddress = () => {
        setCount((prev) => (prev === 1 ? 0 : 1));
        setVerify(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (processing) return;

        if (!products.length) {
            alert("Your cart is empty.");
            return;
        }

        if (form.paymentMethod !== "card") {
            alert("PayPal payment is not available yet.");
            return;
        }

        if (!stripe || !elements) {
            alert("Payment system is not ready yet.");
            return;
        }

        setProcessing(true);
        setProcessingMessage("Preparing your secure payment...");

        try {
            const paymentIntent = await CreateOne("payment", {
                amount: grandTotal,
            });

            if (!paymentIntent?.data?.clientSecret) {
                alert("Unable to initialize payment.");
                return;
            }

            const cardElement = elements.getElement(CardElement);

            if (!cardElement) {
                alert("Card information is missing.");
                return;
            }

            setProcessingMessage("Confirming your payment securely...");

            const result = await stripe.confirmCardPayment(
                paymentIntent.data.clientSecret,
                {
                    payment_method: {
                        card: cardElement,
                        billing_details: {
                            name: `${form.firstname} ${form.lastname}`,
                            email: form.email,
                        },
                    },
                }
            );

            if (result.error) {
                alert(result.error.message);
                return;
            }

            if (result.paymentIntent?.status === "succeeded") {
                setProcessingMessage(
                    "Payment successful! Creating your order, please wait..."
                );

                const response = await CreateOne("order", {
                    form,
                    form2,
                    products,
                    total: grandTotal,
                });

                if (response?.data?.status === 200) {
                    setProcessingMessage("Order confirmed! Redirecting...");
                    setCart({ product: [] });
                    await getUser();
                    navigate("/orders");
                } else {
                    alert(
                        "Payment succeeded, but the order could not be created."
                    );
                }
            }
        } catch (error) {
            console.log(error);
            alert("An error occurred while processing your order.");
        } finally {
            setProcessing(false);
            setProcessingMessage("");
        }
    };

    if (loading) {
        return (
            <div className="checkout-loading">
                <div className="checkout-spinner"></div>
                <p>Loading checkout...</p>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    const adresseComplete = user?.adresse?.find(
        (adresse) =>
            adresse.adress?.trim() &&
            adresse.city?.trim() &&
            adresse.country?.trim() &&
            adresse.zip?.trim()
    );

    const hascompleteadresse = Boolean(adresseComplete);

    return (
        <Layout>
            <div className="checkout-wrapper">
                <div className="container checkout-page">
                    <div className="checkout-topbar">
                        <div className="checkout-topbar-info">
                            <span className="checkout-eyebrow">
                                <i className="fa fa-lock mr-2"></i>
                                SECURE CHECKOUT
                            </span>
                            <h2>Complete your order</h2>
                            <p>
                                Review your information and confirm your purchase.
                            </p>
                        </div>

                        <div className="checkout-secure-badge">
                            <i className="fa fa-shield mr-2"></i>
                            256-bit Encrypted
                        </div>
                    </div>

                    <div className="row checkout-layout">
                        <div className="col-lg-8 mb-4">
                            <div className="card checkout-panel">
                                <div className="card-body checkout-panel-body">
                                    <div className="checkout-section-heading">
                                        <span className="checkout-step-number">
                                            1
                                        </span>
                                        <div>
                                            <h4>Delivery information</h4>
                                            <p>
                                                Where should we deliver your order?
                                            </p>
                                        </div>
                                    </div>

                                    <div className="checkout-address-preview">
                                        <div className="checkout-address-icon">
                                            <i className="fa fa-map-marker"></i>
                                        </div>

                                        <div className="checkout-address-content">
                                            <strong>
                                                {user?.adresse?.[0]?.adress ||
                                                    "Delivery address"}
                                            </strong>
                                            <span>
                                                {[
                                                    user?.adresse?.[0]?.city,
                                                    user?.adresse?.[0]?.country,
                                                    user?.adresse?.[0]?.zip,
                                                ]
                                                    .filter(Boolean)
                                                    .join(", ") ||
                                                    "Complete your address below"}
                                            </span>
                                        </div>

                                        {form.zip && form.country && (
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-primary checkout-address-button"
                                                onClick={handleNewAddress}
                                            >
                                                {count ? "Cancel" : "New address"}
                                            </button>
                                        )}
                                    </div>

                                    <form onSubmit={handleSubmit}>
                                        {!hascompleteadresse && (
                                            <div className="checkout-form-section">
                                                <h5 className="checkout-section-title">
                                                    Personal & delivery details
                                                </h5>

                                                <div className="row">
                                                    <div className="col-md-6 form-group">
                                                        <label>First name</label>
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            name="firstname"
                                                            value={form.firstname}
                                                            onChange={handleChange}
                                                            required
                                                        />
                                                    </div>

                                                    <div className="col-md-6 form-group">
                                                        <label>Last name</label>
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            name="lastname"
                                                            value={form.lastname}
                                                            onChange={handleChange}
                                                            required
                                                        />
                                                    </div>

                                                    {!verify && (
                                                        <div className="col-12 form-group">
                                                            <label>
                                                                Email address
                                                            </label>
                                                            <input
                                                                type="email"
                                                                className="form-control"
                                                                name="email"
                                                                value={form.email}
                                                                onChange={handleChange}
                                                                required
                                                            />
                                                        </div>
                                                    )}

                                                    <div className="col-12 form-group">
                                                        <label>
                                                            Street address
                                                        </label>
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            name="address"
                                                            value={form.address}
                                                            onChange={handleChange}
                                                            required
                                                        />
                                                    </div>

                                                    <div className="col-md-5 form-group">
                                                        <label>City</label>
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            name="city"
                                                            value={form.city}
                                                            onChange={handleChange}
                                                            required
                                                        />
                                                    </div>

                                                    <div className="col-md-4 form-group">
                                                        <label>Country</label>
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            name="country"
                                                            value={form.country}
                                                            onChange={handleChange}
                                                            required
                                                        />
                                                    </div>

                                                    <div className="col-md-3 form-group">
                                                        <label>ZIP code</label>
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            name="zip"
                                                            value={form.zip}
                                                            onChange={handleChange}
                                                            required
                                                        />
                                                    </div>

                                                    <div className="col-md-6 form-group">
                                                        <label>Phone number</label>
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            name="phone"
                                                            value={form.phone}
                                                            onChange={handleChange}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {verify && count === 1 && (
                                            <div className="checkout-form-section">
                                                <h5 className="checkout-section-title">
                                                    Alternative delivery address
                                                </h5>

                                                <div className="row">
                                                    <div className="col-md-6 form-group">
                                                        <label>First name</label>
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            name="name2"
                                                            value={form2.name2}
                                                            onChange={handleDeliveryAdress}
                                                        />
                                                    </div>

                                                    <div className="col-md-6 form-group">
                                                        <label>Last name</label>
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            name="lastname2"
                                                            value={form2.lastname2}
                                                            onChange={handleDeliveryAdress}
                                                        />
                                                    </div>

                                                    <div className="col-12 form-group">
                                                        <label>
                                                            Street address
                                                        </label>
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            name="street2"
                                                            value={form2.street2}
                                                            onChange={handleDeliveryAdress}
                                                        />
                                                    </div>

                                                    <div className="col-md-6 form-group">
                                                        <label>City</label>
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            name="city2"
                                                            value={form2.city2}
                                                            onChange={handleDeliveryAdress}
                                                        />
                                                    </div>

                                                    <div className="col-md-6 form-group">
                                                        <label>
                                                            State / Province
                                                        </label>
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            name="state2"
                                                            value={form2.state2}
                                                            onChange={handleDeliveryAdress}
                                                        />
                                                    </div>

                                                    <div className="col-md-6 form-group">
                                                        <label>Country</label>
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            name="country2"
                                                            value={form2.country2}
                                                            onChange={handleDeliveryAdress}
                                                        />
                                                    </div>

                                                    <div className="col-md-6 form-group">
                                                        <label>ZIP code</label>
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            name="zip2"
                                                            value={form2.zip2}
                                                            onChange={handleDeliveryAdress}
                                                        />
                                                    </div>

                                                    <div className="col-md-6 form-group">
                                                        <label>Phone number</label>
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            name="phone2"
                                                            value={form2.phone2}
                                                            onChange={handleDeliveryAdress}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        <div className="checkout-divider"></div>

                                        <div className="checkout-section-heading">
                                            <span className="checkout-step-number">
                                                2
                                            </span>
                                            <div>
                                                <h4>Payment method</h4>
                                                <p>Choose how you want to pay.</p>
                                            </div>
                                        </div>

                                        <div className="checkout-payment-options">
                                            <label
                                                className={`checkout-payment-option ${
                                                    form.paymentMethod === "card"
                                                        ? "selected"
                                                        : ""
                                                }`}
                                            >
                                                <input
                                                    type="radio"
                                                    name="paymentMethod"
                                                    value="card"
                                                    checked={
                                                        form.paymentMethod === "card"
                                                    }
                                                    onChange={handleChange}
                                                />
                                                <span className="checkout-payment-icon">
                                                    <i className="fa fa-credit-card"></i>
                                                </span>
                                                <span className="checkout-payment-text">
                                                    <strong>
                                                        Credit / Debit Card
                                                    </strong>
                                                    <small>
                                                        Pay securely with your card
                                                    </small>
                                                </span>
                                                <i className="fa fa-check-circle checkout-payment-check"></i>
                                            </label>

                                            <label
                                                className={`checkout-payment-option ${
                                                    form.paymentMethod === "paypal"
                                                        ? "selected"
                                                        : ""
                                                }`}
                                            >
                                                <input
                                                    type="radio"
                                                    name="paymentMethod"
                                                    value="paypal"
                                                    checked={
                                                        form.paymentMethod === "paypal"
                                                    }
                                                    onChange={handleChange}
                                                />
                                                <span className="checkout-payment-icon">
                                                    <i className="fa fa-paypal"></i>
                                                </span>
                                                <span className="checkout-payment-text">
                                                    <strong>PayPal</strong>
                                                    <small>
                                                        Pay using your PayPal account
                                                    </small>
                                                </span>
                                                <i className="fa fa-check-circle checkout-payment-check"></i>
                                            </label>
                                        </div>

                                        {form.paymentMethod === "card" && (
                                            <div className="checkout-card-box">
                                                <label className="checkout-card-label">
                                                    <i className="fa fa-lock mr-2"></i>
                                                    Card information
                                                </label>
                                                <div className="checkout-card-element">
                                                    <CardElement
                                                        options={{
                                                            hidePostalCode: true,
                                                            style: {
                                                                base: {
                                                                    fontSize: "15px",
                                                                    color: "#1e293b",
                                                                    fontFamily: "inherit",
                                                                    "::placeholder": {
                                                                        color: "#94a3b8",
                                                                    },
                                                                },
                                                                invalid: {
                                                                    color: "#ef4444",
                                                                },
                                                            },
                                                        }}
                                                    />
                                                </div>
                                                <small className="checkout-card-note">
                                                    Your card information is encrypted and never stored on our servers.
                                                </small>
                                            </div>
                                        )}

                                        {processing && (
                                            <div
                                                className="checkout-processing"
                                                role="status"
                                                aria-live="polite"
                                            >
                                                <div className="checkout-processing-spinner"></div>
                                                <div className="checkout-processing-text">
                                                    <strong>
                                                        Please wait, your order is being processed
                                                    </strong>
                                                    <p>{processingMessage}</p>
                                                    <small>
                                                        Do not refresh or close this page.
                                                    </small>
                                                </div>
                                            </div>
                                        )}

                                        <button
                                            className="btn checkout-pay-button"
                                            type="submit"
                                            disabled={!products.length || processing}
                                        >
                                            {processing ? (
                                                <>
                                                    <span className="checkout-button-spinner"></span>
                                                    Processing...
                                                </>
                                            ) : (
                                                <>
                                                    <i className="fa fa-lock mr-2"></i>
                                                    Pay ${grandTotal.toFixed(2)}
                                                </>
                                            )}
                                        </button>

                                        <p className="checkout-secure-note">
                                            <i className="fa fa-shield mr-1"></i>
                                            Guaranteed 100% Secure Checkout powered by Stripe
                                        </p>
                                    </form>
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-4">
                            <div className="card checkout-summary-panel">
                                <div className="card-body checkout-summary-body">
                                    <div className="checkout-summary-heading">
                                        <div>
                                            <h4>Order summary</h4>
                                            <p>Review your items</p>
                                        </div>
                                        <span className="checkout-bag-icon">
                                            <i className="fa fa-shopping-bag"></i>
                                        </span>
                                    </div>

                                    {products.length === 0 ? (
                                        <div className="checkout-empty-cart">
                                            <i className="fa fa-shopping-cart"></i>
                                            <p>Your cart is empty.</p>
                                        </div>
                                    ) : (
                                        <div className="checkout-summary-products">
                                            {products.map((item, index) => (
                                                <div
                                                    key={item.product_id || index}
                                                    className="checkout-summary-product"
                                                >
                                                    <div className="checkout-product-number">
                                                        {item.qt}
                                                    </div>
                                                    <div className="checkout-summary-product-info">
                                                        <strong>
                                                            {item.product_name}
                                                        </strong>
                                                        <small>
                                                            $
                                                            {Number(
                                                                item.product_price || 0
                                                            ).toFixed(2)}{" "}
                                                            each
                                                        </small>
                                                    </div>
                                                    <strong className="checkout-product-price">
                                                        $
                                                        {(
                                                            Number(
                                                                item.product_price || 0
                                                            ) * Number(item.qt || 0)
                                                        ).toFixed(2)}
                                                    </strong>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    <div className="checkout-summary-stats">
                                        <div>
                                            <span>Products</span>
                                            <strong>{products.length}</strong>
                                        </div>
                                        <div>
                                            <span>Total items</span>
                                            <strong>{totalItems}</strong>
                                        </div>
                                    </div>

                                    <div className="checkout-price-lines">
                                        <div>
                                            <span>Subtotal</span>
                                            <span>${total.toFixed(2)}</span>
                                        </div>
                                        <div>
                                            <span>Shipping</span>
                                            <span>
                                                {shipping === 0
                                                    ? "Free"
                                                    : `$${shipping.toFixed(2)}`}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="checkout-total-line">
                                        <span>Total</span>
                                        <strong>${grandTotal.toFixed(2)}</strong>
                                    </div>

                                    <div className="checkout-summary-footer">
                                        <i className="fa fa-truck"></i>
                                        <span>
                                            Free returns within 30 days & insured delivery.
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};