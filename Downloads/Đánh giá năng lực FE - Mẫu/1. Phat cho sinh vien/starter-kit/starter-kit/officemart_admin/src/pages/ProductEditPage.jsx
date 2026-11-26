import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ProductForm from '../components/ProductForm';
import api from '../api/axiosClient';

export default function ProductEditPage({ showToast }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const [initialData, setInitialData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [serverErrors, setServerErrors] = useState({});

    useEffect(() => {
        setLoading(true);
        api.get(`/products/${id}`)
            .then((res) => {
                setInitialData(res.data);
            })
            .catch((err) => {
                if (err.response?.status === 404) {
                    setNotFound(true);
                }
            })
            .finally(() => setLoading(false));
    }, [id]);

    const handleUpdate = async (productData) => {
        setIsSubmitting(true);
        setServerErrors({});
        try {
            await api.put(`/products/${id}`, productData);
            showToast('Đã cập nhật sản phẩm');
            navigate('/products');
        } catch (err) {
            if (err.response?.status === 409) {
                setServerErrors({ sku: err.response.data?.message || 'SKU đã tồn tại' });
            } else if (err.response?.data?.field) {
                setServerErrors({ [err.response.data.field]: err.response.data.message });
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) {
        return <div data-testid="loading" className="state-box">Đang tải dữ liệu sản phẩm...</div>;
    }

    if (notFound) {
        return (
            <div className="page-container">
                <p className="error-text">Không tìm thấy sản phẩm</p>
                <button type="button" className="btn btn-secondary" onClick={() => navigate('/products')}>
                    Về danh sách
                </button>
            </div>
        );
    }

    return (
        <div className="page-container">
            <div className="page-header">
                <h1>Sửa sản phẩm</h1>
                <button type="button" className="btn btn-secondary" onClick={() => navigate('/products')}>
                    Quay lại
                </button>
            </div>
            <ProductForm
                initialData={initialData}
                onSubmit={handleUpdate}
                isSubmitting={isSubmitting}
                serverErrors={serverErrors}
            />
        </div>
    );
}