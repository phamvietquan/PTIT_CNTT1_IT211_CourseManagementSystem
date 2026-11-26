import React from 'react';

export default function ConfirmDialog({ isOpen, title, message, onConfirm, onCancel }) {
    if (!isOpen) return null;

    return (
        <div className="dialog-overlay">
            <div data-testid="confirm-dialog" className="dialog-content">
                <h3>{title || 'Xác nhận xoá'}</h3>
                <p>{message || 'Bạn có chắc chắn muốn xoá sản phẩm này không?'}</p>
                <div className="dialog-actions">
                    <button
                        type="button"
                        data-testid="confirm-no"
                        className="btn btn-secondary"
                        onClick={onCancel}
                    >
                        Huỷ
                    </button>
                    <button
                        type="button"
                        data-testid="confirm-yes"
                        className="btn btn-danger"
                        onClick={onConfirm}
                    >
                        Đồng ý
                    </button>
                </div>
            </div>
        </div>
    );
}