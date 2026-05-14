# QAFF Store

Arabic ecommerce storefront for QAFF, powered by React, Tailwind CSS, Google Sheets data, and WhatsApp ordering.

## Run Locally

```bash
npm install
npm run dev
```

## Deploy On Vercel

1. Push this folder to GitHub.
2. Import the repository into Vercel.
3. Use these settings:

```text
Framework Preset: Vite
Build Command: npm run build
Output Directory: dist
Install Command: npm install
```

## Google Sheets

The product sheet should include:

```text
id,name,price,oldPrice,category,badge,feature1,feature2,feature3,feature4,image,image2,image3,image4,description,stock,video
```

The image sheet should include:

```text
key,url,alt
hero_1,https://...,Hero image
hero_2,https://...,Hero image
hero_3,https://...,Hero image
cat_خلاطات,https://...,خلاطات
```

Images must be public direct image links.
