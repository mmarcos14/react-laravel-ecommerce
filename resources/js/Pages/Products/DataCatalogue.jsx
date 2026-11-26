import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../../ServiceContext/ProviderCartContext";
import { useAuth } from "../../ServiceContext/ProviderServiceContext";
import "./DataCatalogue.css";

const EMPTY_PRODUCTS = [];

const priceFormatter = new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "USD",
});

const iconPaths = {
    search: (
        <>
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m16 16 4 4" />
        </>
    ),
    grid: (
        <>
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </>
    ),
    list: (
        <>
            <path d="M9 5h12M9 12h12M9 19h12" />
            <path d="M3 5h1M3 12h1M3 19h1" />
        </>
    ),
    cart: (
        <>
            <path d="M3 3h2l2.4 12h11.8L22 7H6" />
            <circle cx="9" cy="20" r="1" />
            <circle cx="18" cy="20" r="1" />
        </>
    ),
    eye: (
        <>
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
        </>
    ),
    left: <path d="m14 6-6 6 6 6" />,
    right: <path d="m10 6 6 6-6 6" />,
    bag: (
        <>
            <path d="M5 7h14l1 14H4L5 7Z" />
            <path d="M9 8V6a3 3 0 0 1 6 0v2" />
        </>
    ),
    close: <path d="m6 6 12 12M6 18 18 6" />,
};

function Icon({ name, className = "" }) {
    return (
        <svg
            className={`catalogue-icon ${className}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
        >
            {iconPaths[name]}
        </svg>
    );
}

function ProductImage({ src, name }) {
    const [failed, setFailed] = useState(false);

    if (!src || failed) {
        return (
            <div
                className="catalogue-image-placeholder"
                role="img"
                aria-label={`Image indisponible pour ${name}`}
            >
                <Icon name="bag" />
                <span>Image indisponible</span>
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={name}
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
        />
    );
}

function getPrice(product) {
    const value = Number(product.price);
    return Number.isFinite(value) ? value : 0;
}

function getPageItems(currentPage, totalPages) {
    const pages = new Set([
        1,
        totalPages,
        currentPage - 1,
        currentPage,
        currentPage + 1,
    ]);

    const sorted = [...pages]
        .filter((page) => page >= 1 && page <= totalPages)
        .sort((a, b) => a - b);

    return sorted.reduce((items, page, index) => {
        const previous = sorted[index - 1];

        if (index > 0 && page - previous > 1) {
            items.push(`ellipsis-${previous}`);
        }

        items.push(page);
        return items;
    }, []);
}

export const DataCatalogue = ({
    Datas = EMPTY_PRODUCTS,
    onView,
    loading = false,
}) => {
    const { AddToCart } = useCart();
    const { BASE_URL } = useAuth();

    const [search, setSearch] = useState("");
    const [sort, setSort] = useState("default");
    const [view, setView] = useState("grid");
    const [perPage, setPerPage] = useState(8);
    const [currentPage, setCurrentPage] = useState(1);

    const safeData = Array.isArray(Datas) ? Datas : EMPTY_PRODUCTS;

    const filteredProducts = useMemo(() => {
        const query = search.trim().toLocaleLowerCase("fr");

        const products = safeData.filter(
            (item) =>
                item &&
                [item.name, item.description].some((field) =>
                    String(field ?? "")
                        .toLocaleLowerCase("fr")
                        .includes(query),
                ),
        );

        switch (sort) {
            case "name-asc":
                return products.sort((a, b) =>
                    String(a.name ?? "").localeCompare(
                        String(b.name ?? ""),
                        "fr",
                        { sensitivity: "base", numeric: true },
                    ),
                );

            case "name-desc":
                return products.sort((a, b) =>
                    String(b.name ?? "").localeCompare(
                        String(a.name ?? ""),
                        "fr",
                        { sensitivity: "base", numeric: true },
                    ),
                );

            case "price-asc":
                return products.sort((a, b) => getPrice(a) - getPrice(b));

            case "price-desc":
                return products.sort((a, b) => getPrice(b) - getPrice(a));

            default:
                return products;
        }
    }, [safeData, search, sort]);

    const totalProducts = filteredProducts.length;
    const totalPages = Math.max(1, Math.ceil(totalProducts / perPage));

    // La page affichée reste valide si les données changent.
    const activePage = Math.min(currentPage, totalPages);
    const startIndex = (activePage - 1) * perPage;
    const records = filteredProducts.slice(startIndex, startIndex + perPage);
    const pageItems = getPageItems(activePage, totalPages);

    const resetFilters = () => {
        setSearch("");
        setSort("default");
        setCurrentPage(1);
    };

    const imageBaseUrl = String(BASE_URL ?? "").replace(/\/+$/, "");

    return (
        <section className="catalogue" aria-label="Catalogue des produits">
            <div className="catalogue-container">
                <header className="catalogue-hero">
                    <div className="catalogue-hero-content">
                        <span className="catalogue-eyebrow">
                            LA BOUTIQUE
                        </span>

                        <h1>
                            Trouvez votre
                            <br />
                            prochain coup de cœur.
                        </h1>

                        <p>
                            Parcourez notre catalogue et découvrez les produits
                            qui vous correspondent.
                        </p>
                    </div>

                    <div className="catalogue-hero-decoration" aria-hidden="true">
                        <Icon name="bag" />
                    </div>
                </header>

                <div className="catalogue-heading">
                    <div>
                        <h2>Nos produits</h2>
                        <p aria-live="polite" role="status">
                            {loading
                                ? "Chargement du catalogue…"
                                : `${totalProducts} produit${
                                      totalProducts > 1 ? "s" : ""
                                  } à découvrir`}
                        </p>
                    </div>

                    <div
                        className="catalogue-view-switch"
                        role="group"
                        aria-label="Mode d’affichage"
                    >
                        <button
                            type="button"
                            className={view === "grid" ? "is-active" : ""}
                            aria-label="Afficher en grille"
                            aria-pressed={view === "grid"}
                            onClick={() => setView("grid")}
                        >
                            <Icon name="grid" />
                        </button>

                        <button
                            type="button"
                            className={view === "list" ? "is-active" : ""}
                            aria-label="Afficher en liste"
                            aria-pressed={view === "list"}
                            onClick={() => setView("list")}
                        >
                            <Icon name="list" />
                        </button>
                    </div>
                </div>

                <div className="catalogue-toolbar">
                    <div className="catalogue-search">
                        <Icon name="search" />

                        <input
                            type="search"
                            aria-label="Rechercher un produit"
                            placeholder="Rechercher un produit…"
                            value={search}
                            onChange={(event) => {
                                setSearch(event.target.value);
                                setCurrentPage(1);
                            }}
                        />

                        {search && (
                            <button
                                type="button"
                                aria-label="Effacer la recherche"
                                onClick={() => {
                                    setSearch("");
                                    setCurrentPage(1);
                                }}
                            >
                                <Icon name="close" />
                            </button>
                        )}
                    </div>

                    <label className="catalogue-select">
                        <span>Trier par</span>
                        <select
                            value={sort}
                            onChange={(event) => {
                                setSort(event.target.value);
                                setCurrentPage(1);
                            }}
                        >
                            <option value="default">Ordre du catalogue</option>
                            <option value="name-asc">Nom : A à Z</option>
                            <option value="name-desc">Nom : Z à A</option>
                            <option value="price-asc">Prix croissant</option>
                            <option value="price-desc">Prix décroissant</option>
                        </select>
                    </label>

                    <label className="catalogue-select catalogue-per-page">
                        <span>Afficher</span>
                        <select
                            value={perPage}
                            onChange={(event) => {
                                setPerPage(Number(event.target.value));
                                setCurrentPage(1);
                            }}
                        >
                            <option value={8}>8 produits</option>
                            <option value={12}>12 produits</option>
                            <option value={24}>24 produits</option>
                        </select>
                    </label>
                </div>

                <div className="catalogue-results" aria-busy={loading}>
                    {loading ? (
                        <>
                            <p className="catalogue-sr-only" role="status">
                                Chargement des produits en cours.
                            </p>

                            <div
                                className="catalogue-products"
                                aria-hidden="true"
                            >
                                {Array.from({ length: perPage }, (_, index) => (
                                    <div
                                        className="catalogue-skeleton-card"
                                        key={index}
                                    >
                                        <div className="catalogue-skeleton catalogue-skeleton-image" />
                                        <div className="catalogue-skeleton-body">
                                            <div className="catalogue-skeleton catalogue-skeleton-line" />
                                            <div className="catalogue-skeleton catalogue-skeleton-short" />
                                            <div className="catalogue-skeleton catalogue-skeleton-button" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : records.length === 0 ? (
                        <div className="catalogue-empty">
                            <div className="catalogue-empty-icon">
                                <Icon name="search" />
                            </div>

                            <h3>Aucun produit trouvé</h3>
                            <p>
                                {search.trim()
                                    ? "Essayez un autre nom ou un mot-clé plus simple."
                                    : "Les produits apparaîtront ici dès qu’ils seront disponibles."}
                            </p>

                            {search && (
                                <button
                                    type="button"
                                    className="catalogue-button catalogue-button-primary"
                                    onClick={resetFilters}
                                >
                                    Effacer la recherche
                                </button>
                            )}
                        </div>
                    ) : (
                        <div
                            className={`catalogue-products ${
                                view === "list" ? "catalogue-products-list" : ""
                            }`}
                        >
                            {records.map((item) => {
                                const name = item.name || "Produit sans nom";
                                const imageName = item.images?.[0]?.name;
                                const imageSrc = imageName
                                    ? `${imageBaseUrl}/uploads/products/${imageName}`
                                    : "";
                                const detailsUrl = `/product/details/${item.id}`;
                                const rawPrice = Number(item.price);
                                const hasPrice =
                                    item.price !== null &&
                                    item.price !== undefined &&
                                    item.price !== "" &&
                                    Number.isFinite(rawPrice);

                                return (
                                    <article
                                        className="catalogue-card"
                                        key={item.id}
                                    >
                                        <Link
                                            to={detailsUrl}
                                            className="catalogue-card-image"
                                            aria-label={`Voir ${name}`}
                                        >
                                            <ProductImage
                                                key={imageSrc}
                                                src={imageSrc}
                                                name={name}
                                            />
                                        </Link>

                                        <div className="catalogue-card-body">
                                            <div className="catalogue-card-info">
                                                <h3 className="catalogue-card-title">
                                                    <Link to={detailsUrl}>
                                                        {name}
                                                    </Link>
                                                </h3>

                                                {item.description && (
                                                    <p className="catalogue-card-description">
                                                        {item.description}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="catalogue-card-bottom">
                                                <div className="catalogue-card-price">
                                                    <span>Prix</span>
                                                    <strong>
                                                        {hasPrice
                                                            ? priceFormatter.format(
                                                                  rawPrice,
                                                              )
                                                            : "Prix non renseigné"}
                                                    </strong>
                                                </div>

                                                <div className="catalogue-card-actions">
                                                    <button
                                                        type="button"
                                                        className="catalogue-button catalogue-button-primary"
                                                        onClick={() =>
                                                            AddToCart(item)
                                                        }
                                                        aria-label={`Ajouter ${name} au panier`}
                                                    >
                                                        <Icon name="cart" />
                                                        <span>Ajouter au panier</span>
                                                    </button>

                                                    {typeof onView === "function" ? (
                                                        <button
                                                            type="button"
                                                            className="catalogue-button catalogue-button-icon"
                                                            onClick={() =>
                                                                onView(item)
                                                            }
                                                            aria-label={`Aperçu de ${name}`}
                                                            title="Aperçu rapide"
                                                        >
                                                            <Icon name="eye" />
                                                        </button>
                                                    ) : (
                                                        <Link
                                                            to={detailsUrl}
                                                            className="catalogue-button catalogue-button-icon"
                                                            aria-label={`Voir les détails de ${name}`}
                                                            title="Voir les détails"
                                                        >
                                                            <Icon name="eye" />
                                                        </Link>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </div>

                {!loading && totalProducts > 0 && (
                    <footer className="catalogue-footer">
                        <p>
                            Affichage de <strong>{startIndex + 1}</strong> à{" "}
                            <strong>
                                {Math.min(startIndex + perPage, totalProducts)}
                            </strong>{" "}
                            sur <strong>{totalProducts}</strong> produits
                        </p>

                        {totalPages > 1 && (
                            <nav
                                className="catalogue-pagination"
                                aria-label="Pagination du catalogue"
                            >
                                <button
                                    type="button"
                                    disabled={activePage === 1}
                                    onClick={() =>
                                        setCurrentPage(activePage - 1)
                                    }
                                    aria-label="Page précédente"
                                >
                                    <Icon name="left" />
                                </button>

                                {pageItems.map((page) =>
                                    typeof page === "number" ? (
                                        <button
                                            type="button"
                                            key={page}
                                            className={
                                                activePage === page
                                                    ? "is-active"
                                                    : ""
                                            }
                                            aria-current={
                                                activePage === page
                                                    ? "page"
                                                    : undefined
                                            }
                                            aria-label={`Page ${page}`}
                                            onClick={() =>
                                                setCurrentPage(page)
                                            }
                                        >
                                            {page}
                                        </button>
                                    ) : (
                                        <span key={page} aria-hidden="true">
                                            …
                                        </span>
                                    ),
                                )}

                                <button
                                    type="button"
                                    disabled={activePage === totalPages}
                                    onClick={() =>
                                        setCurrentPage(activePage + 1)
                                    }
                                    aria-label="Page suivante"
                                >
                                    <Icon name="right" />
                                </button>
                            </nav>
                        )}
                    </footer>
                )}
            </div>
        </section>
    );
};