import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../ServiceContext/ProviderCartContext";
import { useAuth } from "../ServiceContext/ProviderServiceContext";

export const NavBar = () => {
    const [cartOpen, setCartOpen] = useState(false);
    const [accountOpen, setAccountOpen] = useState(false);

    const [catId, setCatId] = useState("0");
    const [Categories, setCategory] = useState([]);

    const cartRef = useRef(null);
    const accountRef = useRef(null);

    const { cart, removeCart } = useCart();
    const { BASE_URL, FetchAll, user } = useAuth();

    const cartProducts = cart?.product ?? [];

    useEffect(() => {
        getAllCategory();
    }, []);

    const getAllCategory = async () => {
        try {
            const resp = await FetchAll("category");
            setCategory(resp.data.categoriesdata || []);
        } catch (error) {
            console.error("Erreur lors du chargement des catégories :", error);
        }
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (cartRef.current && !cartRef.current.contains(event.target)) {
                setCartOpen(false);
            }

            if (
                accountRef.current &&
                !accountRef.current.contains(event.target)
            ) {
                setAccountOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const total = useMemo(() => {
        return cartProducts.reduce((sum, item) => {
            const price = Number(item.product_price) || 0;
            const quantity = Number(item.qt) || 0;

            return sum + price * quantity;
        }, 0);
    }, [cartProducts]);

    const onChangeC = (event) => {
        setCatId(event.target.value);
    };

    const closeAccountMenu = () => {
        setAccountOpen(false);
    };

    const closeCartMenu = () => {
        setCartOpen(false);
    };

    return (
        <header>
            <div className="header-top">
                <div className="container">
                    <div className="row">
                        <div className="col-lg-3 col-md-4">
                            <div className="header-top-left">
                                <ul className="phone-wrap">
                                    <li>
                                        <span>Telephone Enquiry:</span>
                                        <a href="tel:+123123321345">
                                            (+123) 123 321 345
                                        </a>
                                    </li>
                                </ul>
                            </div>
                        </div>

                        <div className="col-lg-9 col-md-8">
                            <div className="header-top-right">
                                <ul className="ht-menu">
                                    <li
                                        ref={accountRef}
                                        className={`account-dropdown ${
                                            accountOpen ? "active" : ""
                                        }`}
                                        style={{ position: "relative" }}
                                    >
                                        <button
                                            type="button"
                                            className="ht-setting-trigger"
                                            onClick={() =>
                                                setAccountOpen((prev) => !prev)
                                            }
                                            aria-expanded={accountOpen}
                                            style={{
                                                border: "none",
                                                background: "transparent",
                                                cursor: "pointer",
                                            }}
                                        >
                                            <span>
                                                {user
                                                    ? "My Account"
                                                    : "Account"}{" "}
                                                <i className="fa fa-angle-down ml-2" />
                                            </span>
                                        </button>

                                        <div
                                            className="setting ht-setting"
                                            style={{
                                                display: accountOpen
                                                    ? "block"
                                                    : "none",
                                                position: "absolute",
                                                right: 0,
                                                top: "100%",
                                                zIndex: 99999,
                                                minWidth: "180px",
                                            }}
                                        >
                                            <ul className="ht-setting-list">
                                                {user ? (
                                                    <>
                                                        <li>
                                                            <Link
                                                                to="/orders"
                                                                onClick={
                                                                    closeAccountMenu
                                                                }
                                                            >
                                                                My Account
                                                            </Link>
                                                        </li>

                                                        <li>
                                                            <Link
                                                                to="/orders"
                                                                onClick={
                                                                    closeAccountMenu
                                                                }
                                                            >
                                                                My Orders
                                                            </Link>
                                                        </li>
                                                    </>
                                                ) : (
                                                    <>
                                                        <li>
                                                            <Link
                                                                to="/login"
                                                                onClick={
                                                                    closeAccountMenu
                                                                }
                                                            >
                                                                Sign In
                                                            </Link>
                                                        </li>

                                                        <li>
                                                            <Link
                                                                to="/register"
                                                                onClick={
                                                                    closeAccountMenu
                                                                }
                                                            >
                                                                Create Account
                                                            </Link>
                                                        </li>
                                                    </>
                                                )}

                                                <li>
                                                    <Link
                                                        to="/cart"
                                                        onClick={
                                                            closeAccountMenu
                                                        }
                                                    >
                                                        Shopping Cart
                                                    </Link>
                                                </li>

                                                <li>
                                                    <Link
                                                        to="/checkout"
                                                        onClick={
                                                            closeAccountMenu
                                                        }
                                                    >
                                                        Checkout
                                                    </Link>
                                                </li>
                                            </ul>
                                        </div>
                                    </li>

                                    <li>
                                        <span className="currency-selector-wrapper">
                                            Currency :
                                        </span>

                                        <div className="ht-currency-trigger">
                                            <span>USD $</span>
                                        </div>

                                        <div className="currency ht-currency">
                                            <ul className="ht-setting-list">
                                                <li>
                                                    <a href="#eur">EUR €</a>
                                                </li>

                                                <li className="active">
                                                    <a href="#usd">USD $</a>
                                                </li>
                                            </ul>
                                        </div>
                                    </li>

                                    <li>
                                        <span className="language-selector-wrapper">
                                            Language :
                                        </span>

                                        <div className="ht-language-trigger">
                                            <span>English</span>
                                        </div>

                                        <div className="language ht-language">
                                            <ul className="ht-setting-list">
                                                <li className="active">
                                                    <a href="#english">
                                                        English
                                                    </a>
                                                </li>

                                                <li>
                                                    <a href="#francais">
                                                        Français
                                                    </a>
                                                </li>
                                            </ul>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="header-middle pl-sm-0 pr-sm-0 pl-xs-0 pr-xs-0">
                <div className="container">
                    <div className="row">
                        <div className="col-lg-3">
                            <div className="logo pb-sm-30 pb-xs-30">
                                <Link to="/">
                                    <img
                                        src="/template/images/menu/logo/1.jpg"
                                        alt="Logo"
                                    />
                                </Link>
                            </div>
                        </div>

                        <div className="col-lg-9 pl-0 ml-sm-15 ml-xs-15">
                            <form
                                action="#"
                                className="hm-searchbox"
                                onSubmit={(event) => event.preventDefault()}
                            >
                                <select
                                    className="nice-select select-search-category"
                                    value={catId}
                                    onChange={onChangeC}
                                >
                                    <option value="0">All</option>

                                    {Categories?.map((item) => (
                                        <option key={item.id} value={item.id}>
                                            {item.name}
                                        </option>
                                    ))}
                                </select>

                                <input
                                    type="text"
                                    placeholder="Enter your search key ..."
                                />

                                <button className="li-btn" type="submit">
                                    <i className="fa fa-search" />
                                </button>
                            </form>

                            <div className="header-middle-right">
                                <ul className="hm-menu">
                                    <li className="hm-wishlist">
                                        <Link to="/wishlist">
                                            <span className="cart-item-count wishlist-item-count">
                                                0
                                            </span>

                                            <i className="fa fa-heart-o" />
                                        </Link>
                                    </li>

                                    <li className="hm-minicart" ref={cartRef}>
                                        <button
                                            type="button"
                                            className="hm-minicart-trigger"
                                            onClick={() =>
                                                setCartOpen((prev) => !prev)
                                            }
                                            aria-expanded={cartOpen}
                                            aria-label="Ouvrir ou fermer le panier"
                                        >
                                            <span className="item-icon" />

                                            <span className="item-text">
                                                ${total.toFixed(2)}
                                                <span className="cart-item-count">
                                                    {cartProducts.length}
                                                </span>
                                            </span>
                                        </button>

                                        <div
                                            className="minicart"
                                            style={{
                                                display: cartOpen
                                                    ? "block"
                                                    : "none",
                                                position: "absolute",
                                                zIndex: 9999,
                                            }}
                                        >
                                            <ul className="minicart-product-list">
                                                {cartProducts.length > 0 ? (
                                                    cartProducts.map((item) => (
                                                        <li
                                                            key={
                                                                item.product_id
                                                            }
                                                        >
                                                            <Link
                                                                to="/product"
                                                                className="minicart-product-image"
                                                                onClick={
                                                                    closeCartMenu
                                                                }
                                                            >
                                                                <img
                                                                    src={`${BASE_URL}/uploads/products/${item.product_image}`}
                                                                    alt={
                                                                        item.product_name
                                                                    }
                                                                />
                                                            </Link>

                                                            <div className="minicart-product-details">
                                                                <h6>
                                                                    <Link
                                                                        to="/product"
                                                                        onClick={
                                                                            closeCartMenu
                                                                        }
                                                                    >
                                                                        {
                                                                            item.product_name
                                                                        }
                                                                    </Link>
                                                                </h6>

                                                                <span>
                                                                    $
                                                                    {
                                                                        item.product_price
                                                                    }{" "}
                                                                    x {item.qt}
                                                                </span>
                                                            </div>

                                                            <button
                                                                type="button"
                                                                className="close"
                                                                aria-label="Supprimer le produit"
                                                                onClick={() => {
                                                                    removeCart(
                                                                        item.product_id,
                                                                    );
                                                                }}
                                                            >
                                                                <i className="fa fa-close" />
                                                            </button>
                                                        </li>
                                                    ))
                                                ) : (
                                                    <li>
                                                        <p>
                                                            Votre panier est
                                                            vide.
                                                        </p>
                                                    </li>
                                                )}
                                            </ul>

                                            <p className="minicart-total">
                                                SUBTOTAL:{" "}
                                                <span>${total.toFixed(2)}</span>
                                            </p>

                                            <div className="minicart-button">
                                                <Link
                                                    to="/cart"
                                                    className="li-button li-button-dark li-button-fullwidth li-button-sm"
                                                    onClick={closeCartMenu}
                                                >
                                                    <span>View Full Cart</span>
                                                </Link>

                                                <Link
                                                    to="/checkout"
                                                    className="li-button li-button-fullwidth li-button-sm"
                                                    onClick={closeCartMenu}
                                                >
                                                    <span>Checkout</span>
                                                </Link>
                                            </div>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="header-bottom header-sticky d-none d-lg-block">
                <div className="container">
                    <div className="row">
                        <div className="col-lg-12">
                            <div className="hb-menu hb-menu-2 d-xl-block">
                                <nav>
                                    <ul>
                                        <li>
                                            <Link to="/">Home</Link>
                                        </li>

                                        <li>
                                            <Link to="/products">Shop</Link>
                                        </li>

                                        <li>
                                            <Link to="/about">About Us</Link>
                                        </li>

                                        <li>
                                            <Link to="/contact">Contact</Link>
                                        </li>
                                    </ul>
                                </nav>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mobile-menu-area d-lg-none d-xl-none col-12">
                <div className="container">
                    <div className="row">
                        <div className="mobile-menu" />
                    </div>
                </div>
            </div>
        </header>
    );
};
