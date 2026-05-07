from prometheus_client import Counter

failed_login_counter = Counter("failed_login_total", "Total failed login attempts")
