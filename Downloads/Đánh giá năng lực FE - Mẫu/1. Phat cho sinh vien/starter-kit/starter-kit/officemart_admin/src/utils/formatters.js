export function formatCurrency(amount) {
    if (amount === undefined || amount === null) return '0 ₫';
    return new Intl.NumberFormat('vi-VN').format(amount) + ' ₫';
}