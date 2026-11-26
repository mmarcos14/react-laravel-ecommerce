
import { Link, Navigate, replace } from "react-router-dom";
import { useAuth } from "../ServiceContext/ProviderServiceContext";

export const ProfilUser = () => {
    const { user } = useAuth();

    const initial =
        user?.firstname?.charAt(0)?.toUpperCase() || "U";

        if(!user){
            return <Navigate to={'/'} replace/>
        }

    return (
        <div className="profile-page">

            <div className="container py-4 py-md-5">

                {/* =========================
                    HEADER
                ========================== */}
                <div className="profile-page-header mb-4">

                    <div>
                        <span className="profile-small-title">
                            My account
                        </span>

                        <h1 className="profile-page-title">
                            Profile
                        </h1>

                        <p className="profile-page-subtitle">
                            View and manage your personal information.
                        </p>
                    </div>

                    <Link
                        to="/"
                        className="profile-back-button"
                    >
                        ← Back
                    </Link>

                </div>

                {/* =========================
                    PROFILE CARD
                ========================== */}
                <div className="row justify-content-center">

                    <div className="col-12 col-lg-8 col-xl-7">

                        <div className="profile-card">

                            {/* PROFILE HEADER */}
                            <div className="profile-card-header">

                                <div className="profile-avatar">
                                    {initial}
                                </div>

                                <div className="profile-user-info">

                                    <h2>
                                        {user?.firstname || "User"}{" "}
                                        {user?.lastname || ""}
                                    </h2>

                                    <p>
                                        {user?.email || "No email available"}
                                    </p>

                                </div>

                            </div>

                            {/* =========================
                                PERSONAL INFORMATION
                            ========================== */}
                            <div className="profile-section">

                                <div className="profile-section-title">
                                    Personal information
                                </div>

                                <div className="row g-3">

                                    {/* FIRST NAME */}
                                    <div className="col-12 col-md-6">

                                        <label
                                            htmlFor="firstname"
                                            className="profile-label"
                                        >
                                            First name
                                        </label>

                                        <input
                                            id="firstname"
                                            type="text"
                                            className="form-control profile-input"
                                            value={user?.firstname || ""}
                                            readOnly
                                        />

                                    </div>

                                    {/* LAST NAME */}
                                    <div className="col-12 col-md-6">

                                        <label
                                            htmlFor="lastname"
                                            className="profile-label"
                                        >
                                            Last name
                                        </label>

                                        <input
                                            id="lastname"
                                            type="text"
                                            className="form-control profile-input"
                                            value={user?.lastname || ""}
                                            readOnly
                                        />

                                    </div>

                                    {/* EMAIL */}
                                    <div className="col-12">

                                        <label
                                            htmlFor="email"
                                            className="profile-label"
                                        >
                                            Email address
                                        </label>

                                        <input
                                            id="email"
                                            type="email"
                                            className="form-control profile-input"
                                            value={user?.email || ""}
                                            readOnly
                                        />

                                    </div>

                                    {/* USER CODE */}
                                    <div className="col-12 col-md-6">

                                        <label
                                            htmlFor="ucode"
                                            className="profile-label"
                                        >
                                            User code
                                        </label>

                                        <input
                                            id="ucode"
                                            type="text"
                                            className="form-control profile-input"
                                            value={user?.ucode || ""}
                                            readOnly
                                        />

                                    </div>

                                    {/* USER ID */}
                                    <div className="col-12 col-md-6">

                                        <label
                                            htmlFor="userId"
                                            className="profile-label"
                                        >
                                            Account ID
                                        </label>

                                        <input
                                            id="userId"
                                            type="text"
                                            className="form-control profile-input"
                                            value={user?.id || ""}
                                            readOnly
                                        />

                                    </div>

                                </div>

                            </div>

                            {/* =========================
                                ADDRESS
                            ========================== */}
                            <div className="profile-section">

                                <div className="profile-section-title">
                                    Delivery address
                                </div>

                                {user?.adresse ? (

                                    <div className="address-card">

                                        <div className="address-icon">
                                            📍
                                        </div>

                                        <div className="address-content">

                                            <strong>
                                                {user?.adresse?.adress}
                                            </strong>

                                            <span>
                                                {user?.adresse?.city},{" "}
                                                {user?.adresse?.zip}
                                            </span>

                                            <span>
                                                {user?.adresse?.country}
                                            </span>

                                        </div>

                                    </div>

                                ) : (

                                    <div className="empty-address">
                                        No delivery address available.
                                    </div>

                                )}

                            </div>

                            {/* =========================
                                ACTIONS
                            ========================== */}
                            <div className="profile-actions">

                                <Link
                                    to="/profile/update"
                                    className="profile-edit-button"
                                >
                                    ✏️ Update profile
                                </Link>

                                <Link
                                    to="/orders"
                                    className="profile-orders-button"
                                >
                                    📦 My orders
                                </Link>

                            </div>

                        </div>

                    </div>

                </div>

            </div>
        </div>
    );
};

