import { Link } from "react-router-dom";
import { useCart } from "../ServiceContext/ProviderCartContext";
import "./cart.css";
import { Layout } from "./Layout";

export const CartPage = () => {
    const { cart, removeCart, incrementCart, decrementCart } = useCart();
    const products = cart?.product || [];

    const total = products.reduce(
        (sum, item) => sum + Number(item.product_price || 0) * Number(item.qt || 0),
        0
    );

    const totalItems = products.reduce(
        (sum, item) => sum + Number(item.qt || 0),
        0
    );

    const shippingThreshold = 100;
    const progressToFreeShipping = Math.min((total / shippingThreshold) * 100, 100);

    return (
        <Layout>
            <div className="cart-wrapper">
                <div className="container py-4 cart-page">
                    <div className="cart-topbar d-flex justify-content-between align-items-center mb-4">
                        <div>
                            <span className="cart-eyebrow">
                                <i className="fa fa-shopping-bag mr-1"></i> CHECKOUT READY
                            </span>
                            <h2 className="cart-main-title mb-1">My Shopping Cart</h2>
                            <p className="cart-subtitle mb-0">
                                {products.length} product(s) · {totalItems} item(s)
                            </p>
                        </div>

                        <span className="cart-badge-count">
                            <i className="fa fa-shopping-cart mr-2"></i>
                            {totalItems} {totalItems === 1 ? "item" : "items"}
                        </span>
                    </div>

                    {products.length === 0 ? (
                        <div className="empty-cart-card text-center">
                            <div className="empty-cart-icon">
                                <i className="fa fa-shopping-basket"></i>
                            </div>
                            <h4 className="font-weight-bold mt-4">Your cart is empty</h4>
                            <p className="text-muted mb-4">
                                You haven't added any products to your cart yet.
                            </p>
                            <Link to="/" className="btn cart-primary-btn">
                                <i className="fa fa-arrow-left mr-2"></i>
                                Continue shopping
                            </Link>
                        </div>
                    ) : (
                        <div className="row cart-layout-row">
                            <div className="col-lg-8 mb-4">
                                {/* Barre d'avantage livraison */}
                                <div className="cart-shipping-banner mb-3">
                                    <div className="d-flex justify-content-between align-items-center mb-1">
                                        <span className="cart-shipping-text">
                                            {total >= shippingThreshold ? (
                                                <strong className="text-success">
                                                    <i className="fa fa-check-circle mr-1"></i> You unlocked Free Express Shipping!
                                                </strong>
                                            ) : (
                                                <span>
                                                    Add <strong>${(shippingThreshold - total).toFixed(2)}</strong> more to get <strong>Free Shipping</strong>
                                                </span>
                                            )}
                                        </span>
                                        <small className="font-weight-bold text-muted">
                                            {Math.round(progressToFreeShipping)}%
                                        </small>
                                    </div>
                                    <div className="cart-progress-bar">
                                        <div
                                            className="cart-progress-fill"
                                            style={{ width: `${progressToFreeShipping}%` }}
                                        ></div>
                                    </div>
                                </div>

                                <div className="cart-section-heading mb-3">
                                    <h5 className="font-weight-bold mb-1">Cart Items</h5>
                                    <small className="text-muted">
                                        Review and adjust quantities before checkout
                                    </small>
                                </div>

                                <div className="cart-products-list">
                                    {products.map((item) => (
                                        <div
                                            key={item.product_id}
                                            className="cart-product-card mb-3"
                                        >
                                            <div className="row align-items-center">
                                                <div className="col-4 col-sm-3 col-md-3">
                                                    <div className="cart-product-image">
                                                        <img
                                                            src={
                                                                item.product_image
                                                                    ? `uploads/products/${item.product_image}`
                                                                    : "https://via.placeholder.com/200"
                                                            }
                                                            alt={item.product_name}
                                                        />
                                                    </div>
                                                </div>

                                                <div className="col-8 col-sm-9 col-md-9">
                                                    <div className="d-flex justify-content-between align-items-start">
                                                        <div className="pr-2">
                                                            <h6 className="cart-product-title mb-1">
                                                                {item.product_name}
                                                            </h6>

                                                            <div className="cart-unit-price mb-2">
                                                                ${Number(item.product_price || 0).toFixed(2)}
                                                            </div>
                                                        </div>

                                                        <button
                                                            type="button"
                                                            className="cart-remove-btn"
                                                            onClick={() => removeCart(item.product_id)}
                                                            title="Remove item"
                                                            aria-label="Remove item"
                                                        >
                                                            <i className="fa fa-trash-alt"></i>
                                                        </button>
                                                    </div>

                                                    <div className="cart-product-actions d-flex justify-content-between align-items-center mt-2 flex-wrap gap-2">
                                                        {/* Contrôleur de Quantité */}
                                                        <div className="cart-qty-controller">
                                                            <button
                                                                type="button"
                                                                className="cart-qty-btn"
                                                                onClick={() => decrementCart(item.product_id)}
                                                                disabled={item.qt <= 1}
                                                            >
                                                                <i className="fa fa-minus"></i>
                                                            </button>
                                                            <span className="cart-qty-display">
                                                                {item.qt}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                className="cart-qty-btn"
                                                                onClick={() => incrementCart(item.product_id)}
                                                            >
                                                                <i className="fa fa-plus"></i>
                                                            </button>
                                                        </div>

                                                        {/* Total ligne produit */}
                                                        <div className="cart-item-total">
                                                            <span className="cart-total-label">Subtotal: </span>
                                                            <strong>
                                                                $
                                                                {(
                                                                    Number(item.product_price || 0) *
                                                                    Number(item.qt || 0)
                                                                ).toFixed(2)}
                                                            </strong>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="cart-actions-row mt-4">
                                    <Link to="/" className="btn btn-outline-secondary cart-continue-link">
                                        <i className="fa fa-arrow-left mr-2"></i>
                                        Continue Shopping
                                    </Link>
                                </div>
                            </div>

                            {/* Colonne droite : Résumé de commande */}
                            <div className="col-lg-4">
                                <div className="card cart-summary-card">
                                    <div className="card-body cart-summary-body">
                                        <h5 className="cart-summary-title mb-3">Order Summary</h5>

                                        <div className="cart-summary-line">
                                            <span>Subtotal ({totalItems} items)</span>
                                            <strong>${total.toFixed(2)}</strong>
                                        </div>

                                        <div className="cart-summary-line">
                                            <span>Estimated Shipping</span>
                                            <span>{total >= shippingThreshold ? "Free" : "$5.00"}</span>
                                        </div>

                                        <div className="cart-summary-divider my-3"></div>

                                        <div className="cart-summary-total mb-4">
                                            <span>Total</span>
                                            <strong>
                                                ${(total + (total >= shippingThreshold || total === 0 ? 0 : 5)).toFixed(2)}
                                            </strong>
                                        </div>

                                        <Link to="/checkout" className="btn cart-checkout-btn w-100">
                                            Proceed to Checkout
                                            <i className="fa fa-arrow-right ml-2"></i>
                                        </Link>

                                        <div className="cart-security-badge mt-3">
                                            <i className="fa fa-shield-alt mr-2"></i>
                                            <span>Guaranteed Safe & Secure Checkout</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};