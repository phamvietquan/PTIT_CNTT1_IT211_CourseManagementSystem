import React from 'react';
import { formatCurrency } from '../utils/formatters';
import { categoryNames } from '../data/sample';

export default function ProductRow({ product, categoriesMap, onEdit, onDelete }) {
  // categoriesMap có thể là object categoryNames hoặc map từ API categories
  const categoryLabel = categoriesMap?.[product.category] || categoryNames[product.category] || product.category;

  return (
    <tr data-testid="product-row" className="product-row">
      <td data-label="Tên" className="cell-name">{product.name}</td>
      <td data-label="SKU" className="cell-sku">{product.sku}</td>
      <td data-label="Danh mục" className="cell-category">{categoryLabel}</td>
      <td data-label="Giá" className="cell-price">{formatCurrency(product.price)}</td>
      <td data-label="Tồn kho" className="cell-stock">
        {product.stock === 0 ? (
          <span className="stock-out">Hết hàng</span>
        ) : (
          product.stock
        )}
      </td>
      <td data-label="Trạng thái" className="cell-status">
        <span
          data-testid="product-status"
          className={`badge ${product.status === 'active' ? 'badge-active' : 'badge-inactive'}`}
        >
          {product.status === 'active' ? 'Đang bán' : 'Ngừng bán'}
        </span>
      </td>
      <td data-label="Thao tác" className="cell-actions">
        <button
          type="button"
          data-testid="edit-button"
          className="btn btn-secondary btn-sm"
          onClick={() => onEdit && onEdit(product.id)}
        >
          Sửa
        </button>
        <button
          type="button"
          data-testid="delete-button"
          className="btn btn-danger btn-sm"
          onClick={() => onDelete && onDelete(product)}
        >
          Xoá
        </button>
      </td>
    </tr>
  );
}