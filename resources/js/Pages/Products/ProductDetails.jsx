import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../../ServiceContext/ProviderServiceContext";
import { useCart } from "../../ServiceContext/ProviderCartContext";
import { userProduct } from "./DataProductListJson";
import { Layout } from "../Layout";
import "./ProductDetails.css";

const FALLBACK_IMAGE = "/images/no-image.png";

const handleImageError = (event) => {
    const image = event.currentTarget;

    if (image.dataset.fallbackApplied === "true") {
        return;
    }

    image.dataset.fallbackApplied = "true";
    image.src = FALLBACK_IMAGE;
};

export const ProductDetails = () => {
    const { id } = useParams();
    const { BASE_URL, OneDetails } = useAuth();
    const { AddToCart } = useCart();

    const {
        products = [],
        categories = [],
        loading = false,
    } = userProduct();

    const [productDetails, setProducts] = useState(null);
    const [changeimage, setImage] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [productLoading, setProductLoading] = useState(true);
    const [productError, setProductError] = useState("");

    useEffect(() => {
        let active = true;

        const getProductIndividual = async () => {
            setImage(null);
            setQuantity(1);
            setProducts(null);
            setProductError("");
            setProductLoading(true);

            if (!id) {
                setProductLoading(false);
                return;
            }

            try {
                const resp = await OneDetails("product", Number(id));

                if (active) {
                    setProducts(resp?.data?.prod ?? null);
                }
            } catch (error) {
                if (active) {
                    console.error("Chargement du produit :", error);
                    setProductError(
                        "Impossible de charger le produit. Réessaie plus tard."
                    );
                }
            } finally {
                if (active) {
                    setProductLoading(false);
                }
            }
        };

        getProductIndividual();

        return () => {
            active = false;
        };
    }, [id, OneDetails]);

    const images = productDetails?.images ?? [];

    const selectedImage =
        images.find((image) => image.name === changeimage) ??
        images[0] ??
        null;

    const imageUrl = (imageName) => {
        if (!imageName) {
            return FALLBACK_IMAGE;
        }

        const baseUrl = (BASE_URL ?? "").replace(/\/+$/, "");

        return `${baseUrl}/uploads/products/${imageName}`;
    };

    const sameCategoryProducts = productDetails
        ? products.filter(
              (product) =>
                  Number(product.category_id) ===
                      Number(productDetails.category_id) &&
                  Number(product.id) !== Number(productDetails.id)
          )
        : [];

    const getCategoryName = (categoryId) => {
        const category = categories.find(
            (item) => Number(item.id) === Number(categoryId)
        );

        return category?.name ?? "";
    };

    const categoryName = getCategoryName(productDetails?.category_id);

    const handleAddToCart = (event, product = productDetails) => {
        event.preventDefault();

        if (!product || typeof AddToCart !== "function") {
            return;
        }

        // Logique conservée pour le produit principal et les produits similaires.
        AddToCart(product, quantity);
    };

    const decreaseQuantity = () => {
        setQuantity((previous) => Math.max(1, previous - 1));
    };

    const increaseQuantity = () => {
        setQuantity((previous) => previous + 1);
    };

    const handleQuantityChange = (event) => {
        const value = Number(event.target.value);

        setQuantity(
            Number.isFinite(value) && value >= 1
                ? Math.floor(value)
                : 1
        );
    };

    if (loading || productLoading) {
        return (
            <Layout>
                <div className="product-details-page">
                    <div
                        className="container product-page-state"
                        role="status"
                    >
                        <p>Chargement du produit...</p>
                    </div>
                </div>
            </Layout>
        );
    }

    if (productError || !productDetails) {
        return (
            <Layout>
                <div className="product-details-page">
                    <div className="container product-page-state">
                        <h3>
                            {productError
                                ? "Chargement impossible"
                                : "Produit introuvable"}
                        </h3>

                        <p>
                            {productError ||
                                "Ce produit n'existe pas ou n'est plus disponible."}
                        </p>

                        <Link to="/" className="btn btn-primary">
                            Retour à l'accueil
                        </Link>
                    </div>
                </div>
            </Layout>
        );
    }

  return (
        <Layout>
            <main className="pd-modern">
                {/* Navigation */}
                <div className="pd-shell">
                    <nav
                        className="pd-breadcrumb"
                        aria-label="Fil d’Ariane"
                    >
                        <Link to="/">Accueil</Link>
                        <span aria-hidden="true">/</span>
                        <span aria-current="page">
                            {productDetails.name}
                        </span>
                    </nav>

                    {/* Fiche principale */}
                    <section
                        className="pd-hero"
                        aria-labelledby="pd-product-title"
                    >
                        {/* Galerie */}
                        <div className="pd-gallery">
                            <div className="pd-gallery-stage">
                                <span className="pd-gallery-label">
                                    Aperçu du produit
                                </span>

                                <img
                                    key={
                                        selectedImage?.name ??
                                        "main-fallback"
                                    }
                                    src={imageUrl(selectedImage?.name)}
                                    alt={productDetails.name}
                                    className="pd-main-image"
                                    onError={handleImageError}
                                />

                                {images.length > 0 && (
                                    <span className="pd-image-count">
                                        {images.length} photo
                                        {images.length > 1 ? "s" : ""}
                                    </span>
                                )}
                            </div>

                            {images.length > 0 && (
                                <div
                                    className="pd-thumbnails"
                                    role="group"
                                    aria-label="Choisir une image du produit"
                                >
                                    {images.map((item, index) => {
                                        const isSelected =
                                            selectedImage?.name === item.name;

                                        return (
                                            <button
                                                key={`${item.id ?? index}-${item.name}`}
                                                type="button"
                                                className={`pd-thumbnail ${
                                                    isSelected
                                                        ? "is-selected"
                                                        : ""
                                                }`}
                                                onClick={() =>
                                                    setImage(item.name)
                                                }
                                                aria-label={`Afficher l’image ${
                                                    index + 1
                                                }`}
                                                aria-pressed={isSelected}
                                            >
                                                <img
                                                    src={imageUrl(item.name)}
                                                    alt=""
                                                    loading="lazy"
                                                    draggable={false}
                                                    onError={handleImageError}
                                                />
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* Panneau d’achat */}
                        <div className="pd-purchase-card">
                            <div className="pd-product-heading">
                                <span className="pd-category">
                                    {categoryName || "Notre sélection"}
                                </span>

                                <h1 id="pd-product-title">
                                    {productDetails.name}
                                </h1>

                                <p className="pd-reference">
                                    Référence : #{productDetails.id}
                                </p>
                            </div>

                            <div className="pd-price-section">
                                <span className="pd-field-label">
                                    Prix du produit
                                </span>

                                <p className="pd-price">
                                    <span className="pd-currency">$</span>
                                    {productDetails.price}
                                </p>
                            </div>

                            <form
                                className="pd-purchase-form"
                                onSubmit={(event) =>
                                    handleAddToCart(event)
                                }
                            >
                                <div className="pd-quantity-row">
                                    <label htmlFor="product-quantity">
                                        Quantité
                                    </label>

                                    <div className="pd-quantity-control">
                                        <button
                                            type="button"
                                            onClick={decreaseQuantity}
                                            aria-label="Diminuer la quantité"
                                        >
                                            −
                                        </button>

                                        <input
                                            id="product-quantity"
                                            type="number"
                                            min="1"
                                            step="1"
                                            value={quantity}
                                            onChange={handleQuantityChange}
                                        />

                                        <button
                                            type="button"
                                            onClick={increaseQuantity}
                                            aria-label="Augmenter la quantité"
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="pd-add-button"
                                >
                                    <span>Ajouter au panier</span>
                                    <span aria-hidden="true">↗</span>
                                </button>
                            </form>

                            <a
                                href="#pd-description"
                                className="pd-description-link"
                            >
                                Découvrir les détails du produit
                                <span aria-hidden="true">↓</span>
                            </a>

                            <div className="pd-social-section">
                                <span className="pd-field-label">
                                    Retrouvez-nous
                                </span>

                                <div className="pd-social-links">
                                    <a
                                        href="https://www.facebook.com/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label="Facebook — nouvelle fenêtre"
                                    >
                                        <i
                                            className="fa fa-facebook"
                                            aria-hidden="true"
                                        />
                                    </a>

                                    <a
                                        href="https://twitter.com/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label="Twitter — nouvelle fenêtre"
                                    >
                                        <i
                                            className="fa fa-twitter"
                                            aria-hidden="true"
                                        />
                                    </a>

                                    <a
                                        href="https://www.google.com/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label="Google — nouvelle fenêtre"
                                    >
                                        <i
                                            className="fa fa-google"
                                            aria-hidden="true"
                                        />
                                    </a>

                                    <a
                                        href="https://www.instagram.com/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label="Instagram — nouvelle fenêtre"
                                    >
                                        <i
                                            className="fa fa-instagram"
                                            aria-hidden="true"
                                        />
                                    </a>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Description et informations */}
                    <section
                        id="pd-description"
                        className="pd-details-section"
                        aria-labelledby="pd-description-title"
                    >
                        <div className="pd-description-card">
                            <span className="pd-eyebrow">
                                À découvrir
                            </span>

                            <h2 id="pd-description-title">
                                À propos de ce produit
                            </h2>

                            <p>
                                {productDetails.description ||
                                    "Aucune description disponible pour ce produit."}
                            </p>
                        </div>

                        <div className="pd-information-list">
                            <details
                                className="pd-accordion"
                                open
                            >
                                <summary>
                                    Informations du produit
                                </summary>

                                <dl className="pd-specifications">
                                    <div>
                                        <dt>Référence</dt>
                                        <dd>#{productDetails.id}</dd>
                                    </div>

                                    <div>
                                        <dt>Nom</dt>
                                        <dd>{productDetails.name}</dd>
                                    </div>

                                    <div>
                                        <dt>Catégorie</dt>
                                        <dd>
                                            {categoryName ||
                                                "Non spécifiée"}
                                        </dd>
                                    </div>

                                    <div>
                                        <dt>Prix</dt>
                                        <dd>$ {productDetails.price}</dd>
                                    </div>
                                </dl>
                            </details>

                            <details className="pd-accordion">
                                <summary>Avis clients</summary>

                                <div className="pd-accordion-content">
                                    <p>
                                        Aucun avis disponible pour le moment.
                                    </p>
                                </div>
                            </details>
                        </div>
                    </section>

                    {/* Produits similaires */}
                    {sameCategoryProducts.length > 0 && (
                        <section
                            className="pd-related-section"
                            aria-labelledby="pd-related-title"
                        >
                            <div className="pd-section-heading">
                                <div>
                                    <span className="pd-eyebrow">
                                        Continuez votre découverte
                                    </span>

                                    <h2 id="pd-related-title">
                                        Dans la même catégorie
                                    </h2>
                                </div>

                                <span className="pd-results-count">
                                    {sameCategoryProducts.length} produit
                                    {sameCategoryProducts.length > 1
                                        ? "s"
                                        : ""}
                                </span>
                            </div>

                            <div className="pd-related-grid">
                                {sameCategoryProducts.map((product) => {
                                    const productImage =
                                        product.images?.[0]?.name;

                                    const productPath =
                                        `/product/details/${product.id}`;

                                    return (
                                        <article
                                            className="pd-product-card"
                                            key={product.id}
                                        >
                                            <Link
                                                to={productPath}
                                                className="pd-card-image"
                                            >
                                                <img
                                                    src={imageUrl(
                                                        productImage
                                                    )}
                                                    alt={product.name}
                                                    loading="lazy"
                                                    onError={
                                                        handleImageError
                                                    }
                                                />
                                            </Link>

                                            <div className="pd-card-content">
                                                <span className="pd-card-category">
                                                    {categoryName}
                                                </span>

                                                <h3>
                                                    <Link to={productPath}>
                                                        {product.name}
                                                    </Link>
                                                </h3>

                                                <div className="pd-card-footer">
                                                    <span className="pd-card-price">
                                                        $ {product.price}
                                                    </span>

                                                    <button
                                                        type="button"
                                                        className="pd-card-add"
                                                        onClick={(event) =>
                                                            handleAddToCart(
                                                                event,
                                                                product
                                                            )
                                                        }
                                                        aria-label={`Ajouter ${product.name} au panier`}
                                                    >
                                                        <span aria-hidden="true">
                                                            +
                                                        </span>
                                                    </button>
                                                </div>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        </section>
                    )}
                </div>
            </main>
        </Layout>
    );
};