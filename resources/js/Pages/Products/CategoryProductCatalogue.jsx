import { useState } from "react";
import { userProduct } from "./DataProductListJson";
import { Link } from "react-router-dom";
import { useCart } from "../../ServiceContext/ProviderCartContext";

export const CategoryProductCatalogue = () => {
    
    const { AddToCart } = useCart();
    const [categoryId, setCategoryId] = useState(null);
    const { loading, products, categories } = userProduct(categoryId);

    const [Limit, setLimite] = useState(5);

    const newProducts = products.slice(0, Limit);

    const showMore = Limit < products.length;
    const showLess = Limit > 5;

    return (
        <main className="catalogue-minimal">
            <div className="container py-5">

                {/* HEADER */}
                <header className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <p className="text-uppercase text-muted small mb-1">
                            Shop
                        </p>

                        <h1 className="fw-bold">
                            Catalogue
                        </h1>
                    </div>

                    <span className="text-muted">
                        {products?.length || 0} items
                    </span>
                </header>

                <div className="row g-4">

                    {/* SIDEBAR */}
                    <aside className="col-lg-3 col-xl-2">
                        <div className="minimal-sidebar p-3 rounded-4 shadow-sm">

                            <h6 className="fw-bold mb-3">
                                Categories
                            </h6>

                            {/* ALL PRODUCTS */}
                            <button
                                className={`minimal-cat-btn ${
                                    categoryId === null ? "active" : ""
                                }`}
                                onClick={() => {
                                    setCategoryId(null);
                                    setLimite(5);
                                }}
                            >
                                All products
                            </button>

                            {/* CATEGORIES */}
                            {categories?.map((c) => (
                                <button
                                    key={c.id}
                                    className={`minimal-cat-btn ${
                                        c.id === categoryId ? "active" : ""
                                    }`}
                                    onClick={() => {
                                        setCategoryId(c.id);
                                        setLimite(5);
                                    }}
                                >
                                    {c.name + " " + c.products.length}
                                </button>
                            ))}

                        </div>
                    </aside>

                    {/* PRODUCTS */}
                    <section className="col-lg-9 col-xl-10">

                        {/* LOADING */}
                        {loading && (
                            <div className="text-center py-5">
                                <div className="spinner-border text-dark"></div>
                            </div>
                        )}

                        {/* EMPTY */}
                        {!loading && products.length === 0 && (
                            <div className="text-center py-5 text-muted">
                                No products found.
                            </div>
                        )}

                        {/* GRID */}
                        {!loading && newProducts.length > 0 && (
                            <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-5 g-4">

                                {newProducts.map((p) => (
                                    <div
                                        className="col"
                                        key={p.id}
                                    >
                                      
                                            <article className="minimal-product-card shadow-sm rounded-4">
                                                <Link
                                            to={`/product/details/${p.id}`}
                                            className="minimal-product-link"
                                        >
                                                {/* IMAGE */}
                                                <div className="minimal-img-wrapper">
                                                    <img
                                                        src={`http://127.0.0.1:8000/uploads/products/${p.images?.at(0)?.name}`}
                                                        alt={p.name}
                                                        className="minimal-product-img"
                                                    />
                                                </div>

                                                {/* INFO */}
                                                <div className="p-2">

                                                    <h6 className="fw-semibold mb-1">
                                                        {p.name.substring(
                                                            0,
                                                            14
                                                        )}
                                                    </h6>

                                                    <p className="text-muted small mb-0">
                                                        ${p.price}
                                                    </p>

                                                </div>
                                          

                                        </Link>
                                                <button
                                            className="btn btn-primary rounded-pill px-5 mx-3"
                                            onClick={() =>
                                                AddToCart(p)
                                            }
                                        >
                                            🛒 Add
                                        </button>
                                            </article>
                                     
                                    </div>
                                ))}

                            </div>
                        )}

                        {/* BUTTONS */}
                        {!loading && products.length > 5 && (
                            <div className="d-flex justify-content-center gap-2 mt-4">

                                {/* SHOW MORE */}
                                {showMore && (
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-primary"
                                        onClick={() =>
                                            setLimite(Limit + 5)
                                        }
                                    >
                                        Show more
                                    </button>
                                )}

                                {/* SHOW LESS */}
                                {showLess && (
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-secondary"
                                        onClick={() =>
                                            setLimite(
                                                Math.max(5, Limit - 5)
                                            )
                                        }
                                    >
                                        Show less
                                    </button>
                                )}

                            </div>
                        )}

                    </section>

                </div>
            </div>
        </main>
    );
};