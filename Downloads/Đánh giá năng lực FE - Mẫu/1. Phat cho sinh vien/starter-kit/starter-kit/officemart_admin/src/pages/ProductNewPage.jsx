import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ProductForm from '../components/ProductForm';
import api from '../api/axiosClient';

export default function ProductNewPage({ showToast }) {
    const navigate = useNavigate();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [serverErrors, setServerErrors] = useState({});

    const handleCreate = async (productData) => {
        setIsSubmitting(true);
        setServerErrors({});
        try {
            await api.post('/products', productData);
            showToast('Đã thêm sản phẩm');
            navigate('/products');
        } catch (err) {
            if (err.response?.status === 409) {
                // Lỗi trùng SKU -> hiển thị tại field-error-sku
                setServerErrors({ sku: err.response.data?.message || 'SKU đã tồn tại' });
            } else if (err.response?.data?.field) {
                setServerErrors({ [err.response.data.field]: err.response.data.message });
            } else {
                alert(err.response?.data?.message || 'Có lỗi xảy ra');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <h1>Thêm sản phẩm mới</h1>
                <button type="button" className="btn btn-secondary" onClick={() => navigate('/products')}>
                    Quay lại
                </button>
            </div>
            <ProductForm onSubmit={handleCreate} isSubmitting={isSubmitting} serverErrors={serverErrors} />
        </div>
    );
}
