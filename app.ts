import express, { Request, Response } from 'express';
import bodyParser from 'body-parser';
import { randomUUID } from 'crypto';

const app = express();
app.use(bodyParser.json());

let sessionId: string | null = null;
let scannedProducts: { id: string; name: string }[] = [];

// Scan product
app.post('/kiosk/scan-product', (req: Request, res: Response) => {
  const { id, name } = req.body;
  if (!id || !name) {
    return res.status(400).send('Invalid product');
  }
  if (!sessionId) {
    sessionId = randomUUID();
  }
  scannedProducts.push({ id, name });
  res.status(200).send('Product scanned successfully');
});

app.post("/kiosk/scan-product", (req, res) => {
  const { id, name } = req.body;

  if (!id || !name) {
    return res.status(400).json({ error: "Invalid product data" });
  }

  // Always return JSON
  return res.status(200).json({
    message: "Product scanned successfully",
    product: { id, name },
  });
});


// Status
app.get('/kiosk/status', (req: Request, res: Response) => {
  res.json({
    sessionId,
    scannedProducts,
    hardware: 'OK',
  });
});

// Only start server if not in test mode
if (require.main === module) {
  app.listen(3000, () => {
    console.log('Kiosk API running at http://localhost:3000');
  });
}

export default app;
