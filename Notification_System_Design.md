# Stage 1 — Notification System Design

This document explains the approach used to compute a Priority Inbox (top `n`) combining type weight and recency.

Design summary

 Types: `Placement`, `Result`, `Event`.
 We assign weights: Placement=3, Result=2, Event=1.
 We compute a combined score = weight \* W + timestamp
 where `W` is a large multiplier (1e12) so that type has primary importance and recency breaks ties within the same weight.

Why this formula

It orders notifications primarily by their importance class (Placement > Result > Event).
 Within the same type, more recent notifications have larger timestamps so they rank higher.

Efficient maintenance for streaming arrivals

Use a fixed-size min-heap (priority queue) of size `k` (e.g., 10).
For each incoming notification, compute its score and:
If heap size < k, push it.
Else if new score > heap.min, pop min and push new.
Complexity: O(log k) per notification and O(k) memory.

Trade-offs and tuning

If you want recency to weigh more vs type, reduce `W` or use a normalized formula that combines normalized weight and normalized recency.
Alternatively, compute score = alpha _ normalized_weight + (1-alpha) _ normalized_recency for fine-grained control.

Server-side vs client-side

We implemented a Next.js API route that proxies the external notification API and can compute top-n server-side (via `top_n` query param).
For large-scale traffic, doing top-k at ingestion or in a dedicated service (stream processor) is preferred.

Files
