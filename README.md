Front-end SPA for Bus Reservation system.

Install deps:

```markdown
Front-end SPA for the Bus Reservation system (React + Vite).

Minimal local steps (Windows PowerShell):

Prerequisites
- Node.js (16+), npm

Install dependencies:

```powershell
npm install
```

Run development server:

```powershell
npm run dev
```

Notes
- The frontend expects the backend API at `http://localhost:4000`. If your backend runs at a different host/port, update `src/api/axiosClient.js` and change the `baseURL` value.
- To build for production:

```powershell
npm run build
npm run preview
```

- The app includes client-side PDF generation for reservation receipts (uses `html2canvas` + `jsPDF`).

If you prefer, I can add a short troubleshooting section or a script to set the API URL from an env file.
```
