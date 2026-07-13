import math


FREE_SHIPPING_THRESHOLD = 50_000
PRIORITY_SHIPPING_THRESHOLD = 100_000


def is_invalid_order_total(order_total: float) -> bool:
    """Return whether an order total cannot be processed."""
    return not math.isfinite(order_total) or order_total < 0


def qualifies_for_free_shipping(order_total: int) -> bool:
    """Return whether an order meets the free-shipping threshold."""
    return order_total >= FREE_SHIPPING_THRESHOLD


def qualifies_for_priority_shipping(is_vip: bool, order_total: int) -> bool:
    """Return whether VIP status or a high order total grants priority shipping."""
    return is_vip or order_total >= PRIORITY_SHIPPING_THRESHOLD


def can_confirm_order(payment_completed: bool, stock_available: bool) -> bool:
    """Return whether both payment and stock allow order confirmation."""
    return payment_completed and stock_available
