import React, { useEffect } from 'react';

export default function Toast({ message, onClose }) {
    useEffect(() => {
        if (!message) return;
        const timer = setTimeout(() => {
            onClose();
        }, 3000);
        return () => clearTimeout(timer);
    }, [message, onClose]);

    if (!message) return null;

    return (
        <div data-testid="toast" className="toast-notification">
            <span>{message}</span>
            <button type="button" className="toast-close" onClick={onClose}>&times;</button>
        </div>
    );
}
