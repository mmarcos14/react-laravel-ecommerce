
import { useEffect, useState } from "react";
import { useAuth } from "../ServiceContext/ProviderServiceContext";
import "./orderlist.css";

import {
    Modal,
    ModalBody,
    ModalFooter,
    ModalHeader,
    ModalTitle,
} from "react-bootstrap";

import { Navigate } from "react-router-dom";
import { Layout } from "./Layout";

export const OrdersList = () => {
    const [order, setOrder] = useState([]);
    const [getindividualOrder, setIndividual] = useState(null);
    const [viewmodal, setModal] = useState(false);
    const [loadingOrders, setLoadingOrders] = useState(true);
    const [error, setError] = useState("");

    const { user, loading, FetchAll } = useAuth();

    const getOrderList = async () => {
        try {
            setLoadingOrders(true);
            setError("");

            const response = await FetchAll("order");

            const orders = response?.data?.dataorder;

            console.log("Orders received:", orders);

            setOrder(Array.isArray(orders) ? orders : []);

        } catch (error) {
            console.error("Error fetching orders:", error);

            setError("Unable to load your orders. Please try again.");
            setOrder([]);
        } finally {
            setLoadingOrders(false);
        }
    };

    useEffect(() => {
        if (!loading && user) {
            getOrderList();
        } else if (!loading && !user) {
            setLoadingOrders(false);
        }
    }, [user, loading]);

    const safeData = Array.isArray(order) ? order : [];

    const DetailsOdors = (item) => {
        setIndividual(item);
        setModal(true);
    };

    const closeModal = () => {
        setModal(false);
        setIndividual(null);
    };

    const deliveryAddress = getindividualOrder?.user?.adresse?.find(
        (address) =>
            Number(address.order_id) === Number(getindividualOrder?.id)
    );

    const getStatusClass = (status) => {
        switch (String(status || "").toLowerCase()) {
            case "pending":
                return "order-badge-pending";

            case "delivered":
                return "order-badge-delivered";

            case "processing":
                return "order-badge-processing";

            case "cancelled":
                return "order-badge-cancelled";

            case "shipped":
                return "order-badge-shipped";

            default:
                return "order-badge-default";
        }
    };

    if (loading) {
        return (
            <div className="orders-loading">
                <div className="orders-spinner" role="status"></div>
                <p>Loading your account...</p>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/" replace />;
    }

    return (
        <Layout>
            <div className="orders-page py-5">
                <div className="container">

                    <div className="orders-heading mb-4">
                        <div>
                            <span className="orders-eyebrow">
                                <i className="fa fa-user-circle mr-1"></i>
                                YOUR ACCOUNT
                            </span>

                            <h2 className="orders-title">
                                My Orders
                            </h2>

                            <p className="orders-subtitle">
                                View your purchases and track your order details.
                            </p>
                        </div>

                        <div className="orders-count">
                            <span className="orders-count-number">
                                {safeData.length}
                            </span>

                            <span className="orders-count-label">
                                {safeData.length === 1 ? "Order" : "Orders"}
                            </span>
                        </div>
                    </div>

                    {error && (
                        <div className="orders-alert-error" role="alert">
                            <i className="fa fa-exclamation-circle mr-2"></i>
                            {error}
                        </div>
                    )}

                    <div className="card orders-card">

                        <div className="card-header orders-card-header">
                            <div className="orders-header-title">
                                <i className="fa fa-receipt mr-2"></i>
                                <span>Order History</span>
                            </div>

                            <span className="orders-header-tag">
                                Live records
                            </span>
                        </div>

                        <div className="card-body p-0">

                            {loadingOrders ? (

                                <div className="orders-table-loading">
                                    <div className="orders-spinner"></div>
                                    <p>Retrieving your order list...</p>
                                </div>

                            ) : safeData.length === 0 ? (

                                <div className="orders-empty-state">
                                    <div className="orders-empty-icon">
                                        <i className="fa fa-box-open"></i>
                                    </div>

                                    <h4>No orders found</h4>

                                    <p>
                                        You haven't placed any orders yet.
                                        Discover our catalog to get started!
                                    </p>
                                </div>

                            ) : (

                                <div className="table-responsive">
                                    <table className="table orders-table mb-0">

                                        <thead>
                                            <tr>
                                                <th>Order #</th>
                                                <th>Date</th>
                                                <th>Total</th>
                                                <th>Status</th>
                                                <th className="text-right">
                                                    Action
                                                </th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {safeData.map((item, index) => (
                                                <tr
                                                    key={item.id || index}
                                                    className="orders-table-row"
                                                >
                                                    <td className="orders-cell-id">
                                                        <strong>
                                                            #{item.num_cmd || item.id}
                                                        </strong>
                                                    </td>

                                                    <td className="orders-cell-date">
                                                        <span>
                                                            {item.date_cmd
                                                                ? new Date(
                                                                    item.date_cmd
                                                                ).toLocaleDateString(
                                                                    "en-US",
                                                                    {
                                                                        month: "short",
                                                                        day: "numeric",
                                                                        year: "numeric",
                                                                    }
                                                                )
                                                                : item.created_at
                                                                    ? new Date(
                                                                        item.created_at
                                                                    ).toLocaleDateString(
                                                                        "en-US",
                                                                        {
                                                                            month: "short",
                                                                            day: "numeric",
                                                                            year: "numeric",
                                                                        }
                                                                    )
                                                                    : "Recently"}
                                                        </span>
                                                    </td>

                                                    <td className="orders-cell-price">
                                                        $
                                                        {Number(
                                                            item.total_cmd || 0
                                                        ).toFixed(2)}
                                                    </td>

                                                    <td>
                                                        <span
                                                            className={`order-status-badge ${getStatusClass(
                                                                item.status
                                                            )}`}
                                                        >
                                                            <span className="order-status-dot"></span>
                                                            {item.status || "Pending"}
                                                        </span>
                                                    </td>

                                                    <td className="text-right">
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-primary orders-view-btn"
                                                            onClick={() =>
                                                                DetailsOdors(item)
                                                            }
                                                        >
                                                            <span>Details</span>
                                                            <i className="fa fa-arrow-right ml-1"></i>
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>

                                    </table>
                                </div>
                            )}

                        </div>
                    </div>
                </div>
            </div>

            <Modal
                show={viewmodal}
                onHide={closeModal}
                centered
                dialogClassName="orders-custom-modal"
            >
                <ModalHeader
                    closeButton
                    className="orders-modal-header"
                >
                    <ModalTitle className="orders-modal-title">
                        <i className="fa fa-receipt mr-2 text-primary"></i>
                        Order #{getindividualOrder?.num_cmd || getindividualOrder?.id}
                    </ModalTitle>
                </ModalHeader>

                <ModalBody className="orders-modal-body">

                    {getindividualOrder && (
                        <div>

                            <div className="orders-modal-summary">

                                <div>
                                    <span className="orders-modal-subtext">
                                        Status
                                    </span>

                                    <span
                                        className={`order-status-badge ${getStatusClass(
                                            getindividualOrder.status
                                        )}`}
                                    >
                                        <span className="order-status-dot"></span>
                                        {getindividualOrder.status || "Pending"}
                                    </span>
                                </div>

                                <div className="text-right">
                                    <span className="orders-modal-subtext">
                                        Total Amount
                                    </span>

                                    <strong className="orders-modal-total">
                                        $
                                        {Number(
                                            getindividualOrder.total_cmd || 0
                                        ).toFixed(2)}
                                    </strong>
                                </div>

                            </div>

                            <div className="orders-modal-section">

                                <h6 className="orders-modal-section-title">
                                    <i className="fa fa-map-marker-alt mr-2"></i>
                                    Delivery Address
                                </h6>

                                <div className="orders-modal-address-box">

                                    {deliveryAddress ? (
                                        <>
                                            <strong>
                                                {deliveryAddress.name}{" "}
                                                {deliveryAddress.lastname}
                                            </strong>

                                            <p className="mb-0">
                                                {deliveryAddress.adress}
                                            </p>

                                            <p className="mb-0 text-muted">
                                                {[
                                                    deliveryAddress.city,
                                                    deliveryAddress.country,
                                                    deliveryAddress.zip,
                                                ]
                                                    .filter(Boolean)
                                                    .join(", ")}
                                            </p>

                                            {deliveryAddress.phone && (
                                                <small className="text-muted d-block mt-1">
                                                    <i className="fa fa-phone mr-1"></i>
                                                    {deliveryAddress.phone}
                                                </small>
                                            )}
                                        </>
                                    ) : (
                                        <p className="mb-0 text-muted">
                                            No delivery address found for this order.
                                        </p>
                                    )}

                                </div>
                            </div>

                            {Array.isArray(getindividualOrder.itemsorder) &&
                                getindividualOrder.itemsorder.length > 0 && (

                                    <div className="orders-modal-section">

                                        <h6 className="orders-modal-section-title">
                                            <i className="fa fa-shopping-bag mr-2"></i>
                                            Items Ordered
                                        </h6>

                                        <div className="orders-modal-items">

                                            {getindividualOrder.itemsorder.map(
                                                (prod) => (
                                                    <div
                                                        key={prod.id}
                                                        className="orders-modal-item"
                                                    >

                                                        <div className="orders-modal-item-qty">
                                                            {prod.quantity}x
                                                        </div>

                                                        <div className="orders-modal-item-info">
                                                            <strong>
                                                                {prod.product?.name || "Product"}
                                                            </strong>

                                                            <small className="text-muted">
                                                                $
                                                                {Number(
                                                                    prod.price || 0
                                                                ).toFixed(2)}
                                                                {" "}each
                                                            </small>
                                                        </div>

                                                        <div className="orders-modal-item-total">
                                                            $
                                                            {Number(
                                                                prod.total || 0
                                                            ).toFixed(2)}
                                                        </div>

                                                    </div>
                                                )
                                            )}

                                        </div>
                                    </div>
                                )}

                        </div>
                    )}

                </ModalBody>

                <ModalFooter className="orders-modal-footer">
                    <button
                        type="button"
                        className="btn btn-secondary orders-modal-close-btn"
                        onClick={closeModal}
                    >
                        Close
                    </button>
                </ModalFooter>

            </Modal>
        </Layout>
    );
};
