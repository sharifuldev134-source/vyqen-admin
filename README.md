# VYQEN LUMINAIRE — Executive Admin Atelier

A bespoke, luxury dark-terracotta administration console designed specifically for **Vyqen Luminaire** architectural lighting atelier.

---

## 🏛️ Features Included

1. **Category Management**
   - **Add Category**: Name, slug, curated subtitle tagline, description, display order, cover image, and active/hidden toggle.
   - **Edit Category**: Instant pre-filled modal to update category attributes.
   - **Delete Category**: Safe confirmation dialog with live warning if active luminaires are assigned to the category.
   - **Active/Hidden Switch**: One-click visibility toggle for frontend store navigation.
   - **Product Distribution Counts**: Shows live count of luminaires under each category.

2. **Luminaire & Product Management**
   - **Catalog View**: Switch between **Table View** and **Visual Card Grid View**.
   - **Add Product Modal**: Multi-section form supporting:
     - Identification (Title, Category, SKU code, Badge: Best Seller / Artisan Choice / New / Limited Edition, Designer)
     - Pricing & Inventory (Price, Original strikethrough price, Stock status toggle, Quantity)
     - Imagery (Primary image, Secondary hover image, Multiple gallery photos)
     - Specifications (Light output lumens, LED power wattage, Craftsmanship/materials, Dimensions, 5y Warranty, Insured delivery flag)
     - Descriptions & Bulleted Features
   - **Edit Product Modal**: Live pre-filled editor with real-time update.
   - **Instant Stock Switcher**: One-click toggle between `In Stock (Ready to dispatch)` and `Out of Stock (Crafting in atelier)`.
   - **Delete Product**: Safe confirmation dialog.
   - **Atelier Quick View**: Side drawer showing architectural details and aesthetic preview.

3. **Order Fulfillment**
   - **Status Pipeline Filters**: `Pending`, `Confirmed`, `Processing / Crafting`, `Shipped`, `Delivered`, `Cancelled`.
   - **Payment Status Filters**: `Paid`, `Unpaid / Cash on Delivery`, `Refunded`.
   - **Order Details Drawer**:
     - Customer details (Full Name, Phone, Email, Delivery City & Street Address)
     - Order Notes & Special Instructions
     - Itemized list of luminaires with thumbnails, quantities, unit prices, and selected Kelvin color temperatures
     - Financial breakdown (Subtotal, Promo discount, Delivery fee inside ৳60 or outside ৳120, Total Due)
   - **One-Click Status Changer**: Dropdown directly in the table with instant feedback.
   - **Print Delivery Slip / Invoice**: Formal printable invoice with Vyqen Luminaire branding.
   - **Delete / Archive Order**: Order removal with confirmation.

4. **Inquiries & "Get In Touch" Concierge**
   - Reads and displays all contact submissions from the website's **Private Concierge & Trade Studio** form.
   - **Data Fields**:
     - Client Full Name
     - Contact Phone / WhatsApp (with 1-click WhatsApp chat launch)
     - Email address (with 1-click mail compose)
     - Date & Time received
     - Full spatial requirements & inquiry message description
   - **Status Pipeline**: `New` (amber glow alert) ➔ `Contacted` ➔ `Resolved`.
   - **Internal Atelier Notes**: Staff can write and save private follow-up notes for each customer.
   - **Delete Inquiry**: Removal of spam or outdated submissions.

5. **Executive Overview Dashboard**
   - Real-time Gross Revenue calculation.
   - Order pipeline statistics (Pending, Processing, Delivered).
   - Luminaire stock breakdown.
   - Urgent Attention Notices for pending orders and unread inquiries.
   - Recent orders & recent contact inquiries.
   - Atelier Collections breakdown widget.

6. **Backend Integration & Local Demo Fallback**
   - Connects live to `http://localhost:5008/api/v1` (Express + MongoDB).
   - If backend is offline or during standalone testing, automatically operates in **Local Demo Mode** with persistent `localStorage` synchronization.
   - Settings page with live connection tester and "Reset Demo Data" option.

---

## 🚀 Running the Project

```bash
# In vyqen-admin directory
cd vyqen-admin

# Install dependencies (if needed)
npm install

# Start development server on port 3001 (to avoid conflict with vyqen-frontend on 3000)
PORT=3001 npm run dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser.

---

## 🎨 Design System

- **Background**: Deep Warm Obsidian (`#140a04`, `#180e07`)
- **Accents**: Terracotta Orange (`#ea580c`), Warm Amber (`#f59e0b`)
- **Typography**: Editorial Serif for headings with clean geometric Sans-serif body
- **Ambient Effects**: Warm mesh radial gradient and lamp halo glow
