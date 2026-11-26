import React from 'react';
import ProductRow from './ProductRow';

export default function ProductTable({ products = [], categoriesMap = {}, onEdit, onDelete }) {
    return (
        <div className="table-responsive">
            <table data-testid="product-table" className="product-table">
                <thead>
                <tr>
                    <th>Tên</th>
                    <th>SKU</th>
                    <th>Danh mục</th>
                    <th>Giá</th>
                    <th>Tồn kho</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                </tr>
                </thead>
                <tbody>
                {products.map((product) => (
                    <ProductRow
                        key={product.id}
                        product={product}
                        categoriesMap={categoriesMap}
                        onEdit={onEdit}
                        onDelete={onDelete}
                    />
                ))}
                </tbody>
            </table>
        </div>
    );
}