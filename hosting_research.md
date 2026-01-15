# Free Hosting Options Research (Node.js + Redis)

This document compares the best free hosting platforms for the Shopify Inventory Sync App, focusing on **Node.js support**, **Redis availability**, and **limitations** relevant to our specific use case (Webhooks & Background Jobs).

## 1. Render.com (Top Contender)
*   **Node.js:** Free Tier available.
    *   *Limit:* Spins down after 15 mins of inactivity. 750 free hours/month.
*   **Redis:** Free "Key-Value" store available.
    *   *Limit:* 25MB RAM. **Ephemeral** (Data is lost on restart).
*   **Suitability:** **Good for Dev/Testing**, but risky for Production due to "Spin Down" (missed webhooks) and "Ephemeral Redis" (lost queue data).
*   **Upgrade Cost:** $7/mo (Server) + $10/mo (Redis) = **$17/mo**.

## 2. Railway.app
*   **Node.js:** Free Trial ($5 credit). No permanent free tier anymore.
*   **Redis:** Full Redis support.
*   **Suitability:** **Excellent Developer Experience**, but not free forever. You will start paying ~$5/mo after the trial credits run out.
*   **Upgrade Cost:** Pay-as-you-go (approx **$5-10/mo**).

## 3. Fly.io
*   **Node.js:** Free allowance (3 small VMs).
*   **Redis:** No managed Redis. You must "self-host" Redis on a VM (complex).
*   **Suitability:** **Cheapest Paid Option**, but highest complexity. No longer has a simple "Free Tier" for new users without credit card.
*   **Upgrade Cost:** Pay-as-you-go (approx **$5/mo**).

## 4. Koyeb
*   **Node.js:** Free "Hobby" tier.
    *   *Limit:* Spins down after 1 hour.
*   **Redis:** Can deploy Dockerized Redis.
*   **Suitability:** Similar to Render, but less popular. Good performance but "Spin Down" kills it for webhooks.

## 5. Glitch / Replit
*   **Node.js:** Great for coding in browser.
*   **Redis:** Not built-in.
*   **Suitability:** **Avoid.** These are for learning/prototyping, not for running a 24/7 business app.

---

## 🏆 Final Verdict for "Shopify Inventory App"

### Why "Free" is Dangerous for this App
1.  **The "Spin Down" Problem:** Free servers (Render/Koyeb) go to sleep. When Shopify sends an order webhook, the server is asleep. By the time it wakes up (30 seconds later), the webhook might have timed out. **Result: Inventory doesn't sync.**
2.  **The "Ephemeral Redis" Problem:** Free Redis (Render) deletes data when it restarts. If your app crashes while 50 orders are in the queue, **those 50 orders are lost forever.**

### The "Cheapest Reliable" Option
**Heroku ($10/mo)** or **Railway (~$5-10/mo)**.
*   **Heroku:** $7 (Dyno) + $3 (Redis) = $10. (Easiest setup).
*   **Railway:** ~$5 for compute + ~$2 for Redis usage. (Good alternative).

### Recommendation
If the client absolutely refuses to pay, use **Render Free Tier** but warn them: *"The first order of the day might fail to sync because the server is waking up."*

**Best Professional Advice:** Spend the **$10/mo on Heroku**. It costs less than one lost t-shirt sale.
