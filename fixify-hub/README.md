# FixiFy Hub

Civic issue management platform — redesigned with a professional teal & white theme.

## Folder Structure

```
fixify-hub/
├── index.html          ← Landing page (entry point)
├── css/
│   └── style.css       ← All global styles & design tokens
├── js/
│   └── data.js         ← Shared data, issue list, auth logic, helpers
└── pages/
    ├── citizen.html    ← Citizen dashboard (report, track issues, alerts)
    └── admin.html      ← Admin dashboard (manage, resolve, analytics, settings)
```

## How to Run

### Option 1: VS Code Live Server (Recommended)
1. Open the `fixify-hub` folder in VS Code
2. Install the **Live Server** extension (by Ritwick Dey)
3. Right-click `index.html` → **Open with Live Server**
4. Browser opens at `http://127.0.0.1:5500`

### Option 2: Any local HTTP server
```bash
# Python 3
cd fixify-hub
python -m http.server 8080
# then open http://localhost:8080

# Node.js (npx)
npx serve .
```

> **Note:** Do NOT open HTML files directly with `file://` — the JS module imports won't work correctly. Always use a local server.

## Login Credentials

- **Admin username:** `admin`
- **Admin password:** `admin123`

Both can be changed from the Admin Settings page after login.

## Flow

1. `index.html` — Choose role on landing page
2. **Citizen** → goes to `pages/citizen.html`
3. **Admin** → login modal → on success, redirects to `pages/admin.html`
4. Admin session is stored in `sessionStorage` (clears on tab/browser close)
